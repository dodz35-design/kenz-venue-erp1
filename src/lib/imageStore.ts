// Hall photos live in IndexedDB (localStorage is too small for images); the store keeps only ids.
const DB = 'kenz-hall-images';
const STORE = 'images';

function db(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB, 1);
    req.onupgradeneeded = () => req.result.createObjectStore(STORE);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function tx<T>(mode: IDBTransactionMode, fn: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const d = await db();
  return new Promise((resolve, reject) => {
    const r = fn(d.transaction(STORE, mode).objectStore(STORE));
    r.onsuccess = () => resolve(r.result);
    r.onerror = () => reject(r.error);
  });
}

export const putImage = (id: string, blob: Blob) => tx('readwrite', (s) => s.put(blob, id));
export const getImage = (id: string) => tx<Blob | undefined>('readonly', (s) => s.get(id));
export const deleteImages = (ids: string[]) => Promise.all(ids.map((id) => tx('readwrite', (s) => s.delete(id))));
export const clearImages = () => tx('readwrite', (s) => s.clear());

// Downscale large photos to keep storage small; falls back to the original file if decoding fails.
export async function compressImage(file: File, maxSide = 1600, quality = 0.85): Promise<Blob> {
  try {
    const bmp = await createImageBitmap(file);
    const scale = Math.min(1, maxSide / Math.max(bmp.width, bmp.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(bmp.width * scale);
    canvas.height = Math.round(bmp.height * scale);
    canvas.getContext('2d')!.drawImage(bmp, 0, 0, canvas.width, canvas.height);
    const out = await new Promise<Blob | null>((r) => canvas.toBlob(r, 'image/jpeg', quality));
    return out && out.size < file.size ? out : file;
  } catch {
    return file;
  }
}
