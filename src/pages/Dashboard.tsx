import { useMemo } from 'react';
import { CalendarPlus, LayoutGrid, Wallet, TrendingUp, CalendarCheck, AlertTriangle, ChevronLeft, Building2 } from 'lucide-react';
import { useStore } from '../store/useStore';
import { useUI } from '../lib/ui-state';
import { ExpenseAnalysis, RecentExpensesButton, SubscriptionsList } from '../components/DashboardWidgets';
import { AvailabilityCalendar } from '../components/AvailabilityCalendar';
import { BookingsTable } from '../components/BookingsTable';
import { StatCard } from '../components/ui';
import { NAV } from '../lib/nav';
import { go } from '../lib/router';
import { VENUE } from '../lib/constants';
import { fmtMoney, fmtNum, sum, todayISO } from '../lib/utils';
import { isRevenue, paidOf, remainingOf, totalOf } from '../lib/finance';

export default function Dashboard() {
  const s = useStore();
  const { open } = useUI();
  const today = todayISO();
  const stats = useMemo(() => {
    const active = s.bookings.filter(isRevenue);
    const year = active.filter((b) => b.date.startsWith('2026'));
    return {
      revenue: sum(year, totalOf),
      paid: sum(year, paidOf),
      remaining: sum(year, remainingOf),
      upcoming: active.filter((b) => b.date >= today).length,
      lowStock: s.inventory.filter((i) => i.qty <= i.minQty).length,
      customers: s.customers.length,
      vendors: s.vendors.length,
      unpaidExp: s.expenses.filter((e) => e.status !== 'paid').length,
    };
  }, [s.bookings, s.inventory, s.customers, s.vendors, s.expenses, today]);

  const cardMeta: Record<string, string> = {
    bookings: `${fmtNum(stats.upcoming)} حجز قادم`,
    customers: `${fmtNum(stats.customers)} عميل`,
    vendors: `${fmtNum(stats.vendors)} مورد`,
    purchases: `${fmtNum(stats.unpaidExp)} مستحق للدفع`,
    inventory: stats.lowStock ? `${fmtNum(stats.lowStock)} صنف تحت الحد` : 'المخزون سليم',
  };

  return (
    <div className="space-y-5">
      <section className="relative overflow-hidden rounded-2xl bg-primary-800 px-5 py-8 text-white sm:px-8 sm:py-10">
        <div className="pointer-events-none absolute -left-16 -top-16 h-64 w-64 rounded-full border-[28px] border-white/5" />
        <div className="pointer-events-none absolute -bottom-24 left-40 h-72 w-72 rounded-full border-[36px] border-white/5" />
        <div className="relative max-w-2xl">
          <span className="inline-block rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-primary-100">{VENUE.name} · {VENUE.nameEn}</span>
          <h1 className="mt-3 text-2xl font-bold leading-snug sm:text-4xl">منظومة متكاملة لإدارة قاعتك باحترافية</h1>
          <p className="mt-2 text-sm text-primary-100 sm:text-base">الحجوزات، العملاء، الموردين، المشتريات، المخازن والتقارير المالية — في لوحة تحكم واحدة لقاعات {s.halls.map((h, i) => <span key={h.id}>{i > 0 && '، '}<bdi className="whitespace-nowrap">{h.name}</bdi></span>)}.</p>
          <div className="mt-5 flex flex-wrap gap-2">
            <button className="btn bg-white text-primary-800 hover:bg-primary-50" onClick={() => open({ kind: 'booking' })}><CalendarPlus size={16} />حجز جديد</button>
            <RecentExpensesButton />
          </div>
        </div>
      </section>

      <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label="إيرادات 2026 (المتعاقد عليها)" value={fmtMoney(stats.revenue)} icon={<TrendingUp size={20} />} />
        <StatCard label="المحصّل" value={fmtMoney(stats.paid)} icon={<Wallet size={20} />} tone="emerald" />
        <StatCard label="المتبقي على العملاء" value={fmtMoney(stats.remaining)} icon={<AlertTriangle size={20} />} tone="rose" />
        <StatCard label="الحجوزات القادمة" value={fmtNum(stats.upcoming)} icon={<CalendarCheck size={20} />} tone="amber" />
      </section>

      <section className="grid gap-5 xl:grid-cols-2">
        <ExpenseAnalysis />
        <SubscriptionsList />
      </section>

      <AvailabilityCalendar initialYear={2026} initialMonth={7} />

      <div className="card">
        <div className="card-header">
          <h2 className="card-title"><LayoutGrid size={18} className="text-primary-600" />لوحة القاعات — كل المناسبات</h2>
          <div className="flex gap-2">
            <button className="btn-secondary btn-sm" onClick={() => go('halls')}><Building2 size={14} />إدارة القاعات</button>
            <button className="btn-primary btn-sm" onClick={() => open({ kind: 'booking' })}><CalendarPlus size={14} />حجز جديد</button>
          </div>
        </div>
        <BookingsTable bookings={s.bookings} pageSize={10} />
      </div>

      <section>
        <h2 className="mb-3 text-lg font-bold">وحدات النظام</h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
          {NAV.map((n) => (
            <button key={n.route} onClick={() => go(n.route)} className="card group flex flex-col items-start gap-2 p-4 text-start transition hover:border-primary-300 hover:shadow-md">
              <span className={n.group === 'ops' ? 'grid h-11 w-11 place-items-center rounded-xl bg-primary-600 text-white' : 'grid h-11 w-11 place-items-center rounded-xl bg-primary-50 text-primary-700'}>{n.icon}</span>
              <span className="text-base font-bold text-slate-900">{n.label}</span>
              <span className="text-xs text-slate-500">{cardMeta[n.route] ?? n.desc}</span>
              <span className="mt-auto inline-flex items-center gap-1 text-xs font-semibold text-primary-600 opacity-0 transition group-hover:opacity-100">فتح<ChevronLeft size={14} /></span>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
