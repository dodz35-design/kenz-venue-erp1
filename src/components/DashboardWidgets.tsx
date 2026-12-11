import { useMemo, useState } from 'react';
import { PieChart as PieIcon, Tags, Pencil, Plus, Receipt } from 'lucide-react';
import { useStore } from '../store/useStore';
import { useUI } from '../lib/ui-state';
import { Badge, Field, Modal, Pagination, TableWrap, Toggle } from './ui';
import { EXPENSE_STATUS, MONTHS } from '../lib/constants';
import { cx, fmtDate, fmtMoney, sum, uid } from '../lib/utils';
import type { ExpenseStatus, Plan } from '../lib/types';

export function ExpenseAnalysis() {
  const s = useStore();
  const { open } = useUI();
  const [hall, setHall] = useState('all');
  const [year, setYear] = useState('2026');
  const [month, setMonth] = useState('all');
  const [status, setStatus] = useState<'all' | ExpenseStatus>('all');
  const [page, setPage] = useState(1);
  const rows = useMemo(() => s.expenses.filter((e) =>
    (hall === 'all' || (hall === 'general' ? e.hallId === null : e.hallId === hall)) &&
    e.date.startsWith(year) && (month === 'all' || Number(e.date.slice(5, 7)) - 1 === Number(month)) &&
    (status === 'all' || e.status === status)), [s.expenses, hall, year, month, status]);
  const byCat = useMemo(() => {
    const m = new Map<string, number>();
    rows.forEach((e) => m.set(e.category, (m.get(e.category) ?? 0) + e.amount));
    return [...m.entries()].sort((a, b) => b[1] - a[1]);
  }, [rows]);
  const total = sum(rows, (e) => e.amount);
  const paid = sum(rows, (e) => e.paidAmount);
  const pageSize = 6;
  const pages = Math.max(1, Math.ceil(rows.length / pageSize));
  const cur = Math.min(page, pages);
  const reset = () => setPage(1);
  const years = [...new Set(s.expenses.map((e) => e.date.slice(0, 4)))].sort();

  return (
    <div className="card flex flex-col">
      <div className="card-header">
        <h2 className="card-title"><PieIcon size={18} className="text-primary-600" />تحليل المصروفات</h2>
        <button className="btn-primary btn-sm" onClick={() => open({ kind: 'expense' })}><Plus size={14} />مصروف</button>
      </div>
      <div className="grid grid-cols-2 gap-2 p-3 sm:grid-cols-4">
        <select className="input" value={hall} onChange={(e) => { setHall(e.target.value); reset(); }} aria-label="القاعة">
          <option value="all">كل القاعات</option><option value="general">مصروفات عامة</option>{s.halls.map((h) => <option key={h.id} value={h.id}>{h.name}</option>)}
        </select>
        <select className="input" value={year} onChange={(e) => { setYear(e.target.value); reset(); }} aria-label="السنة">{years.map((y) => <option key={y}>{y}</option>)}</select>
        <select className="input" value={month} onChange={(e) => { setMonth(e.target.value); reset(); }} aria-label="الشهر">
          <option value="all">كل الشهور</option>{MONTHS.map((m, i) => <option key={m} value={i}>{m}</option>)}
        </select>
        <select className="input" value={status} onChange={(e) => { setStatus(e.target.value as 'all' | ExpenseStatus); reset(); }} aria-label="الحالة">
          <option value="all">كل الحالات</option>{(Object.keys(EXPENSE_STATUS) as ExpenseStatus[]).map((k) => <option key={k} value={k}>{EXPENSE_STATUS[k].label}</option>)}
        </select>
      </div>
      <div className="grid grid-cols-3 gap-2 px-3 text-center">
        <Mini label="إجمالي المصروفات" value={fmtMoney(total)} />
        <Mini label="المدفوع" value={fmtMoney(paid)} cls="text-emerald-700" />
        <Mini label="المستحق" value={fmtMoney(total - paid)} cls="text-rose-700" />
      </div>
      <div className="space-y-1.5 px-3 pt-3">
        {byCat.slice(0, 4).map(([cat, v]) => (
          <div key={cat} className="flex items-center gap-2 text-xs">
            <span className="w-24 shrink-0 truncate text-slate-600">{cat}</span>
            <div className="h-2 flex-1 rounded-full bg-slate-100"><div className="h-2 rounded-full bg-primary-500" style={{ width: `${total ? (v / total) * 100 : 0}%` }} /></div>
            <span className="num w-24 shrink-0 text-end">{fmtMoney(v)}</span>
          </div>
        ))}
      </div>
      <TableWrap>
        <table className="table mt-3">
          <thead><tr><th>التاريخ</th><th>البيان</th><th>البند</th><th>القيمة</th><th>الحالة</th></tr></thead>
          <tbody>
            {rows.slice((cur - 1) * pageSize, cur * pageSize).map((e) => (
              <tr key={e.id} className="cursor-pointer" onClick={() => open({ kind: 'expense', expenseId: e.id })}>
                <td className="text-slate-500">{fmtDate(e.date)}</td>
                <td className="max-w-[180px] truncate">{e.description}</td>
                <td>{e.category}</td>
                <td className="num">{fmtMoney(e.amount)}</td>
                <td><Badge cls={EXPENSE_STATUS[e.status].cls}>{EXPENSE_STATUS[e.status].label}</Badge></td>
              </tr>
            ))}
            {!rows.length && <tr><td colSpan={5} className="text-center text-slate-400">لا توجد مصروفات مطابقة</td></tr>}
          </tbody>
        </table>
      </TableWrap>
      <Pagination page={cur} pages={pages} onPage={setPage} />
    </div>
  );
}

