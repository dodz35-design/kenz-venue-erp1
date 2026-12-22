import { useState } from 'react';
import { Building2 } from 'lucide-react';
import { useStore } from '../store/useStore';
import { useUI } from '../lib/ui-state';
import { Field, Modal } from './ui';
import type { Hall } from '../lib/types';

// Edit hall names and capacities; names are referenced by id, so renaming keeps bookings intact.
export function HallsButton() {
  const halls = useStore((s) => s.halls);
  const updateHall = useStore((s) => s.updateHall);
  const { notify } = useUI();
  const [draft, setDraft] = useState<Hall[] | null>(null);
  const [err, setErr] = useState('');

  const setField = (id: string, patch: Partial<Hall>) => {
    setDraft((d) => d && d.map((h) => (h.id === id ? { ...h, ...patch } : h)));
    setErr('');
  };

  const save = () => {
    if (!draft) return;
    const names = draft.map((h) => h.name.trim());
    if (names.some((n) => !n)) return setErr('أدخل اسماً لكل قاعة.');
    if (new Set(names).size !== names.length) return setErr('أسماء القاعات يجب ألا تتكرر.');
    const bad = draft.find((h) => h.minGuests < 1 || h.maxGuests < h.minGuests);
    if (bad) return setErr(`السعة غير صحيحة في ${bad.name}: الحد الأدنى يجب أن يكون أقل من أو يساوي الحد الأقصى.`);
    draft.forEach((h) => updateHall(h.id, { name: h.name.trim(), style: h.style, minGuests: h.minGuests, maxGuests: h.maxGuests }));
    notify('تم حفظ بيانات القاعات');
    setDraft(null);
  };

  return (
    <>
      <button className="btn-secondary btn-sm" onClick={() => setDraft(halls.map((h) => ({ ...h })))}><Building2 size={14} />إدارة القاعات</button>
      <Modal open={!!draft} onClose={() => setDraft(null)} wide title="إدارة القاعات"
        footer={<><button className="btn-secondary" onClick={() => setDraft(null)}>إلغاء</button><button className="btn-primary" onClick={save}>حفظ</button></>}>
        <div className="space-y-3">
          {draft?.map((h, i) => (
            <div key={h.id} className="grid grid-cols-2 gap-3 rounded-lg border border-slate-200 p-3 sm:grid-cols-4">
              <Field label={`اسم القاعة ${i + 1}`}><input className="input" value={h.name} onChange={(e) => setField(h.id, { name: e.target.value })} /></Field>
              <Field label="الوصف"><input className="input" value={h.style} onChange={(e) => setField(h.id, { style: e.target.value })} /></Field>
              <Field label="أقل عدد ضيوف"><input type="number" min={1} className="input num" value={h.minGuests} onChange={(e) => setField(h.id, { minGuests: Number(e.target.value) })} /></Field>
              <Field label="أقصى عدد ضيوف"><input type="number" min={1} className="input num" value={h.maxGuests} onChange={(e) => setField(h.id, { maxGuests: Number(e.target.value) })} /></Field>
            </div>
          ))}
          {err && <p className="rounded-lg bg-rose-50 p-2 text-sm text-rose-700">{err}</p>}
        </div>
      </Modal>
    </>
  );
}
