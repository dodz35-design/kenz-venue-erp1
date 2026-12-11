import { useMemo, useState, type ReactNode } from 'react';
import { Droplets, TrendingUp, PartyPopper, Calculator, BadgePercent, FileSpreadsheet, Plus, Search } from 'lucide-react';
import { ResponsiveContainer, ComposedChart, BarChart, Bar, Line, XAxis, YAxis, Tooltip, Legend, CartesianGrid, Cell } from 'recharts';
import { useStore } from '../store/useStore';
import { useUI } from '../lib/ui-state';
import { Badge, Field, Modal, PageHeader, Pagination, StatCard, TableWrap } from '../components/ui';
import { BOOKING_STATUS, DIRECT_CATEGORIES, EVENT_TYPES, MONTHS, OPERATING_CATEGORIES } from '../lib/constants';
import { cx, fmtDate, fmtMoney, fmtNum, fmtPct, sum, todayISO } from '../lib/utils';
import { costByBooking, discountsOf, extrasOf, isDirect, isRevenue, monthlySeries, remainingOf, totalOf } from '../lib/finance';
import { CHART_COLORS } from './Purchases';

const short = (n: number) => (Math.abs(n) >= 1e6 ? `${(n / 1e6).toFixed(1)}م` : Math.abs(n) >= 1e3 ? `${Math.round(n / 1e3)}ألف` : String(n));
const tip = (v: number) => fmtMoney(v);

function Filters({ year, setYear, hall, setHall, extra }: { year: number; setYear: (y: number) => void; hall: string; setHall: (h: string) => void; extra?: ReactNode }) {
  const halls = useStore((s) => s.halls);
  return (
    <div className="flex flex-wrap gap-2">
      <select className="input w-auto" value={year} onChange={(e) => setYear(Number(e.target.value))}>{[2026].map((y) => <option key={y}>{y}</option>)}</select>
      <select className="input w-auto" value={hall} onChange={(e) => setHall(e.target.value)}><option value="all">كل القاعات</option>{halls.map((h) => <option key={h.id} value={h.id}>{h.name}</option>)}</select>
      {extra}
    </div>
  );
}

function ChartCard({ title, children, h = 'h-72' }: { title: string; children: ReactNode; h?: string }) {
  return (
    <div className="card p-4">
      <h3 className="card-title mb-3">{title}</h3>
      <div className={h} dir="ltr">{children}</div>
    </div>
  );
}

export function CashFlow() {
  const s = useStore();
  const [year, setYear] = useState(2026);
  const [hall, setHall] = useState('all');
  const today = todayISO();
  const data = useMemo(() => {
    let cum = 0;
    return monthlySeries(s.bookings, s.expenses, year, hall).map((r) => { cum += r.inflow - r.outflow; return { name: MONTHS[r.month], inflow: r.inflow, outflow: r.outflow, net: r.inflow - r.outflow, cum }; });
  }, [s.bookings, s.expenses, year, hall]);
  const receivable = sum(s.bookings.filter((b) => (hall === 'all' || b.hallId === hall) && isRevenue(b)), remainingOf);
  const overdue = sum(s.bookings.filter((b) => (hall === 'all' || b.hallId === hall) && isRevenue(b) && b.date < today), remainingOf);
  const payable = sum(s.expenses.filter((e) => hall === 'all' || e.hallId === hall), (e) => e.amount - e.paidAmount);
  const inflow = sum(data, (d) => d.inflow);
  const outflow = sum(data, (d) => d.outflow);
  const upcoming = s.bookings.filter((b) => isRevenue(b) && b.date >= today && remainingOf(b) > 0 && (hall === 'all' || b.hallId === hall)).sort((a, b) => a.date.localeCompare(b.date)).slice(0, 8);
  return (
    <div className="space-y-5">
      <PageHeader title="تقارير السيولة" subtitle="التدفقات النقدية الفعلية: المقبوضات من العملاء مقابل المدفوعات للموردين والمصروفات" icon={<Droplets size={22} />} actions={<Filters {...{ year, setYear, hall, setHall }} />} />
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label="إجمالي المقبوضات" value={fmtMoney(inflow)} tone="emerald" />
        <StatCard label="إجمالي المدفوعات" value={fmtMoney(outflow)} tone="rose" />
        <StatCard label="صافي التدفق النقدي" value={fmtMoney(inflow - outflow)} />
        <StatCard label="مستحقات لنا / علينا" value={`${short(receivable)} / ${short(payable)}`} hint={`متأخرات العملاء: ${fmtMoney(overdue)}`} tone="amber" />
      </div>
      <ChartCard title="التدفق النقدي الشهري والرصيد التراكمي">
        <ResponsiveContainer><ComposedChart data={data}><CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" /><XAxis dataKey="name" fontSize={11} reversed /><YAxis tickFormatter={short} fontSize={11} orientation="right" /><Tooltip formatter={tip} /><Legend />
          <Bar isAnimationActive={false} dataKey="inflow" name="مقبوضات" fill="#2563eb" radius={[4, 4, 0, 0]} /><Bar isAnimationActive={false} dataKey="outflow" name="مدفوعات" fill="#f87171" radius={[4, 4, 0, 0]} /><Line isAnimationActive={false} dataKey="cum" name="الرصيد التراكمي" stroke="#0f172a" strokeWidth={2} dot={false} /></ComposedChart></ResponsiveContainer>
      </ChartCard>
      <div className="grid gap-5 xl:grid-cols-2">
        <div className="card"><TableWrap><table className="table">
          <thead><tr><th>الشهر</th><th>مقبوضات</th><th>مدفوعات</th><th>الصافي</th><th>التراكمي</th></tr></thead>
          <tbody>{data.map((d) => <tr key={d.name}><td>{d.name}</td><td className="num text-emerald-700">{fmtMoney(d.inflow)}</td><td className="num text-rose-700">{fmtMoney(d.outflow)}</td><td className={cx('num font-semibold', d.net < 0 && 'text-rose-700')}>{fmtMoney(d.net)}</td><td className="num">{fmtMoney(d.cum)}</td></tr>)}</tbody>
        </table></TableWrap></div>
        <div className="card"><div className="card-header"><h3 className="card-title">تحصيلات متوقعة من الحجوزات القادمة</h3></div><TableWrap><table className="table">
          <thead><tr><th>الحجز</th><th>العميل</th><th>التاريخ</th><th>المتبقي</th></tr></thead>
          <tbody>{upcoming.map((b) => <tr key={b.id}><td className="num">{b.number}</td><td>{s.customers.find((c) => c.id === b.customerId)?.name}</td><td>{fmtDate(b.date)}</td><td className="num text-rose-700">{fmtMoney(remainingOf(b))}</td></tr>)}</tbody>
        </table></TableWrap></div>
      </div>
    </div>
  );
}

