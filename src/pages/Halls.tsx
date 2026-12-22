import { useEffect, useRef, useState, type DragEvent } from 'react';
import { Building2, Plus, Pencil, Trash2, ImagePlus, Star, Users, CalendarCheck, Upload } from 'lucide-react';
import { useStore } from '../store/useStore';
import { useUI } from '../lib/ui-state';
import { Field, Modal, PageHeader, Empty } from '../components/ui';
import { compressImage, deleteImages, getImage, putImage } from '../lib/imageStore';
import { cx, uid } from '../lib/utils';
import type { Hall } from '../lib/types';

const MAX_FILE_MB = 10;

// Loads an IndexedDB image as an object URL and revokes it on unmount.
function useImageURL(id?: string) {
  const [url, setUrl] = useState<string>();
  useEffect(() => {
    if (!id) return setUrl(undefined);
    let u: string | undefined;
    let alive = true;
    getImage(id).then((b) => { if (alive && b) setUrl((u = URL.createObjectURL(b))); });
    return () => { alive = false; if (u) URL.revokeObjectURL(u); };
  }, [id]);
  return url;
}

function HallImage({ id, className }: { id?: string; className?: string }) {
  const url = useImageURL(id);
  if (!url) return <div className={cx('grid place-items-center bg-slate-100 text-slate-400', className)}><Building2 size={28} /></div>;
  return <img src={url} alt="" className={cx('object-cover', className)} />;
}

function DropZone({ onFiles }: { onFiles: (files: File[]) => void }) {
  const [over, setOver] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const drop = (e: DragEvent) => { e.preventDefault(); setOver(false); onFiles([...e.dataTransfer.files]); };
  return (
    <div role="button" tabIndex={0} data-testid="dropzone"
      onClick={() => input.current?.click()} onKeyDown={(e) => e.key === 'Enter' && input.current?.click()}
      onDragOver={(e) => { e.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)} onDrop={drop}
      className={cx('flex cursor-pointer flex-col items-center gap-1 rounded-lg border-2 border-dashed p-4 text-center text-sm transition',
        over ? 'border-primary-500 bg-primary-50 text-primary-700' : 'border-slate-300 text-slate-500 hover:border-primary-400')}>
      <Upload size={20} />
      <span className="font-semibold">اسحب الصور وأفلتها هنا</span>
      <span className="text-xs">أو اضغط للاختيار — JPG / PNG / WebP حتى {MAX_FILE_MB} م.ب</span>
      <input ref={input} type="file" accept="image/*" multiple hidden onChange={(e) => { onFiles([...(e.target.files ?? [])]); e.target.value = ''; }} />
    </div>
  );
}