const Mini = ({ label, value, cls }: { label: string; value: string; cls?: string }) => (
  <div className="rounded-lg bg-slate-50 p-2"><div className="text-[11px] text-slate-500">{label}</div><div className={cx('num text-sm font-bold', cls)}>{value}</div></div>
);

export function SubscriptionsList() {
  const s = useStore();
  const { notify } = useUI();
  const [edit, setEdit] = useState<Plan | null>(null);
  const usage = useMemo(() => {
    const m = new Map<string, number>();
    s.bookings.forEach((b) => b.status !== 'cancelled' && m.set(b.planId, (m.get(b.planId) ?? 0) + 1));
    return m;
  }, [s.bookings]);
  const blank: Plan = { id: '', name: '', kind: 'rate', minGuests: 50, maxGuests: 200, hours: 6, price: 30000, active: true, features: [] };
  const save = () => {
    if (!edit) return;
    if (!edit.name.trim() || edit.price <= 0) return notify('أدخل اسم الخطة والسعر', 'err');
    s.upsertPlan({ ...edit, id: edit.id || uid('p') });
    notify('تم حفظ الخطة');
    setEdit(null);
  };
  return (
    <div className="card flex flex-col">
      <div className="card-header">
        <h2 className="card-title"><Tags size={18} className="text-primary-600" />قائمة الإشتراكات والأسعار</h2>
        <button className="btn-secondary btn-sm" onClick={() => setEdit(blank)}><Plus size={14} />خطة</button>
      </div>
      <ul className="divide-y divide-slate-100">
        {s.plans.map((p) => (
          <li key={p.id} className={cx('flex items-center gap-3 px-4 py-2.5', !p.active && 'opacity-60')}>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2 text-sm font-bold">{p.name}{p.kind === 'package' && <Badge cls="bg-primary-50 text-primary-700 ring-primary-200">باقة</Badge>}</div>
              <div className="text-xs text-slate-500"><span className="num">{p.minGuests}–{p.maxGuests}</span> ضيف · <span className="num">{p.hours}</span> ساعات · <span className="num">{usage.get(p.id) ?? 0}</span> حجز</div>
            </div>
            <div className="num text-sm font-bold text-slate-800">{fmtMoney(p.price)}</div>
            <button className="btn-ghost btn-sm" onClick={() => setEdit(p)} aria-label="تعديل"><Pencil size={14} /></button>
            <Toggle checked={p.active} onChange={() => { s.togglePlan(p.id); notify(p.active ? `تم إيقاف ${p.name}` : `تم تفعيل ${p.name}`); }} label={`تفعيل ${p.name}`} />
          </li>
        ))}
      </ul>
      <p className="mt-auto px-4 py-2 text-[11px] text-slate-400">الخطط الموقوفة لا تظهر عند إنشاء حجز جديد. الأسعار تقديرية للعرض.</p>
      <Modal open={!!edit} onClose={() => setEdit(null)} title={edit?.id ? 'تعديل الخطة' : 'خطة جديدة'} footer={<><button className="btn-secondary" onClick={() => setEdit(null)}>إلغاء</button><button className="btn-primary" onClick={save}>حفظ</button></>}>
        {edit && (
          <div className="grid grid-cols-2 gap-3">
            <Field label="اسم الخطة" className="col-span-2"><input className="input" value={edit.name} onChange={(e) => setEdit({ ...edit, name: e.target.value })} /></Field>
            <Field label="السعر (ج.م)"><input type="number" className="input num" value={edit.price} onChange={(e) => setEdit({ ...edit, price: Number(e.target.value) })} /></Field>
            <Field label="المدة (ساعات)"><input type="number" className="input num" value={edit.hours} onChange={(e) => setEdit({ ...edit, hours: Number(e.target.value) })} /></Field>
            <Field label="أقل عدد ضيوف"><input type="number" className="input num" value={edit.minGuests} onChange={(e) => setEdit({ ...edit, minGuests: Number(e.target.value) })} /></Field>
            <Field label="أقصى عدد ضيوف"><input type="number" className="input num" value={edit.maxGuests} onChange={(e) => setEdit({ ...edit, maxGuests: Number(e.target.value) })} /></Field>
            <Field label="المميزات (سطر لكل ميزة)" className="col-span-2"><textarea className="input" rows={4} value={edit.features.join('\n')} onChange={(e) => setEdit({ ...edit, features: e.target.value.split('\n') })} /></Field>
          </div>
        )}
      </Modal>
    </div>
  );
}

export function RecentExpensesButton() {
  const { open } = useUI();
  return <button className="btn-secondary" onClick={() => open({ kind: 'expense' })}><Receipt size={16} />تسجيل مصروف</button>;
}