export function Profitability() {
  const s = useStore();
  const [year, setYear] = useState(2026);
  const [hall, setHall] = useState('all');
  const data = useMemo(() => monthlySeries(s.bookings, s.expenses, year, hall).map((r) => ({ name: MONTHS[r.month], revenue: r.revenue, cost: r.direct + r.operating, profit: r.revenue - r.direct - r.operating, margin: r.revenue ? ((r.revenue - r.direct - r.operating) / r.revenue) * 100 : 0 })), [s.bookings, s.expenses, year, hall]);
  const byHall = useMemo(() => s.halls.map((h) => {
    const rows = monthlySeries(s.bookings, s.expenses, year, h.id);
    const revenue = sum(rows, (r) => r.revenue), direct = sum(rows, (r) => r.direct), operating = sum(rows, (r) => r.operating), events = sum(rows, (r) => r.events);
    return { hall: h, revenue, direct, operating, events, profit: revenue - direct - operating };
  }), [s.halls, s.bookings, s.expenses, year]);
  const general = sum(s.expenses.filter((e) => e.hallId === null && e.date.startsWith(String(year))), (e) => e.amount);
  const rev = sum(data, (d) => d.revenue), cost = sum(data, (d) => d.cost);
  return (
    <div className="space-y-5">
      <PageHeader title="تقارير الربحية" subtitle="الإيرادات المتعاقد عليها حسب تاريخ المناسبة مقابل التكاليف المباشرة والتشغيلية" icon={<TrendingUp size={22} />} actions={<Filters {...{ year, setYear, hall, setHall }} />} />
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label="الإيرادات" value={fmtMoney(rev)} />
        <StatCard label="إجمالي التكاليف" value={fmtMoney(cost)} tone="rose" />
        <StatCard label="صافي الربح" value={fmtMoney(rev - cost)} tone="emerald" />
        <StatCard label="هامش الربح" value={fmtPct(rev ? ((rev - cost) / rev) * 100 : 0)} tone="amber" />
      </div>
      {hall !== 'all' && <p className="text-xs text-slate-500">عند اختيار قاعة، المصروفات العامة (الرواتب، الكهرباء، التسويق) لا تُحمّل على القاعة.</p>}
      <ChartCard title="الإيرادات والتكاليف وصافي الربح شهرياً">
        <ResponsiveContainer><ComposedChart data={data}><CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" /><XAxis dataKey="name" fontSize={11} reversed /><YAxis tickFormatter={short} fontSize={11} orientation="right" /><Tooltip formatter={tip} /><Legend />
          <Bar isAnimationActive={false} dataKey="revenue" name="الإيرادات" fill="#2563eb" radius={[4, 4, 0, 0]} /><Bar isAnimationActive={false} dataKey="cost" name="التكاليف" fill="#94a3b8" radius={[4, 4, 0, 0]} /><Line isAnimationActive={false} dataKey="profit" name="صافي الربح" stroke="#059669" strokeWidth={2.5} /></ComposedChart></ResponsiveContainer>
      </ChartCard>
      <div className="card"><div className="card-header"><h3 className="card-title">الربحية حسب القاعة — {year}</h3></div><TableWrap><table className="table">
        <thead><tr><th>القاعة</th><th>المناسبات</th><th>الإيرادات</th><th>تكاليف مباشرة</th><th>مصروفات القاعة</th><th>ربح القاعة</th><th>الهامش</th></tr></thead>
        <tbody>
          {byHall.map((r) => <tr key={r.hall.id}><td className="font-semibold">{r.hall.name}</td><td className="num">{r.events}</td><td className="num">{fmtMoney(r.revenue)}</td><td className="num">{fmtMoney(r.direct)}</td><td className="num">{fmtMoney(r.operating)}</td><td className="num font-bold text-emerald-700">{fmtMoney(r.profit)}</td><td className="num">{fmtPct(r.revenue ? (r.profit / r.revenue) * 100 : 0)}</td></tr>)}
          <tr><td className="font-semibold">مصروفات عامة غير موزعة</td><td /><td /><td /><td className="num text-rose-700">{fmtMoney(general)}</td><td className="num text-rose-700">− {fmtMoney(general)}</td><td /></tr>
        </tbody>
        <tfoot><tr><td>الإجمالي</td><td className="num">{sum(byHall, (r) => r.events)}</td><td className="num">{fmtMoney(sum(byHall, (r) => r.revenue))}</td><td className="num">{fmtMoney(sum(byHall, (r) => r.direct))}</td><td className="num">{fmtMoney(sum(byHall, (r) => r.operating) + general)}</td><td className="num">{fmtMoney(sum(byHall, (r) => r.profit) - general)}</td><td /></tr></tfoot>
      </table></TableWrap></div>
    </div>
  );
}

