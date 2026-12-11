import { useMemo, useState } from 'react';
import { CalendarDays, ChevronLeft, ChevronRight, Plus } from 'lucide-react';
import { useStore } from '../store/useStore';
import { useUI } from '../lib/ui-state';
import { BLOCKING_STATUSES, MONTHS, SLOTS, WEEKDAYS } from '../lib/constants';
import { cx, daysInMonth, fmtDateLong, pad } from '../lib/utils';
import type { Booking, Slot } from '../lib/types';

export function AvailabilityCalendar({ initialYear = 2026, initialMonth = 7 }: { initialYear?: number; initialMonth?: number }) {
  const s = useStore();
  const { open } = useUI();
  const [ym, setYm] = useState({ y: initialYear, m: initialMonth });
  const [selected, setSelected] = useState<string | null>(null);
  const days = daysInMonth(ym.y, ym.m);
  const prefix = `${ym.y}-${pad(ym.m + 1)}`;

  const index = useMemo(() => {
    const map = new Map<string, Booking>();
    for (const b of s.bookings) if (b.date.startsWith(prefix) && BLOCKING_STATUSES.includes(b.status)) map.set(`${b.hallId}|${b.date}|${b.slot}`, b);
    return map;
  }, [s.bookings, prefix]);

  const shift = (d: number) => { setSelected(null); setYm(({ y, m }) => { const n = new Date(y, m + d, 1); return { y: n.getFullYear(), m: n.getMonth() }; }); };
  const dayList = Array.from({ length: days }, (_, i) => i + 1);
  const booked = (hallId: string, date: string) => (['night', 'day'] as Slot[]).filter((sl) => index.has(`${hallId}|${date}|${sl}`)).length;
  const totalSlots = s.halls.length * days * 2;
  const used = index.size;

  return (
    <div className="card">
      <div className="card-header">
        <h2 className="card-title"><CalendarDays size={18} className="text-primary-600" />التقويم — توافر القاعات</h2>
        <div className="flex items-center gap-1">
          <button className="btn-secondary btn-sm" onClick={() => shift(-1)} aria-label="الشهر السابق"><ChevronRight size={16} /></button>
          <span className="min-w-[110px] text-center text-sm font-bold">{MONTHS[ym.m]} {ym.y}</span>
          <button className="btn-secondary btn-sm" onClick={() => shift(1)} aria-label="الشهر التالي"><ChevronLeft size={16} /></button>
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-3 px-4 pt-3 text-xs text-slate-600">
        <Legend cls="bg-emerald-100 ring-emerald-300" label="متاح" />
        <Legend cls="bg-amber-200 ring-amber-400" label="محجوز جزئياً (فترة واحدة)" />
        <Legend cls="bg-rose-500 ring-rose-600" label="محجوز" />
        <span className="ms-auto">نسبة الإشغال: <b className="num text-primary-700">{Math.round((used / totalSlots) * 100)}٪</b></span>
      </div>
      <div className="overflow-x-auto p-4">
        <table className="w-full border-separate border-spacing-[3px] text-[11px]">
          <thead>
            <tr>
              <th className="sticky right-0 z-10 min-w-[120px] bg-white text-start font-semibold text-slate-500">القاعة</th>
              {dayList.map((d) => {
                const wd = new Date(ym.y, ym.m, d).getDay();
                return <th key={d} className={cx('min-w-[26px] font-semibold', wd === 4 || wd === 5 ? 'text-primary-700' : 'text-slate-500')}><div className="num">{d}</div><div className="font-normal opacity-70">{WEEKDAYS[wd].slice(0, 2)}</div></th>;
              })}
            </tr>
          </thead>
          <tbody>
            {s.halls.map((h) => (
              <tr key={h.id}>
                <td className="sticky right-0 z-10 bg-white pe-2 text-xs font-bold text-slate-700">{h.name}</td>
                {dayList.map((d) => {
                  const date = `${prefix}-${pad(d)}`;
                  const n = booked(h.id, date);
                  return (
                    <td key={d} className="p-0">
                      <button onClick={() => setSelected(date)} title={`${h.name} — ${date}: ${n === 2 ? 'محجوز' : n === 1 ? 'محجوز جزئياً' : 'متاح'}`}
                        className={cx('h-7 w-full rounded ring-1 ring-inset transition hover:scale-110', n === 2 ? 'bg-rose-500 ring-rose-600' : n === 1 ? 'bg-amber-200 ring-amber-400' : 'bg-emerald-100 ring-emerald-300', selected === date && 'outline outline-2 outline-primary-600')} />
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {selected && (
        <div className="border-t border-slate-100 p-4">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-sm font-bold">{fmtDateLong(selected)}</h3>
            <button className="btn-ghost btn-sm" onClick={() => setSelected(null)}>إغلاق</button>
          </div>
          <div className="grid gap-3 md:grid-cols-3">
            {s.halls.map((h) => (
              <div key={h.id} className="rounded-lg border border-slate-200 p-3">
                <div className="mb-2 text-sm font-bold">{h.name}</div>
                {(['day', 'night'] as Slot[]).map((sl) => {
                  const b = index.get(`${h.id}|${selected}|${sl}`);
                  const c = b && s.customers.find((x) => x.id === b.customerId);
                  return (
                    <div key={sl} className="mb-1.5 flex items-center justify-between gap-2 rounded-md bg-slate-50 px-2 py-1.5 text-xs">
                      <span><b>{SLOTS[sl].label}</b></span>
                      {b ? (
                        <button className="truncate font-semibold text-rose-700 hover:underline" onClick={() => open({ kind: 'bookingDetails', bookingId: b.id })}>محجوز — {c?.name}</button>
                      ) : (
                        <button className="btn-primary btn-sm" onClick={() => open({ kind: 'booking', hallId: h.id, date: selected, slot: sl })}><Plus size={12} />متاح — احجز</button>
                      )}
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

const Legend = ({ cls, label }: { cls: string; label: string }) => (
  <span className="inline-flex items-center gap-1.5"><span className={cx('h-3 w-3 rounded ring-1 ring-inset', cls)} />{label}</span>
);
