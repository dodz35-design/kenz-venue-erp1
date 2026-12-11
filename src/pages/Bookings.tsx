import { useMemo } from 'react';
import { CalendarCheck, CalendarPlus, Clock, CheckCircle2, XCircle } from 'lucide-react';
import { useStore } from '../store/useStore';
import { useUI } from '../lib/ui-state';
import { PageHeader, StatCard } from '../components/ui';
import { AvailabilityCalendar } from '../components/AvailabilityCalendar';
import { BookingsTable } from '../components/BookingsTable';
import { fmtNum } from '../lib/utils';

export default function Bookings() {
  const bookings = useStore((s) => s.bookings);
  const { open } = useUI();
  const now = new Date();
  const c = useMemo(() => ({
    tentative: bookings.filter((b) => b.status === 'tentative').length,
    confirmed: bookings.filter((b) => b.status === 'confirmed').length,
    completed: bookings.filter((b) => b.status === 'completed').length,
    cancelled: bookings.filter((b) => b.status === 'cancelled').length,
  }), [bookings]);
  return (
    <div className="space-y-5">
      <PageHeader title="الحجوزات" subtitle="محرك الحجز مع حماية تلقائية من الحجز المزدوج لنفس القاعة والفترة" icon={<CalendarCheck size={22} />}
        actions={<button className="btn-primary" onClick={() => open({ kind: 'booking' })}><CalendarPlus size={16} />حجز جديد</button>} />
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label="مؤكد" value={fmtNum(c.confirmed)} icon={<CheckCircle2 size={20} />} />
        <StatCard label="مبدئي (بانتظار التأكيد)" value={fmtNum(c.tentative)} icon={<Clock size={20} />} tone="amber" />
        <StatCard label="مكتمل" value={fmtNum(c.completed)} icon={<CalendarCheck size={20} />} tone="emerald" />
        <StatCard label="ملغي" value={fmtNum(c.cancelled)} icon={<XCircle size={20} />} tone="rose" />
      </div>
      <AvailabilityCalendar initialYear={now.getFullYear()} initialMonth={now.getMonth()} />
      <div className="card"><BookingsTable bookings={bookings} pageSize={15} /></div>
    </div>
  );
}