function useEventRows(hall: string, type: string, month: string) {
  const s = useStore();
  return useMemo(() => {
    const costs = costByBooking(s.expenses);
    return s.bookings.filter((b) => isRevenue(b) && (hall === 'all' || b.hallId === hall) && (type === 'all' || b.eventType === type) && (month === 'all' || b.date.slice(5, 7) === month) && b.date < todayISO())
      .map((b) => { const revenue = totalOf(b); const cost = costs.get(b.id) ?? 0; return { b, revenue, cost, profit: revenue - cost, margin: revenue ? ((revenue - cost) / revenue) * 100 : 0 }; });
  }, [s.bookings, s.expenses, hall, type, month]);
}

function EventFilters({ hall, setHall, type, setType, month, setMonth }: { hall: string; setHall: (v: string) => void; type: string; setType: (v: string) => void; month: string; setMonth: (v: string) => void }) {
  const halls = useStore((s) => s.halls);
  return (
    <div className="flex flex-wrap gap-2">
      <select className="input w-auto" value={hall} onChange={(e) => setHall(e.target.value)}><option value="all">كل القاعات</option>{halls.map((h) => <option key={h.id} value={h.id}>{h.name}</option>)}</select>
      <select className="input w-auto" value={type} onChange={(e) => setType(e.target.value)}><option value="all">كل المناسبات</option>{EVENT_TYPES.map((t) => <option key={t}>{t}</option>)}</select>
      <select className="input w-auto" value={month} onChange={(e) => setMonth(e.target.value)}><option value="all">كل الشهور</option>{MONTHS.map((m, i) => <option key={m} value={String(i + 1).padStart(2, '0')}>{m}</option>)}</select>
    </div>
  );
}