function HallCard({ hall, onEdit, onDelete }: { hall: Hall; onEdit: () => void; onDelete: () => void }) {
  const s = useStore();
  const { notify } = useUI();
  const [busy, setBusy] = useState(false);
  const images = hall.images ?? [];
  const bookings = s.bookings.filter((b) => b.hallId === hall.id && b.status !== 'cancelled').length;

  const addFiles = async (files: File[]) => {
    const ok = files.filter((f) => f.type.startsWith('image/') && f.size <= MAX_FILE_MB * 1024 * 1024);
    const skipped = files.length - ok.length;
    const skippedMsg = skipped ? ` — تم تجاهل ${skipped} ملف (ليس صورة أو أكبر من ${MAX_FILE_MB} م.ب)` : '';
    if (!ok.length) return notify(skippedMsg.slice(3), 'err');
    setBusy(true);
    try {
      const ids: string[] = [];
      for (const f of ok) { const id = uid('img'); await putImage(id, await compressImage(f)); ids.push(id); }
      s.updateHall(hall.id, { images: [...(useStore.getState().halls.find((h) => h.id === hall.id)?.images ?? []), ...ids] });
      notify(`تمت إضافة ${ids.length} صورة إلى ${hall.name}${skippedMsg}`, skipped ? 'err' : undefined);
    } catch {
      notify('تعذر حفظ الصور (مساحة المتصفح ممتلئة؟)', 'err');
    } finally { setBusy(false); }
  };
  const removeImage = async (id: string) => {
    s.updateHall(hall.id, { images: images.filter((x) => x !== id) });
    await deleteImages([id]);
    notify('تم حذف الصورة');
  };
  const makeCover = (id: string) => s.updateHall(hall.id, { images: [id, ...images.filter((x) => x !== id)] });

  return (
    <div className="card overflow-hidden" data-testid={`hall-${hall.id}`}>
      <HallImage id={images[0]} className="h-44 w-full" />
      <div className="space-y-3 p-4">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h3 className="text-lg font-bold"><bdi>{hall.name}</bdi></h3>
            {hall.style && <p className="text-xs text-slate-500">{hall.style}</p>}
          </div>
          <div className="flex gap-1">
            <button className="btn-ghost btn-sm" title="تعديل" aria-label="تعديل" onClick={onEdit}><Pencil size={15} /></button>
            <button className="btn-ghost btn-sm text-rose-600" title="حذف القاعة" aria-label="حذف القاعة" onClick={onDelete}><Trash2 size={15} /></button>
          </div>
        </div>
        <div className="flex gap-4 text-xs text-slate-600">
          <span className="flex items-center gap-1"><Users size={14} /><span className="num">{hall.minGuests}–{hall.maxGuests}</span> ضيف</span>
          <span className="flex items-center gap-1"><CalendarCheck size={14} /><span className="num">{bookings}</span> حجز نشط</span>
          <span className="flex items-center gap-1"><ImagePlus size={14} /><span className="num">{images.length}</span> صورة</span>
        </div>
        {images.length > 0 && (
          <div className="grid grid-cols-4 gap-2">
            {images.map((id, i) => (
              <div key={id} className="group relative" data-testid="hall-thumb">
                <HallImage id={id} className={cx('h-16 w-full rounded-md', i === 0 && 'ring-2 ring-primary-500')} />
                <div className="absolute inset-0 flex items-center justify-center gap-1 rounded-md bg-black/40 opacity-0 transition group-hover:opacity-100 focus-within:opacity-100">
                  {i > 0 && <button className="rounded bg-white/90 p-1 text-amber-600" title="تعيين كصورة رئيسية" aria-label="تعيين كصورة رئيسية" onClick={() => makeCover(id)}><Star size={13} /></button>}
                  <button className="rounded bg-white/90 p-1 text-rose-600" title="حذف الصورة" aria-label="حذف الصورة" onClick={() => removeImage(id)}><Trash2 size={13} /></button>
                </div>
              </div>
            ))}
          </div>
        )}
        {busy ? <p className="text-center text-sm text-primary-700">جارٍ رفع الصور…</p> : <DropZone onFiles={addFiles} />}
      </div>
    </div>
  );
}

type Draft = Omit<Hall, 'id' | 'images'> & { id?: string };

