import { useMemo, useState } from 'react';
import { Truck, Plus, Phone, Star, Pencil, Receipt } from 'lucide-react';
import { useStore } from '../store/useStore';
import { useUI } from '../lib/ui-state';
import { Badge, Field, Modal, PageHeader, TableWrap } from '../components/ui';
import { EXPENSE_STATUS, VENDOR_CATEGORIES } from '../lib/constants';
import { cx, fmtDate, fmtMoney } from '../lib/utils';
import type { Vendor, VendorCategory } from '../lib/types';

export default function Vendors() {
  const s = useStore();
  const { notify, open } = useUI();
  const [cat, setCat] = useState<'all' | VendorCategory>('all');
  const [edit, setEdit] = useState<Partial<Vendor> | null>(null);
  const [view, setView] = useState<string | null>(null);
  const totals = useMemo(() => {
    const m = new Map<string, { total: number; due: number; count: number }>();
    for (const e of s.expenses) if (e.vendorId) {
      const r = m.get(e.vendorId) ?? { total: 0, due: 0, count: 0 };
      r.total += e.amount; r.due += e.amount - e.paidAmount; r.count++;
      m.set(e.vendorId, r);
    }
    return m;
  }, [s.expenses]);
  const list = s.vendors.filter((v) => cat === 'all' || v.category === cat);
  const viewing = s.vendors.find((v) => v.id === view);
  const txns = viewing ? s.expenses.filter((e) => e.vendorId === viewing.id) : [];

  const save = () => {
    if (!edit?.name?.trim() || !edit.phone?.trim()) return notify('اسم المورد والهاتف مطلوبان', 'err');
    const v = { name: edit.name.trim(), category: edit.category ?? 'catering', contact: edit.contact ?? '', phone: edit.phone.trim(), email: edit.email, area: edit.area ?? '', rating: edit.rating ?? 4, notes: edit.notes };
    if (edit.id) s.updateVendor(edit.id, v); else s.addVendor(v);
    notify('تم حفظ المورد');
    setEdit(null);
  };

  return (
    <div className="space-y-5">
      <PageHeader title="الموردين" subtitle="دليل الموردين: التموين، الإضاءة، الديكور، الصوت والتصوير" icon={<Truck size={22} />}
        actions={<button className="btn-primary" onClick={() => setEdit({ category: 'catering', rating: 4 })}><Plus size={16} />مورد جديد</button>} />
      <div className="flex flex-wrap gap-2">
        {(['all', ...Object.keys(VENDOR_CATEGORIES)] as ('all' | VendorCategory)[]).map((k) => (
          <button key={k} onClick={() => setCat(k)} className={cx('rounded-full px-3 py-1.5 text-sm font-semibold', cat === k ? 'bg-primary-600 text-white' : 'bg-white text-slate-600 ring-1 ring-slate-200')}>
            {k === 'all' ? 'الكل' : VENDOR_CATEGORIES[k]} <span className="num opacity-70">({k === 'all' ? s.vendors.length : s.vendors.filter((v) => v.category === k).length})</span>
          </button>
        ))}
      </div>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {list.map((v) => {
          const t = totals.get(v.id);
          return (
            <div key={v.id} className="card p-4">
              <div className="flex items-start justify-between gap-2">
                <div><div className="font-bold">{v.name}</div><Badge cls="bg-primary-50 text-primary-700 ring-primary-200">{VENDOR_CATEGORIES[v.category]}</Badge></div>
                <div className="flex text-amber-400">{Array.from({ length: 5 }, (_, i) => <Star key={i} size={14} fill={i < v.rating ? 'currentColor' : 'none'} />)}</div>
              </div>
              <div className="mt-3 space-y-1 text-sm text-slate-600">
                <div>{v.contact} · {v.area}</div>
                <a href={`tel:${v.phone}`} className="num inline-flex items-center gap-1 text-primary-700" dir="ltr"><Phone size={13} />{v.phone}</a>
              </div>
              <div className="mt-3 grid grid-cols-2 gap-2 text-center text-xs">
                <div className="rounded-lg bg-slate-50 p-2"><div className="text-slate-500">إجمالي التعاملات</div><div className="num font-bold">{fmtMoney(t?.total ?? 0)}</div></div>
                <div className="rounded-lg bg-rose-50 p-2"><div className="text-slate-500">المستحق له</div><div className="num font-bold text-rose-700">{fmtMoney(t?.due ?? 0)}</div></div>
              </div>
              <div className="mt-3 flex gap-2">
                <button className="btn-secondary btn-sm flex-1" onClick={() => setView(v.id)}><Receipt size={13} />التعاملات ({t?.count ?? 0})</button>
                <button className="btn-secondary btn-sm" onClick={() => setEdit(v)}><Pencil size={13} />تعديل</button>
              </div>
            </div>
          );
        })}
      </div>

      <Modal open={!!viewing} onClose={() => setView(null)} wide title={`تعاملات ${viewing?.name ?? ''}`} footer={<button className="btn-primary" onClick={() => { setView(null); open({ kind: 'expense' }); }}><Plus size={15} />تسجيل فاتورة</button>}>
        <TableWrap><table className="table">
          <thead><tr><th>التاريخ</th><th>البيان</th><th>القيمة</th><th>المدفوع</th><th>الحالة</th></tr></thead>
          <tbody>{txns.slice(0, 60).map((e) => (
            <tr key={e.id} className="cursor-pointer" onClick={() => { setView(null); open({ kind: 'expense', expenseId: e.id }); }}>
              <td>{fmtDate(e.date)}</td><td className="whitespace-normal">{e.description}</td><td className="num">{fmtMoney(e.amount)}</td><td className="num">{fmtMoney(e.paidAmount)}</td>
              <td><Badge cls={EXPENSE_STATUS[e.status].cls}>{EXPENSE_STATUS[e.status].label}</Badge></td></tr>))}
          </tbody></table></TableWrap>
      </Modal>

      <Modal open={!!edit} onClose={() => setEdit(null)} title={edit?.id ? 'تعديل مورد' : 'مورد جديد'} footer={<><button className="btn-secondary" onClick={() => setEdit(null)}>إلغاء</button><button className="btn-primary" onClick={save}>حفظ</button></>}>
        {edit && (
          <div className="grid grid-cols-2 gap-3">
            <Field label="اسم المورد" className="col-span-2"><input className="input" value={edit.name ?? ''} onChange={(e) => setEdit({ ...edit, name: e.target.value })} /></Field>
            <Field label="التصنيف"><select className="input" value={edit.category} onChange={(e) => setEdit({ ...edit, category: e.target.value as VendorCategory })}>{Object.entries(VENDOR_CATEGORIES).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select></Field>
            <Field label="التقييم"><select className="input" value={edit.rating} onChange={(e) => setEdit({ ...edit, rating: Number(e.target.value) })}>{[5, 4, 3, 2, 1].map((r) => <option key={r} value={r}>{r} نجوم</option>)}</select></Field>
            <Field label="مسؤول التواصل"><input className="input" value={edit.contact ?? ''} onChange={(e) => setEdit({ ...edit, contact: e.target.value })} /></Field>
            <Field label="الهاتف"><input className="input num" dir="ltr" value={edit.phone ?? ''} onChange={(e) => setEdit({ ...edit, phone: e.target.value })} /></Field>
            <Field label="المنطقة"><input className="input" value={edit.area ?? ''} onChange={(e) => setEdit({ ...edit, area: e.target.value })} /></Field>
            <Field label="البريد"><input className="input" dir="ltr" value={edit.email ?? ''} onChange={(e) => setEdit({ ...edit, email: e.target.value })} /></Field>
          </div>
        )}
      </Modal>
    </div>
  );
}