export function EventProfit() {
  const s = useStore();
  const { open } = useUI();
  const [hall, setHall] = useState('all');
  const [type, setType] = useState('زفاف');
  const [month, setMonth] = useState('all');
  const [sort, setSort] = useState<'profit' | 'margin' | 'date'>('profit');
  const [page, setPage] = useState(1);
  const rows = useEventRows(hall, type, month);
  const sorted = [...rows].sort((a, b) => (sort === 'date' ? b.b.date.localeCompare(a.b.date) : b[sort] - a[sort]));
  const top = sorted.slice(0, 10).map((r) => ({ name: r.b.number, profit: r.profit }));
  const byType = EVENT_TYPES.map((t) => { const r = rows.filter((x) => x.b.eventType === t); return { t, n: r.length, profit: sum(r, (x) => x.profit), avg: r.length ? sum(r, (x) => x.margin) / r.length : 0 }; }).filter((x) => x.n);
  const pages = Math.max(1, Math.ceil(sorted.length / 12));
  const cur = Math.min(page, pages);
  return (
    <div className="space-y-5">
      <PageHeader title="ربحية أفراح" subtitle="صافي ربح كل مناسبة منفذة = إجمالي العقد − التكاليف المباشرة المرتبطة بها" icon={<PartyPopper size={22} />} actions={<EventFilters {...{ hall, setHall, type, setType, month, setMonth }} />} />
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label="مناسبات منفذة" value={fmtNum(rows.length)} />
        <StatCard label="إيرادات المناسبات" value={fmtMoney(sum(rows, (r) => r.revenue))} tone="slate" />
        <StatCard label="صافي الربح" value={fmtMoney(sum(rows, (r) => r.profit))} tone="emerald" />
        <StatCard label="متوسط الهامش" value={fmtPct(rows.length ? sum(rows, (r) => r.margin) / rows.length : 0)} tone="amber" />
      </div>
      <div className="grid gap-5 xl:grid-cols-3">
        <div className="xl:col-span-2"><ChartCard title="أعلى 10 مناسبات ربحية">
          <ResponsiveContainer><BarChart data={top}><CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" /><XAxis dataKey="name" fontSize={10} reversed /><YAxis tickFormatter={short} fontSize={11} orientation="right" /><Tooltip formatter={tip} /><Bar isAnimationActive={false} dataKey="profit" name="صافي الربح" fill="#2563eb" radius={[4, 4, 0, 0]} /></BarChart></ResponsiveContainer>
        </ChartCard></div>
        <div className="card"><div className="card-header"><h3 className="card-title">حسب نوع المناسبة</h3></div><TableWrap><table className="table">
          <thead><tr><th>النوع</th><th>العدد</th><th>الربح</th><th>متوسط الهامش</th></tr></thead>
          <tbody>{byType.map((x) => <tr key={x.t}><td>{x.t}</td><td className="num">{x.n}</td><td className="num">{fmtMoney(x.profit)}</td><td className="num">{fmtPct(x.avg)}</td></tr>)}</tbody>
        </table></TableWrap></div>
      </div>
      <div className="card">
        <div className="flex justify-end border-b border-slate-100 p-3"><select className="input w-auto" value={sort} onChange={(e) => setSort(e.target.value as typeof sort)}><option value="profit">ترتيب: الأعلى ربحاً</option><option value="margin">ترتيب: الأعلى هامشاً</option><option value="date">ترتيب: الأحدث</option></select></div>
        <TableWrap><table className="table">
          <thead><tr><th>الحجز</th><th>العميل</th><th>القاعة</th><th>التاريخ</th><th>المناسبة</th><th>الإيراد</th><th>التكلفة</th><th>صافي الربح</th><th>الهامش</th></tr></thead>
          <tbody>{sorted.slice((cur - 1) * 12, cur * 12).map(({ b, revenue, cost, profit, margin }) => (
            <tr key={b.id} className="cursor-pointer" onClick={() => open({ kind: 'bookingDetails', bookingId: b.id })}>
              <td className="num text-primary-700">{b.number}</td><td>{s.customers.find((c) => c.id === b.customerId)?.name}</td><td>{s.halls.find((h) => h.id === b.hallId)?.name.replace('قاعة ', '')}</td><td>{fmtDate(b.date)}</td><td>{b.eventType}</td>
              <td className="num">{fmtMoney(revenue)}</td><td className="num text-rose-700">{fmtMoney(cost)}</td><td className="num font-bold text-emerald-700">{fmtMoney(profit)}</td>
              <td><div className="flex items-center gap-2"><div className="h-1.5 w-16 rounded-full bg-slate-100"><div className="h-1.5 rounded-full bg-emerald-500" style={{ width: `${Math.max(0, Math.min(100, margin))}%` }} /></div><span className="num text-xs">{fmtPct(margin)}</span></div></td>
            </tr>))}</tbody>
        </table></TableWrap>
        <Pagination page={cur} pages={pages} onPage={setPage} />
      </div>
    </div>
  );
}

