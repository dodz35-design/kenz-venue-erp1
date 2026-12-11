import type { Booking, Expense } from './types';
import { DIRECT_CATEGORIES } from './constants';
import { sum } from './utils';

export const extrasOf = (b: Booking) => sum(b.adjustments.filter((a) => a.type === 'extra'), (a) => a.amount);
export const discountsOf = (b: Booking) => sum(b.adjustments.filter((a) => a.type === 'discount'), (a) => a.amount);
export const totalOf = (b: Booking) => b.basePrice + extrasOf(b) - discountsOf(b);
export const paidOf = (b: Booking) => sum(b.payments, (p) => p.amount);
export const remainingOf = (b: Booking) => (b.status === 'cancelled' ? 0 : Math.max(0, totalOf(b) - paidOf(b)));
export const isRevenue = (b: Booking) => b.status !== 'cancelled';
export const isDirect = (e: Expense) => !!e.bookingId || DIRECT_CATEGORIES.includes(e.category);

export function costByBooking(expenses: Expense[]) {
  const map = new Map<string, number>();
  for (const e of expenses) if (e.bookingId) map.set(e.bookingId, (map.get(e.bookingId) ?? 0) + e.amount);
  return map;
}

export interface MonthRow {
  month: number;
  revenue: number;
  direct: number;
  operating: number;
  inflow: number;
  outflow: number;
  events: number;
}

export function monthlySeries(bookings: Booking[], expenses: Expense[], year: number, hallId = 'all'): MonthRow[] {
  const rows: MonthRow[] = Array.from({ length: 12 }, (_, month) => ({ month, revenue: 0, direct: 0, operating: 0, inflow: 0, outflow: 0, events: 0 }));
  const y = String(year);
  for (const b of bookings) {
    if (hallId !== 'all' && b.hallId !== hallId) continue;
    if (isRevenue(b) && b.date.startsWith(y)) {
      const r = rows[Number(b.date.slice(5, 7)) - 1];
      r.revenue += totalOf(b);
      r.events += 1;
    }
    for (const p of b.payments) if (p.date.startsWith(y)) rows[Number(p.date.slice(5, 7)) - 1].inflow += p.amount;
  }
  for (const e of expenses) {
    if (hallId !== 'all' && e.hallId !== hallId) continue;
    if (!e.date.startsWith(y)) continue;
    const r = rows[Number(e.date.slice(5, 7)) - 1];
    if (isDirect(e)) r.direct += e.amount;
    else r.operating += e.amount;
    r.outflow += e.paidAmount;
  }
  return rows;
}
