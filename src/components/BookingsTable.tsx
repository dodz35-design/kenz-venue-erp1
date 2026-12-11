import { useMemo, useState } from 'react';
import { Eye, Printer, Wallet, RefreshCw, Search } from 'lucide-react';
import { useStore } from '../store/useStore';
import { useUI } from '../lib/ui-state';
import { Badge, Empty, Pagination, TableWrap } from './ui';
import { BOOKING_STATUS, SLOTS } from '../lib/constants';
import { fmtDate, fmtMoney, sum } from '../lib/utils';
import { paidOf, remainingOf, totalOf } from '../lib/finance';
import type { Booking, BookingStatus } from '../lib/types';

export function BookingsTable({ bookings, pageSize = 12, showFilters = true, defaultSort = 'upcoming' }: { bookings: Booking[]; pageSize?: number; showFilters?: boolean; defaultSort?: 'upcoming' | 'recent' }) {
  const s = useStore();
  const { open, print } = useUI();
  const [q, setQ] = useState('');
  const [status, setStatus] = useState<'all' | BookingStatus>('all');
  const [hall, setHall] = useState('all');
  const [sort, setSort] = useState(defaultSort);
  const [page, setPage] = useState(1);
  const cust = useMemo(() => new Map(s.customers.map((c) => [c.id, c])), [s.customers]);
  const hallName = (id: string) => s.halls.find((h) => h.id === id)?.name.replace('قاعة ', '') ?? '';

  const rows = useMemo(() => {
    const t = q.trim();
    const today = new Date().toISOString().slice(0, 10);
    let r = bookings.filter((b) => (status === 'all' || b.status === status) && (hall === 'all' || b.hallId === hall));
    if (t) r = r.filter((b) => b.number.includes(t) || cust.get(b.customerId)?.name.includes(t) || cust.get(b.customerId)?.phone.includes(t));
    if (sort === 'upcoming') {
      const up = r.filter((b) => b.date >= today).sort((a, b) => a.date.localeCompare(b.date));
      const past = r.filter((b) => b.date < today).sort((a, b) => b.date.localeCompare(a.date));
      r = [...up, ...past];
    } else r = [...r].sort((a, b) => b.date.localeCompare(a.date));
    return r;
  }, [bookings, status, hall, q, sort, cust]);

  const pages = Math.max(1, Math.ceil(rows.length / pageSize));
  const cur = Math.min(page, pages);
  const visible = rows.slice((cur - 1) * pageSize, cur * pageSize);
  const active = rows.filter((b) => b.status !== 'cancelled');

  return (
    <div>
      {showFilters && (
        <div className="flex flex-wrap gap-2 border-b border-slate-100 p-3">
          <div className="relative min-w-[180px] flex-1">
            <Search size={15} className="absolute end-auto start-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input className="input ps-9" placeholder="بحث برقم الحجز أو اسم العميل أو الهاتف" value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} />
          </div>
          <select className="input w-auto" value={hall} onChange={(e) => { setHall(e.target.value); setPage(1); }}>
            <option value="all">كل القاعات</option>{s.halls.map((h) => <option key={h.id} value={h.id}>{h.name}</option>)}
          </select>
          <select className="input w-auto" value={status} onChange={(e) => { setStatus(e.target.value as 'all' | BookingStatus); setPage(1); }}>
            <option value="all">كل الحالات</option>{(Object.keys(BOOKING_STATUS) as BookingStatus[]).map((k) => <option key={k} value={k}>{BOOKING_STATUS[k].label}</option>)}
          </select>
          <select className="input w-auto" value={sort} onChange={(e) => setSort(e.target.value as 'upcoming' | 'recent')}>
            <option value="upcoming">القادمة أولاً</option><option value="recent">الأحدث تاريخاً</option>
          </select>
        </div>
      )}
      <TableWrap>
        <table className="table">
          <thead><tr><th>رقم الحجز</th><th>العميل</th><th>الهاتف</th><th>القاعة</th><th>التاريخ</th><th>الفترة</th><th>المناسبة</th><th>الإجمالي</th><th>المدفوع</th><th>المتبقي</th><th>الحالة</th><th>إجراءات</th></tr></thead>
          <tbody>
            {visible.map((b) => {
              const c = cust.get(b.customerId);
              return (
                <tr key={b.id}>
                  <td><button className="num font-semibold text-primary-700 hover:underline" onClick={() => open({ kind: 'bookingDetails', bookingId: b.id })}>{b.number}</button></td>
                  <td className="font-semibold">{c?.name}</td>
                  <td className="num text-slate-500">{c?.phone}</td>
                  <td>{hallName(b.hallId)}</td>
                  <td>{fmtDate(b.date)}</td>
                  <td className="text-slate-500">{SLOTS[b.slot].label.replace('فترة ', '')}</td>
                  <td>{b.eventType}</td>
                  <td className="num">{fmtMoney(totalOf(b))}</td>
                  <td className="num text-emerald-700">{fmtMoney(paidOf(b))}</td>
                  <td className="num text-rose-700">{fmtMoney(remainingOf(b))}</td>
                  <td><Badge cls={BOOKING_STATUS[b.status].cls}>{BOOKING_STATUS[b.status].label}</Badge></td>
                  <td>
                    <div className="flex gap-0.5">
                      <button className="btn-ghost btn-sm" title="عرض" onClick={() => open({ kind: 'bookingDetails', bookingId: b.id })}><Eye size={15} /></button>
                      <button className="btn-ghost btn-sm" title="تحديث الحالة" onClick={() => open({ kind: 'status', bookingId: b.id })}><RefreshCw size={15} /></button>
                      <button className="btn-ghost btn-sm" title="تسجيل دفعة" disabled={b.status === 'cancelled'} onClick={() => open({ kind: 'payment', bookingId: b.id })}><Wallet size={15} /></button>
                      <button className="btn-ghost btn-sm" title="طباعة العقد" onClick={() => print(b.id)}><Printer size={15} /></button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
          {rows.length > 0 && (
            <tfoot><tr><td colSpan={7}>الإجمالي ({rows.length} حجز)</td>
              <td className="num">{fmtMoney(sum(active, totalOf))}</td><td className="num text-emerald-700">{fmtMoney(sum(active, paidOf))}</td><td className="num text-rose-700">{fmtMoney(sum(active, remainingOf))}</td><td colSpan={2} /></tr></tfoot>
          )}
        </table>
      </TableWrap>
      {!rows.length && <Empty>لا توجد حجوزات مطابقة</Empty>}
      <Pagination page={cur} pages={pages} onPage={setPage} />
    </div>
  );
}