export function EventCost() {
  const s = useStore();
  const { open } = useUI();
  const [q, setQ] = useState('');
  const candidates = useMemo(() => {
    const t = q.trim();
    return s.bookings.filter((b) => isRevenue(b) && (!t || b.number.includes(t) || s.customers.find((c) => c.id === b.customerId)?.name.includes(t)))
      .sort((a, b) => Math.abs(+new Date(a.date) - Date.now()) - Math.abs(+new Date(b.date) - Date.now())).slice(0, 30);
  }, [s.bookings, s.customers, q]);
  const [sel, setSel] = useState<string | null>(null);
  const b = s.bookings.find((x) => x.id === (sel ?? candidates[0]?.id));
  const costs = b ? s.expenses.filter((e) => e.bookingId === b.id) : [];
  const byCat = DIRECT_CATEGORIES.map((c) => ({ name: c, value: sum(costs.filter((e) => e.category === c), (e) => e.amount) })).filter((x) => x.value);
  const totalCost = sum(costs, (e) => e.amount);
  const revenue = b ? totalOf(b) : 0;
  const avgByPlan = useMemo(() => {
    const costMap = costByBooking(s.expenses);
    return s.plans.map((p) => { const bs = s.bookings.filter((x) => x.planId === p.id && x.status === 'completed'); const c = sum(bs, (x) => costMap.get(x.id) ?? 0); return { p, n: bs.length, avgCost: bs.length ? c / bs.length : 0, avgRev: bs.length ? sum(bs, totalOf) / bs.length : 0 }; }).filter((x) => x.n);
  }, [s.plans, s.bookings, s.expenses]);
  return (
    <div className="space-y-5">
      <PageHeader title="تكلفة أفراح" subtitle="تفصيل التكاليف المباشرة لكل مناسبة: تموين، ديكور، إضاءة، صوت، تصوير وعمالة" icon={<Calculator size={22} />} />
      <div className="grid gap-5 lg:grid-cols-3">
        <div className="card">
          <div className="border-b border-slate-100 p-3"><div className="relative"><Search size={15} className="absolute start-3 top-1/2 -translate-y-1/2 text-slate-400" /><input className="input ps-9" placeholder="ابحث عن حجز" value={q} onChange={(e) => setQ(e.target.value)} /></div></div>
          <ul className="max-h-[520px] divide-y divide-slate-100 overflow-y-auto">
            {candidates.map((x) => (
              <li key={x.id}><button onClick={() => setSel(x.id)} className={cx('flex w-full items-center justify-between gap-2 px-3 py-2 text-start text-sm hover:bg-slate-50', b?.id === x.id && 'bg-primary-50')}>
                <span><span className="num block font-semibold text-primary-700">{x.number}</span><span className="text-xs text-slate-500">{s.customers.find((c) => c.id === x.customerId)?.name} · {fmtDate(x.date)}</span></span>
                <Badge cls={BOOKING_STATUS[x.status].cls}>{BOOKING_STATUS[x.status].label}</Badge></button></li>))}
          </ul>
        </div>
        <div className="space-y-5 lg:col-span-2">
          {b && (
            <div className="card">
              <div className="card-header">
                <h3 className="card-title">{b.number} — {s.customers.find((c) => c.id === b.customerId)?.name}</h3>
                <button className="btn-primary btn-sm" onClick={() => open({ kind: 'expense', bookingId: b.id })}><Plus size={14} />إضافة تكلفة</button>
              </div>
              <div className="grid grid-cols-3 gap-2 p-3 text-center">
                <div className="rounded-lg bg-slate-50 p-2"><div className="text-xs text-slate-500">قيمة العقد</div><div className="num font-bold">{fmtMoney(revenue)}</div></div>
                <div className="rounded-lg bg-rose-50 p-2"><div className="text-xs text-slate-500">إجمالي التكلفة</div><div className="num font-bold text-rose-700">{fmtMoney(totalCost)}</div></div>
                <div className="rounded-lg bg-emerald-50 p-2"><div className="text-xs text-slate-500">الربح / الهامش</div><div className="num font-bold text-emerald-700">{fmtMoney(revenue - totalCost)} · {fmtPct(revenue ? ((revenue - totalCost) / revenue) * 100 : 0)}</div></div>
              </div>
              {byCat.length > 0 && <div className="h-56 px-3" dir="ltr"><ResponsiveContainer><BarChart data={byCat} layout="vertical" margin={{ left: 10, right: 10 }}><XAxis type="number" tickFormatter={short} fontSize={11} reversed /><YAxis type="category" dataKey="name" width={90} fontSize={11} orientation="right" /><Tooltip formatter={tip} /><Bar isAnimationActive={false} dataKey="value" name="التكلفة" radius={[4, 4, 4, 4]}>{byCat.map((_, i) => <Cell key={i} fill={CHART_COLORS[i]} />)}</Bar></BarChart></ResponsiveContainer></div>}
              <TableWrap><table className="table">
                <thead><tr><th>البند</th><th>البيان</th><th>المورد</th><th>القيمة</th><th>نسبة من العقد</th></tr></thead>
                <tbody>{costs.map((e) => <tr key={e.id} className="cursor-pointer" onClick={() => open({ kind: 'expense', expenseId: e.id })}><td>{e.category}</td><td className="whitespace-normal">{e.description}</td><td>{s.vendors.find((v) => v.id === e.vendorId)?.name ?? '—'}</td><td className="num">{fmtMoney(e.amount)}</td><td className="num">{fmtPct(revenue ? (e.amount / revenue) * 100 : 0)}</td></tr>)}
                  {!costs.length && <tr><td colSpan={5} className="text-center text-slate-400">لم تُسجل تكاليف لهذه المناسبة بعد</td></tr>}</tbody>
              </table></TableWrap>
            </div>
          )}
          <div className="card"><div className="card-header"><h3 className="card-title">متوسط التكلفة حسب الباقة (مناسبات مكتملة)</h3></div><TableWrap><table className="table">
            <thead><tr><th>الباقة</th><th>عدد المناسبات</th><th>متوسط الإيراد</th><th>متوسط التكلفة</th><th>نسبة التكلفة</th></tr></thead>
            <tbody>{avgByPlan.map((x) => <tr key={x.p.id}><td>{x.p.name}</td><td className="num">{x.n}</td><td className="num">{fmtMoney(x.avgRev)}</td><td className="num">{fmtMoney(x.avgCost)}</td><td className="num">{fmtPct(x.avgRev ? (x.avgCost / x.avgRev) * 100 : 0)}</td></tr>)}</tbody>
          </table></TableWrap></div>
        </div>
      </div>
    </div>
  );
}

