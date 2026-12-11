import { useMemo, useState } from 'react';
import { ShoppingCart, Plus, Pencil, CheckCircle2, Trash2 } from 'lucide-react';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts';
import { useStore } from '../store/useStore';
import { useUI } from '../lib/ui-state';
import { Badge, Empty, PageHeader, Pagination, StatCard, TableWrap } from '../components/ui';
import { EXPENSE_CATEGORIES, EXPENSE_STATUS, MONTHS } from '../lib/constants';
import { fmtDate, fmtMoney, sum } from '../lib/utils';
import type { ExpenseStatus } from '../lib/types';

export const CHART_COLORS = ['#1d4ed8', '#3b82f6', '#60a5fa', '#93c5fd', '#0ea5e9', '#6366f1', '#14b8a6', '#f59e0b', '#ef4444', '#8b5cf6', '#64748b', '#22c55e', '#ec4899'];

export default function Purchases() {
  const s = useStore();
  const { open, notify } = useUI();
  const [cat, setCat] = useState('all');
  const [status, setStatus] = useState<'all' | ExpenseStatus>('all');
  const [vendor, setVendor] = useState('all');
  const [month, setMonth] = useState('all');
  const [page, setPage] = useState(1);
  const rows = useMemo(() => s.expenses.filter((e) => (cat === 'all' || e.category === cat) && (status === 'all' || e.status === status) &&
    (vendor === 'all' || e.vendorId === vendor) && (month === 'all' || e.date.slice(0, 7) === month)), [s.expenses, cat, status, vendor, month]);
  const pie = useMemo(() => {
    const m = new Map<string, number>();
    rows.forEach((e) => m.set(e.category, (m.get(e.category) ?? 0) + e.amount));
    return [...m.entries()].map(([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value);
  }, [rows]);
  const months = [...new Set(s.expenses.map((e) => e.date.slice(0, 7)))].sort().reverse();
  const pageSize = 15;
  const pages = Math.max(1, Math.ceil(rows.length / pageSize));
  const cur = Math.min(page, pages);
  const total = sum(rows, (e) => e.amount);
  const paid = sum(rows, (e) => e.paidAmount);
  const r = () => setPage(1);

  return (
    <div className="space-y-5">
      <PageHeader title="المشتريات والمصروفات" subtitle="تسجيل المشتريات، فواتير الموردين، والمصروفات التشغيلية" icon={<ShoppingCart size={22} />}
        actions={<button className="btn-primary" onClick={() => open({ kind: 'expense' })}><Plus size={16} />تسجيل مصروف</button>} />
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label="إجمالي (حسب الفلتر)" value={fmtMoney(total)} />
        <StatCard label="المدفوع" value={fmtMoney(paid)} tone="emerald" />
        <StatCard label="المستحق للموردين" value={fmtMoney(total - paid)} tone="rose" />
        <StatCard label="عدد الحركات" value={rows.length} tone="slate" />
      </div>
      <div className="grid gap-5 xl:grid-cols-3">
        <div className="card xl:col-span-2">
          <div className="grid grid-cols-2 gap-2 border-b border-slate-100 p-3 md:grid-cols-4">
            <select className="input" value={month} onChange={(e) => { setMonth(e.target.value); r(); }}><option value="all">كل الشهور</option>{months.map((m) => <option key={m} value={m}>{MONTHS[Number(m.slice(5)) - 1]} {m.slice(0, 4)}</option>)}</select>
            <select className="input" value={cat} onChange={(e) => { setCat(e.target.value); r(); }}><option value="all">كل البنود</option>{EXPENSE_CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select>
            <select className="input" value={vendor} onChange={(e) => { setVendor(e.target.value); r(); }}><option value="all">كل الموردين</option>{s.vendors.map((v) => <option key={v.id} value={v.id}>{v.name}</option>)}</select>
            <select className="input" value={status} onChange={(e) => { setStatus(e.target.value as 'all' | ExpenseStatus); r(); }}><option value="all">كل الحالات</option>{(Object.keys(EXPENSE_STATUS) as ExpenseStatus[]).map((k) => <option key={k} value={k}>{EXPENSE_STATUS[k].label}</option>)}</select>
          </div>
          <TableWrap><table className="table">
            <thead><tr><th>التاريخ</th><th>البيان</th><th>البند</th><th>المورد</th><th>القاعة</th><th>القيمة</th><th>المدفوع</th><th>الحالة</th><th></th></tr></thead>
            <tbody>{rows.slice((cur - 1) * pageSize, cur * pageSize).map((e) => (
              <tr key={e.id}>
                <td>{fmtDate(e.date)}</td><td className="max-w-[220px] truncate" title={e.description}>{e.description}</td><td>{e.category}</td>
                <td className="text-slate-500">{s.vendors.find((v) => v.id === e.vendorId)?.name ?? '—'}</td>
                <td className="text-slate-500">{s.halls.find((h) => h.id === e.hallId)?.name.replace('قاعة ', '') ?? 'عام'}</td>
                <td className="num">{fmtMoney(e.amount)}</td><td className="num text-emerald-700">{fmtMoney(e.paidAmount)}</td>
                <td><Badge cls={EXPENSE_STATUS[e.status].cls}>{EXPENSE_STATUS[e.status].label}</Badge></td>
                <td><div className="flex gap-0.5">
                  {e.status !== 'paid' && <button className="btn-ghost btn-sm text-emerald-700" title="تسجيل كمدفوع" onClick={() => { s.updateExpense(e.id, { status: 'paid', paidAmount: e.amount }); notify('تم السداد'); }}><CheckCircle2 size={15} /></button>}
                  <button className="btn-ghost btn-sm" title="تعديل" onClick={() => open({ kind: 'expense', expenseId: e.id })}><Pencil size={15} /></button>
                  <button className="btn-ghost btn-sm text-rose-600" title="حذف" onClick={() => { if (confirm('حذف هذا المصروف؟')) { s.deleteExpense(e.id); notify('تم الحذف'); } }}><Trash2 size={15} /></button>
                </div></td>
              </tr>))}
            </tbody>
          </table></TableWrap>
          {!rows.length && <Empty>لا توجد حركات مطابقة</Empty>}
          <Pagination page={cur} pages={pages} onPage={setPage} />
        </div>
        <div className="card p-4">
          <h3 className="card-title mb-2">توزيع المصروفات حسب البند</h3>
          <div className="h-64" dir="ltr">
            <ResponsiveContainer><PieChart><Pie isAnimationActive={false} data={pie} dataKey="value" nameKey="name" innerRadius={55} outerRadius={95} paddingAngle={2}>
              {pie.map((_, i) => <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />)}</Pie>
              <Tooltip formatter={(v: number) => fmtMoney(v)} /></PieChart></ResponsiveContainer>
          </div>
          <ul className="space-y-1 text-xs">{pie.map((p, i) => (
            <li key={p.name} className="flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-sm" style={{ background: CHART_COLORS[i % CHART_COLORS.length] }} /><span className="flex-1">{p.name}</span><span className="num">{fmtMoney(p.value)}</span><span className="num w-10 text-end text-slate-400">{total ? Math.round((p.value / total) * 100) : 0}٪</span></li>))}
          </ul>
        </div>
      </div>
    </div>
  );
}