export default function Halls() {
  const s = useStore();
  const { notify } = useUI();
  const [draft, setDraft] = useState<Draft | null>(null);
  const [err, setErr] = useState('');
  const [toDelete, setToDelete] = useState<Hall | null>(null);

  const save = () => {
    if (!draft) return;
    const name = draft.name.trim();
    if (!name) return setErr('أدخل اسم القاعة.');
    if (s.halls.some((h) => h.id !== draft.id && h.name.trim() === name)) return setErr('يوجد قاعة بنفس الاسم.');
    if (draft.minGuests < 1 || draft.maxGuests < draft.minGuests) return setErr('الحد الأدنى للضيوف يجب أن يكون أقل من أو يساوي الحد الأقصى.');
    const data = { name, style: draft.style.trim(), minGuests: draft.minGuests, maxGuests: draft.maxGuests };
    if (draft.id) s.updateHall(draft.id, data); else s.addHall(data);
    notify(draft.id ? 'تم تحديث القاعة' : `تمت إضافة ${name}`);
    setDraft(null);
  };

  const confirmDelete = async () => {
    if (!toDelete) return;
    const r = s.removeHall(toDelete.id);
    if (!r.ok) { notify(r.error, 'err'); return setToDelete(null); }
    await deleteImages(toDelete.images ?? []);
    notify(`تم حذف ${toDelete.name}`);
    setToDelete(null);
  };
  const deleteCount = toDelete ? s.bookings.filter((b) => b.hallId === toDelete.id).length : 0;

  return (
    <div className="space-y-5">
      <PageHeader title="القاعات" subtitle="إضافة وحذف القاعات، تعديل السعة، وإدارة صور كل قاعة بالسحب والإفلات" icon={<Building2 size={22} />}
        actions={<button className="btn-primary" onClick={() => { setErr(''); setDraft({ name: '', style: '', minGuests: 50, maxGuests: 300 }); }}><Plus size={16} />قاعة جديدة</button>} />
      {s.halls.length === 0 ? <div className="card"><Empty>لا توجد قاعات بعد.</Empty></div> : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {s.halls.map((h) => (
            <HallCard key={h.id} hall={h}
              onEdit={() => { setErr(''); setDraft({ id: h.id, name: h.name, style: h.style, minGuests: h.minGuests, maxGuests: h.maxGuests }); }}
              onDelete={() => setToDelete(h)} />
          ))}
        </div>
      )}

      <Modal open={!!draft} onClose={() => setDraft(null)} title={draft?.id ? 'تعديل القاعة' : 'قاعة جديدة'}
        footer={<><button className="btn-secondary" onClick={() => setDraft(null)}>إلغاء</button><button className="btn-primary" onClick={save}>حفظ</button></>}>
        {draft && (
          <div className="grid grid-cols-2 gap-3">
            <Field label="اسم القاعة" className="col-span-2"><input className="input" value={draft.name} onChange={(e) => { setDraft({ ...draft, name: e.target.value }); setErr(''); }} placeholder="مثال: Kenz 3" /></Field>
            <Field label="الوصف" className="col-span-2"><input className="input" value={draft.style} onChange={(e) => setDraft({ ...draft, style: e.target.value })} /></Field>
            <Field label="أقل عدد ضيوف"><input type="number" min={1} className="input num" value={draft.minGuests} onChange={(e) => { setDraft({ ...draft, minGuests: Number(e.target.value) }); setErr(''); }} /></Field>
            <Field label="أقصى عدد ضيوف"><input type="number" min={1} className="input num" value={draft.maxGuests} onChange={(e) => { setDraft({ ...draft, maxGuests: Number(e.target.value) }); setErr(''); }} /></Field>
          </div>
        )}
        {err && <p className="mt-3 rounded-lg bg-rose-50 p-2 text-sm text-rose-700">{err}</p>}
      </Modal>

      <Modal open={!!toDelete} onClose={() => setToDelete(null)} title={`حذف ${toDelete?.name ?? ''}`}
        footer={<><button className="btn-secondary" onClick={() => setToDelete(null)}>إلغاء</button><button className="btn-danger" onClick={confirmDelete} disabled={deleteCount > 0 || s.halls.length <= 1}>حذف نهائي</button></>}>
        {deleteCount > 0 ? (
          <p className="rounded-lg bg-rose-50 p-3 text-sm text-rose-700">لا يمكن حذف القاعة لوجود <b className="num">{deleteCount}</b> حجز مرتبط بها (بما فيها الملغاة). انقل الحجوزات لقاعة أخرى من شاشة تعديل الحجز أولاً.</p>
        ) : s.halls.length <= 1 ? (
          <p className="rounded-lg bg-rose-50 p-3 text-sm text-rose-700">يجب أن تبقى قاعة واحدة على الأقل.</p>
        ) : (
          <p className="text-sm text-slate-600">سيتم حذف القاعة وكل صورها. المصروفات المرتبطة بها ستصبح "عام". لا يمكن التراجع.</p>
        )}
      </Modal>
    </div>
  );
}