export function Adjustments() {
  const s = useStore();
  const { open, notify } = useUI();
  const [type, setType] = useState<'all' | 'extra' | 'discount'>('all');
  const [page, setPage] = useState(1);
  const [form, setForm] = useState<{ bookingId: string; type: 'extra' | 'discount'; label: string; amount: number } | null>(null);
  const all = useMemo(() => s.bookings.filter(isRevenue).flatMap((b) => b.adjustments.map((a) => ({ a, b }))).sort((x, y) => y.b.date.localeCompare(x.b.date)), [s.bookings]);
  const rows = all.filter((x) => type === 'all' || x.a.type === type);
  const extras = sum(s.bookings.filter(isRevenue), extrasOf);
  const discounts = sum(s.bookings.filter(isRevenue), discountsOf);
  const byLabel = useMemo(() => {
    const m = new Map<string, { type: string; n: number; v: number }>();
    all.forEach(({ a }) => { const r = m.get(a.label) ?? { type: a.type, n: 0, v: 0 }; r.n++; r.v += a.amount; m.set(a.label, r); });
    return [...m.entries()].map(([label, r]) => ({ label, ...r })).sort((a, b) => b.v - a.v);
  }, [all]);
  const pages = Math.max(1, Math.ceil(rows.length / 15));
  const cur = Math.min(page, pages);
  const future = s.bookings.filter((b) => isRevenue(b) && b.date >= todayISO()).sort((a, b) => a.date.localeCompare(b.date));
  const save = () => {
    if (!form?.bookingId || !form.label.trim() || form.amount <= 0) return notify('أكمل البيانات', 'err');
    s.addAdjustment(form.bookingId, { type: form.type, label: form.label.trim(), amount: form.amount, date: todayISO() });
    notify('تم الحفظ'); setForm(null);
  };
  return (
    <div className="space-y-5">
      <PageHeader title="إضافات وخصومات" subtitle="البنود الإضافية المباعة للعملاء والخصومات الممنوحة على العقود" icon={<BadgePercent size={22} />}
        actions={<button className="btn-primary" onClick={() => setForm({ bookingId: future[0]?.id ?? '', type: 'extra', label: '', amount: 0 })}><Plus size={16} />إضافة / خصم</button>} />
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label="إجمالي الإضافات" value={fmtMoney(extras)} tone="emerald" />
        <StatCard label="إجمالي الخصومات" value={fmtMoney(discounts)} tone="rose" />
        <StatCard label="الصافي" value={fmtMoney(extras - discounts)} />
        <StatCard label="عدد البنود" value={fmtNum(all.length)} tone="slate" />
      </div>
      <div className="grid gap-5 xl:grid-cols-3">
        <div className="card xl:col-span-2">
          <div className="flex gap-2 border-b border-slate-100 p-3">{(['all', 'extra', 'discount'] as const).map((k) => <button key={k} onClick={() => { setType(k); setPage(1); }} className={cx('rounded-full px-3 py-1 text-sm font-semibold', type === k ? 'bg-primary-600 text-white' : 'bg-slate-100 text-slate-600')}>{k === 'all' ? 'الكل' : k === 'extra' ? 'إضافات' : 'خصومات'}</button>)}</div>
          <TableWrap><table className="table">
            <thead><tr><th>الحجز</th><th>العميل</th><th>تاريخ المناسبة</th><th>النوع</th><th>البيان</th><th>المبلغ</th></tr></thead>
            <tbody>{rows.slice((cur - 1) * 15, cur * 15).map(({ a, b }) => (
              <tr key={a.id} className="cursor-pointer" onClick={() => open({ kind: 'bookingDetails', bookingId: b.id })}><td className="num text-primary-700">{b.number}</td><td>{s.customers.find((c) => c.id === b.customerId)?.name}</td><td>{fmtDate(b.date)}</td>
                <td><Badge cls={a.type === 'extra' ? 'bg-emerald-50 text-emerald-700 ring-emerald-200' : 'bg-rose-50 text-rose-700 ring-rose-200'}>{a.type === 'extra' ? 'إضافة' : 'خصم'}</Badge></td><td>{a.label}</td>
                <td className={cx('num font-semibold', a.type === 'extra' ? 'text-emerald-700' : 'text-rose-700')}>{a.type === 'extra' ? '+' : '−'} {fmtMoney(a.amount)}</td></tr>))}</tbody>
          </table></TableWrap>
          <Pagination page={cur} pages={pages} onPage={setPage} />
        </div>
        <div className="card"><div className="card-header"><h3 className="card-title">ملخص البنود</h3></div><TableWrap><table className="table">
          <thead><tr><th>البند</th><th>العدد</th><th>القيمة</th></tr></thead>
          <tbody>{byLabel.map((x) => <tr key={x.label}><td><span className={cx('me-1 inline-block h-2 w-2 rounded-full', x.type === 'extra' ? 'bg-emerald-500' : 'bg-rose-500')} />{x.label}</td><td className="num">{x.n}</td><td className="num">{fmtMoney(x.v)}</td></tr>)}</tbody>
        </table></TableWrap></div>
      </div>
      <Modal open={!!form} onClose={() => setForm(null)} title="إضافة بند / خصم على حجز" footer={<><button className="btn-secondary" onClick={() => setForm(null)}>إلغاء</button><button className="btn-primary" onClick={save}>حفظ</button></>}>
        {form && (
          <div className="grid grid-cols-2 gap-3">
            <Field label="الحجز" className="col-span-2"><select className="input" value={form.bookingId} onChange={(e) => setForm({ ...form, bookingId: e.target.value })}>{future.map((b) => <option key={b.id} value={b.id}>{b.number} — {s.customers.find((c) => c.id === b.customerId)?.name} — {b.date}</option>)}</select></Field>
            <Field label="النوع"><select className="input" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value as 'extra' | 'discount' })}><option value="extra">إضافة</option><option value="discount">خصم</option></select></Field>
            <Field label="المبلغ"><input type="number" className="input num" value={form.amount || ''} onChange={(e) => setForm({ ...form, amount: Number(e.target.value) })} /></Field>
            <Field label="البيان" className="col-span-2"><input className="input" list="adj-labels" value={form.label} onChange={(e) => setForm({ ...form, label: e.target.value })} /><datalist id="adj-labels">{byLabel.map((x) => <option key={x.label} value={x.label} />)}</datalist></Field>
          </div>
        )}
      </Modal>
    </div>
  );
}

