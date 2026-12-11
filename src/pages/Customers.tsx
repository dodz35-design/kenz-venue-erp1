import { useMemo, useState } from 'react';
import { Users, UserPlus, Search, Pencil, CalendarPlus } from 'lucide-react';
import { useStore } from '../store/useStore';
import { useUI } from '../lib/ui-state';
import { Badge, Empty, Field, Modal, PageHeader, Pagination, StatCard, TableWrap } from '../components/ui';
import { BOOKING_STATUS } from '../lib/constants';
import { fmtDate, fmtMoney, fmtNum, sum } from '../lib/utils';
import { isRevenue, paidOf, remainingOf, totalOf } from '../lib/finance';
import type { Customer } from '../lib/types';

export default function Customers() {
  const s = useStore();
  const { open, notify } = useUI();
  const [q, setQ] = useState('');
  const [page, setPage] = useState(1);
  const [view, setView] = useState<string | null>(null);
  const [edit, setEdit] = useState<Partial<Customer> | null>(null);

  const stats = useMemo(() => {
    const m = new Map<string, { count: number; spend: number; due: number; last: string }>();
    for (const b of s.bookings) {
      const r = m.get(b.customerId) ?? { count: 0, spend: 0, due: 0, last: '' };
      if (isRevenue(b)) { r.count++; r.spend += totalOf(b); r.due += remainingOf(b); }
      if (b.date > r.last) r.last = b.date;
      m.set(b.customerId, r);
    }
    return m;
  }, [s.bookings]);

  const rows = useMemo(() => {
    const t = q.trim();
    return s.customers.filter((c) => !t || c.name.includes(t) || c.phone.includes(t) || c.area.includes(t))
      .sort((a, b) => (stats.get(b.id)?.last ?? '').localeCompare(stats.get(a.id)?.last ?? ''));
  }, [s.customers, q, stats]);
  const pageSize = 15;
  const pages = Math.max(1, Math.ceil(rows.length / pageSize));
  const cur = Math.min(page, pages);
  const repeat = [...stats.values()].filter((x) => x.count > 1).length;
  const viewing = view ? s.customers.find((c) => c.id === view) : undefined;
  const history = viewing ? s.bookings.filter((b) => b.customerId === viewing.id).sort((a, b) => b.date.localeCompare(a.date)) : [];

  const save = () => {
    if (!edit?.name?.trim() || !edit.phone?.trim()) return notify('الاسم والهاتف مطلوبان', 'err');
    if (edit.id) s.updateCustomer(edit.id, edit);
    else s.addCustomer({ name: edit.name.trim(), phone: edit.phone.trim(), email: edit.email, area: edit.area ?? '', source: edit.source ?? 'زيارة مباشرة', notes: edit.notes });
    notify('تم حفظ بيانات العميل');
    setEdit(null);
  };

  return (
    <div className="space-y-5">
      <PageHeader title="العملاء (CRM)" subtitle="قاعدة بيانات العملاء وسجل المناسبات والمدفوعات" icon={<Users size={22} />}
        actions={<button className="btn-primary" onClick={() => setEdit({ area: 'الهرم', source: 'زيارة مباشرة' })}><UserPlus size={16} />عميل جديد</button>} />
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label="إجمالي العملاء" value={fmtNum(s.customers.length)} icon={<Users size={20} />} />
        <StatCard label="عملاء متكررون" value={fmtNum(repeat)} tone="emerald" />
        <StatCard label="إجمالي التعاقدات" value={fmtMoney(sum([...stats.values()], (x) => x.spend))} tone="slate" />
        <StatCard label="مستحقات على العملاء" value={fmtMoney(sum([...stats.values()], (x) => x.due))} tone="rose" />
      </div>
      <div className="card">
        <div className="border-b border-slate-100 p-3">
          <div className="relative max-w-md"><Search size={15} className="absolute start-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input className="input ps-9" placeholder="بحث بالاسم أو الهاتف أو المنطقة" value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} /></div>
        </div>
        <TableWrap>
          <table className="table">
            <thead><tr><th>العميل</th><th>الهاتف</th><th>البريد</th><th>المنطقة</th><th>المصدر</th><th>عدد المناسبات</th><th>إجمالي التعاقد</th><th>المستحق</th><th>آخر مناسبة</th><th></th></tr></thead>
            <tbody>
              {rows.slice((cur - 1) * pageSize, cur * pageSize).map((c) => {
                const st = stats.get(c.id);
                return (
                  <tr key={c.id}>
                    <td><button className="font-semibold text-primary-700 hover:underline" onClick={() => setView(c.id)}>{c.name}</button></td>
                    <td className="num" dir="ltr">{c.phone}</td>
                    <td className="text-xs text-slate-500" dir="ltr">{c.email ?? '—'}</td>
                    <td>{c.area}</td><td className="text-slate-500">{c.source}</td>
                    <td className="num">{st?.count ?? 0}</td>
                    <td className="num">{fmtMoney(st?.spend ?? 0)}</td>
                    <td className="num text-rose-700">{fmtMoney(st?.due ?? 0)}</td>
                    <td>{st?.last ? fmtDate(st.last) : '—'}</td>
                    <td><button className="btn-ghost btn-sm" onClick={() => setEdit(c)} aria-label="تعديل"><Pencil size={14} /></button></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </TableWrap>
        {!rows.length && <Empty>لا يوجد عملاء مطابقون</Empty>}
        <Pagination page={cur} pages={pages} onPage={setPage} />
      </div>

      <Modal open={!!viewing} onClose={() => setView(null)} wide title={viewing?.name}
        footer={<button className="btn-primary" onClick={() => { setView(null); open({ kind: 'booking' }); }}><CalendarPlus size={15} />حجز جديد</button>}>
        {viewing && (
          <>
            <div className="mb-4 grid grid-cols-2 gap-3 text-sm sm:grid-cols-4">
              <Info k="الهاتف" v={viewing.phone} /><Info k="المنطقة" v={viewing.area} /><Info k="المصدر" v={viewing.source} /><Info k="عميل منذ" v={fmtDate(viewing.createdAt)} />
            </div>
            {viewing.notes && <p className="mb-3 rounded-lg bg-amber-50 p-2 text-sm">{viewing.notes}</p>}
            <h4 className="mb-2 text-sm font-bold">سجل المناسبات</h4>
            <TableWrap><table className="table rounded-lg border">
              <thead><tr><th>رقم الحجز</th><th>التاريخ</th><th>القاعة</th><th>المناسبة</th><th>الإجمالي</th><th>المدفوع</th><th>الحالة</th></tr></thead>
              <tbody>{history.map((b) => (
                <tr key={b.id} className="cursor-pointer" onClick={() => { setView(null); open({ kind: 'bookingDetails', bookingId: b.id }); }}>
                  <td className="num text-primary-700">{b.number}</td><td>{fmtDate(b.date)}</td><td>{s.halls.find((h) => h.id === b.hallId)?.name}</td><td>{b.eventType}</td>
                  <td className="num">{fmtMoney(totalOf(b))}</td><td className="num">{fmtMoney(paidOf(b))}</td><td><Badge cls={BOOKING_STATUS[b.status].cls}>{BOOKING_STATUS[b.status].label}</Badge></td>
                </tr>))}</tbody>
            </table></TableWrap>
          </>
        )}
      </Modal>

      <Modal open={!!edit} onClose={() => setEdit(null)} title={edit?.id ? 'تعديل بيانات العميل' : 'عميل جديد'} footer={<><button className="btn-secondary" onClick={() => setEdit(null)}>إلغاء</button><button className="btn-primary" onClick={save}>حفظ</button></>}>
        {edit && (
          <div className="grid grid-cols-2 gap-3">
            <Field label="الاسم" className="col-span-2"><input className="input" value={edit.name ?? ''} onChange={(e) => setEdit({ ...edit, name: e.target.value })} /></Field>
            <Field label="الهاتف"><input className="input num" dir="ltr" value={edit.phone ?? ''} onChange={(e) => setEdit({ ...edit, phone: e.target.value })} /></Field>
            <Field label="البريد"><input className="input" dir="ltr" value={edit.email ?? ''} onChange={(e) => setEdit({ ...edit, email: e.target.value })} /></Field>
            <Field label="المنطقة"><input className="input" value={edit.area ?? ''} onChange={(e) => setEdit({ ...edit, area: e.target.value })} /></Field>
            <Field label="المصدر"><select className="input" value={edit.source} onChange={(e) => setEdit({ ...edit, source: e.target.value })}>{['فيسبوك', 'توصية عميل', 'زيارة مباشرة', 'واتساب', 'إنستجرام', 'جوجل'].map((x) => <option key={x}>{x}</option>)}</select></Field>
            <Field label="ملاحظات" className="col-span-2"><textarea className="input" rows={2} value={edit.notes ?? ''} onChange={(e) => setEdit({ ...edit, notes: e.target.value })} /></Field>
          </div>
        )}
      </Modal>
    </div>
  );
}

const Info = ({ k, v }: { k: string; v: string }) => <div className="rounded-lg bg-slate-50 p-2"><div className="text-xs text-slate-500">{k}</div><div className="num font-semibold">{v}</div></div>;