export function IncomeStatement() {
  const s = useStore();
  const [year, setYear] = useState(2026);
  const [hall, setHall] = useState('all');
  const [from, setFrom] = useState(1);
  const [to, setTo] = useState(new Date().getMonth() + 1);
  const data = useMemo(() => {
    const inRange = (d: string) => d.startsWith(String(year)) && Number(d.slice(5, 7)) >= from && Number(d.slice(5, 7)) <= to && d <= todayISO();
    const bs = s.bookings.filter((b) => isRevenue(b) && inRange(b.date) && (hall === 'all' || b.hallId === hall));
    const es = s.expenses.filter((e) => inRange(e.date) && (hall === 'all' || e.hallId === hall));
    const base = sum(bs, (b) => b.basePrice), ext = sum(bs, extrasOf), disc = sum(bs, discountsOf);
    const direct = DIRECT_CATEGORIES.map((c) => ({ c, v: sum(es.filter((e) => isDirect(e) && e.category === c), (e) => e.amount) }));
    const op = OPERATING_CATEGORIES.map((c) => ({ c, v: sum(es.filter((e) => !isDirect(e) && e.category === c), (e) => e.amount) }));
    return { events: bs.length, base, ext, disc, net: base + ext - disc, direct, op, directT: sum(direct, (x) => x.v), opT: sum(op, (x) => x.v) };
  }, [s.bookings, s.expenses, year, hall, from, to]);
  const gross = data.net - data.directT;
  const netProfit = gross - data.opT;
  const pct = (v: number) => fmtPct(data.net ? (v / data.net) * 100 : 0);
  const Line2 = ({ k, v, level = 1, bold, tone }: { k: string; v: number; level?: number; bold?: boolean; tone?: string }) => (
    <tr className={cx(bold && 'bg-slate-50 font-bold')}><td className={cx(level === 2 && 'ps-8 text-slate-600')}>{k}</td><td className={cx('num text-end', tone)}>{fmtMoney(v)}</td><td className="num text-end text-xs text-slate-500">{pct(v)}</td></tr>
  );
  return (
    <div className="space-y-5">
      <PageHeader title="قائمة الدخل" subtitle="قائمة الدخل التفصيلية للمناسبات المنفذة حتى اليوم" icon={<FileSpreadsheet size={22} />}
        actions={<Filters {...{ year, setYear, hall, setHall }} extra={<>
          <select className="input w-auto" value={from} onChange={(e) => setFrom(Number(e.target.value))} aria-label="من شهر">{MONTHS.map((m, i) => <option key={m} value={i + 1}>من {m}</option>)}</select>
          <select className="input w-auto" value={to} onChange={(e) => setTo(Number(e.target.value))} aria-label="إلى شهر">{MONTHS.map((m, i) => <option key={m} value={i + 1}>إلى {m}</option>)}</select></>} />} />
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label="صافي الإيرادات" value={fmtMoney(data.net)} hint={`${fmtNum(data.events)} مناسبة`} />
        <StatCard label="مجمل الربح" value={fmtMoney(gross)} hint={`هامش ${pct(gross)}`} tone="emerald" />
        <StatCard label="المصروفات التشغيلية" value={fmtMoney(data.opT)} tone="rose" />
        <StatCard label="صافي الربح" value={fmtMoney(netProfit)} hint={`هامش ${pct(netProfit)}`} tone={netProfit >= 0 ? 'emerald' : 'rose'} />
      </div>
      <div className="card mx-auto max-w-3xl">
        <div className="card-header"><h3 className="card-title">قائمة الدخل — {hall === 'all' ? 'كل القاعات' : s.halls.find((h) => h.id === hall)?.name} — {MONTHS[from - 1]} إلى {MONTHS[to - 1]} {year}</h3></div>
        <TableWrap><table className="table">
          <thead><tr><th>البيان</th><th className="text-end">المبلغ</th><th className="text-end">% من الإيرادات</th></tr></thead>
          <tbody>
            <Line2 k="إيرادات تأجير القاعات" v={data.base} level={2} />
            <Line2 k="إيرادات الخدمات الإضافية" v={data.ext} level={2} />
            <Line2 k="يُخصم: الخصومات الممنوحة" v={-data.disc} level={2} tone="text-rose-700" />
            <Line2 k="صافي الإيرادات" v={data.net} bold />
            {data.direct.map((x) => <Line2 key={x.c} k={x.c} v={-x.v} level={2} tone="text-rose-700" />)}
            <Line2 k="إجمالي تكاليف المناسبات المباشرة" v={-data.directT} bold tone="text-rose-700" />
            <Line2 k="مجمل الربح" v={gross} bold tone="text-emerald-700" />
            {data.op.map((x) => <Line2 key={x.c} k={x.c} v={-x.v} level={2} tone="text-rose-700" />)}
            <Line2 k="إجمالي المصروفات التشغيلية" v={-data.opT} bold tone="text-rose-700" />
            <tr className="bg-primary-50 text-base font-bold"><td>صافي الربح / (الخسارة)</td><td className={cx('num text-end', netProfit >= 0 ? 'text-emerald-700' : 'text-rose-700')}>{fmtMoney(netProfit)}</td><td className="num text-end text-xs">{pct(netProfit)}</td></tr>
          </tbody>
        </table></TableWrap>
        {hall !== 'all' && <p className="px-4 py-2 text-xs text-slate-500">المصروفات العامة غير المرتبطة بقاعة (رواتب، كهرباء، تسويق) لا تظهر عند اختيار قاعة واحدة.</p>}
      </div>
    </div>
  );
}
