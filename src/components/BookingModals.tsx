import { useMemo, useState } from 'react';
import { AlertTriangle, CheckCircle2, Printer, Wallet, RefreshCw, Pencil, Plus, Trash2 } from 'lucide-react';
import { useStore } from '../store/useStore';
import { useUI } from '../lib/ui-state';
import { Badge, Field, Modal } from './ui';
import { BOOKING_STATUS, EVENT_TYPES, PAYMENT_METHODS, SLOTS } from '../lib/constants';
import { cx, fmtDate, fmtDateLong, fmtMoney, todayISO } from '../lib/utils';
import { discountsOf, extrasOf, paidOf, remainingOf, totalOf } from '../lib/finance';
import type { BookingStatus, PaymentMethod, Slot } from '../lib/types';

export function BookingFormModal({ bookingId, hallId, date, slot }: { bookingId?: string; hallId?: string; date?: string; slot?: Slot }) {
  const s = useStore();
  const { close, notify, open } = useUI();
  const existing = bookingId ? s.bookings.find((b) => b.id === bookingId) : undefined;
  const activePlans = s.plans.filter((p) => p.active || p.id === existing?.planId);

  const [customerMode, setCustomerMode] = useState<'existing' | 'new'>(existing ? 'existing' : 'new');
  const [customerId, setCustomerId] = useState(existing?.customerId ?? '');
  const [customerQuery, setCustomerQuery] = useState('');
  const [newCustomer, setNewCustomer] = useState({ name: '', phone: '', area: 'الهرم', source: 'زيارة مباشرة', email: '' });
  const [form, setForm] = useState({
    hallId: existing?.hallId ?? hallId ?? s.halls[0].id,
    date: existing?.date ?? date ?? todayISO(),
    slot: (existing?.slot ?? slot ?? 'night') as Slot,
    planId: existing?.planId ?? activePlans[0]?.id ?? '',
    eventType: existing?.eventType ?? 'زفاف',
    guests: existing?.guests ?? 250,
    basePrice: existing?.basePrice ?? activePlans[0]?.price ?? 0,
    status: (existing?.status ?? 'confirmed') as BookingStatus,
    deposit: 0,
    method: 'نقدي' as PaymentMethod,
    notes: existing?.notes ?? '',
  });
  const [error, setError] = useState('');
  const set = <K extends keyof typeof form>(k: K, v: (typeof form)[K]) => { setForm((f) => ({ ...f, [k]: v })); setError(''); };

  const hall = s.halls.find((h) => h.id === form.hallId)!;
  const slotState = (sl: Slot) => s.findConflict(form.hallId, form.date, sl, existing?.id);
  const conflict = slotState(form.slot);
  const overCapacity = form.guests > hall.maxGuests;
  const underCapacity = form.guests > 0 && form.guests < hall.minGuests;
  const matches = useMemo(() => {
    const q = customerQuery.trim();
    return s.customers.filter((c) => !q || c.name.includes(q) || c.phone.includes(q)).slice(0, 8);
  }, [customerQuery, s.customers]);
  const selectedCustomer = s.customers.find((c) => c.id === customerId);

  const submit = () => {
    if (conflict) return setError(`لا يمكن الحفظ: الفترة محجوزة (حجز ${conflict.number}).`);
    if (overCapacity) return setError(`عدد الضيوف يتجاوز سعة القاعة (${hall.maxGuests}).`);
    let cid = customerId;
    if (customerMode === 'new') {
      if (!newCustomer.name.trim() || !newCustomer.phone.trim()) return setError('أدخل اسم العميل ورقم الهاتف.');
      if (!/^01[0125]\d{8}$/.test(newCustomer.phone.trim())) return setError('رقم الهاتف غير صحيح (مثال: 01012345678).');
    } else if (!cid) return setError('اختر العميل.');
    if (!form.date) return setError('اختر التاريخ.');
    if (form.deposit < 0 || form.deposit > form.basePrice) return setError('مبلغ المقدم يجب أن يكون بين صفر وسعر الحجز.');
    if (customerMode === 'new') cid = s.addCustomer({ ...newCustomer, name: newCustomer.name.trim(), phone: newCustomer.phone.trim(), email: newCustomer.email || undefined }).id;

    const payload = { customerId: cid, hallId: form.hallId, planId: form.planId, date: form.date, slot: form.slot, eventType: form.eventType, guests: Number(form.guests), basePrice: Number(form.basePrice), status: form.status, notes: form.notes };
    if (existing) {
      const r = s.updateBooking(existing.id, payload);
      if (!r.ok) return setError(r.error);
      notify('تم تحديث الحجز');
      open({ kind: 'bookingDetails', bookingId: existing.id });
      return;
    }
    const payments = form.deposit > 0 ? [{ id: 'dep', date: todayISO(), amount: Number(form.deposit), method: form.method, note: 'مقدم حجز' }] : [];
    const r = s.addBooking({ ...payload, payments });
    if (!r.ok) return setError(r.error);
    notify(`تم إنشاء الحجز ${r.value.number}`);
    open({ kind: 'bookingDetails', bookingId: r.value.id });
  };

  return (
    <Modal open wide onClose={close} title={existing ? `تعديل الحجز ${existing.number}` : 'حجز جديد'}
      footer={<><button className="btn-secondary" onClick={close}>إلغاء</button><button className="btn-primary" onClick={submit} disabled={!!conflict}><CheckCircle2 size={16} />{existing ? 'حفظ التعديلات' : 'تأكيد الحجز'}</button></>}>
      <div className="grid gap-5 lg:grid-cols-2">
        <section className="space-y-3">
          <h4 className="text-sm font-bold text-slate-700">1. القاعة والموعد</h4>
          <div className="grid grid-cols-2 gap-3">
            <Field label="القاعة">
              <select className="input" value={form.hallId} onChange={(e) => set('hallId', e.target.value)}>
                {s.halls.map((h) => <option key={h.id} value={h.id}>{h.name} ({h.minGuests}–{h.maxGuests})</option>)}
              </select>
            </Field>
            <Field label="تاريخ المناسبة">
              <input type="date" className="input" value={form.date} min="2026-01-01" onChange={(e) => set('date', e.target.value)} />
            </Field>
          </div>
          {form.date && <p className="text-xs text-slate-500">{fmtDateLong(form.date)}</p>}
          <div>
            <span className="label">الفترة</span>
            <div className="grid grid-cols-2 gap-2">
              {(Object.keys(SLOTS) as Slot[]).map((sl) => {
                const taken = slotState(sl);
                return (
                  <button key={sl} type="button" onClick={() => set('slot', sl)}
                    className={cx('rounded-lg border p-3 text-start transition', form.slot === sl ? 'border-primary-500 ring-2 ring-primary-100' : 'border-slate-200 hover:border-slate-300', taken && 'bg-rose-50')}>
                    <div className="flex items-center justify-between text-sm font-bold">{SLOTS[sl].label}
                      <Badge cls={taken ? 'bg-rose-100 text-rose-700 ring-rose-200' : 'bg-emerald-50 text-emerald-700 ring-emerald-200'}>{taken ? 'محجوز' : 'متاح'}</Badge>
                    </div>
                    <div className="num text-xs text-slate-500">{SLOTS[sl].time}</div>
                    {taken && <div className="mt-1 text-xs text-rose-700">{taken.number} — {s.customers.find((c) => c.id === taken.customerId)?.name}</div>}
                  </button>
                );
              })}
            </div>
          </div>
          {conflict && (
            <div className="flex items-start gap-2 rounded-lg bg-rose-50 p-3 text-sm text-rose-700"><AlertTriangle size={18} className="shrink-0" />
              حماية من الحجز المزدوج: {hall.name} محجوزة في هذه الفترة. اختر فترة أو قاعة أخرى.</div>
          )}
          <div className="grid grid-cols-2 gap-3">
            <Field label="نوع المناسبة">
              <select className="input" value={form.eventType} onChange={(e) => set('eventType', e.target.value)}>{EVENT_TYPES.map((t) => <option key={t}>{t}</option>)}</select>
            </Field>
            <Field label="عدد الضيوف">
              <input type="number" className={cx('input num', overCapacity && 'border-rose-400', underCapacity && 'border-amber-400')} value={form.guests} min={1} onChange={(e) => set('guests', Number(e.target.value))} />
            </Field>
            <Field label="الباقة / الخطة" className="col-span-2">
              <select className="input" value={form.planId} onChange={(e) => { const p = s.plans.find((x) => x.id === e.target.value)!; setForm((f) => ({ ...f, planId: p.id, basePrice: p.price })); }}>
                {activePlans.map((p) => <option key={p.id} value={p.id}>{p.name} — {fmtMoney(p.price)}</option>)}
              </select>
            </Field>
            <Field label="سعر الحجز الأساسي (ج.م)">
              <input type="number" className="input num" value={form.basePrice} onChange={(e) => set('basePrice', Number(e.target.value))} />
            </Field>
            <Field label="الحالة">
              <select className="input" value={form.status} onChange={(e) => set('status', e.target.value as BookingStatus)}>
                {(Object.keys(BOOKING_STATUS) as BookingStatus[]).map((k) => <option key={k} value={k}>{BOOKING_STATUS[k].label}</option>)}
              </select>
            </Field>
          </div>
          {overCapacity && <p className="text-xs text-rose-600">سعة {hall.name} القصوى {hall.maxGuests} ضيف.</p>}
          {underCapacity && <p className="text-xs text-amber-600">تنبيه: عدد الضيوف أقل من الحد الأدنى لـ {hall.name} ({hall.minGuests} ضيف). يمكنك المتابعة أو اختيار قاعة أصغر.</p>}
        </section>

        <section className="space-y-3">
          <h4 className="text-sm font-bold text-slate-700">2. بيانات العميل</h4>
          {!existing && (
            <div className="inline-flex rounded-lg bg-slate-100 p-1 text-sm">
              {(['new', 'existing'] as const).map((m) => (
                <button key={m} type="button" onClick={() => setCustomerMode(m)} className={cx('rounded-md px-3 py-1 font-semibold', customerMode === m ? 'bg-white shadow text-primary-700' : 'text-slate-500')}>
                  {m === 'new' ? 'عميل جديد' : 'عميل مسجل'}
                </button>
              ))}
            </div>
          )}
          {customerMode === 'new' ? (
            <div className="grid grid-cols-2 gap-3">
              <Field label="اسم العميل" className="col-span-2"><input className="input" value={newCustomer.name} onChange={(e) => setNewCustomer({ ...newCustomer, name: e.target.value })} placeholder="مثال: محمد أحمد" /></Field>
              <Field label="رقم الهاتف"><input className="input num" dir="ltr" value={newCustomer.phone} onChange={(e) => setNewCustomer({ ...newCustomer, phone: e.target.value })} placeholder="010xxxxxxxx" /></Field>
              <Field label="المنطقة"><input className="input" value={newCustomer.area} onChange={(e) => setNewCustomer({ ...newCustomer, area: e.target.value })} /></Field>
              <Field label="البريد الإلكتروني (اختياري)" className="col-span-2"><input className="input" dir="ltr" value={newCustomer.email} onChange={(e) => setNewCustomer({ ...newCustomer, email: e.target.value })} /></Field>
            </div>
          ) : (
            <div className="space-y-2">
              {selectedCustomer && <div className="rounded-lg bg-primary-50 p-3 text-sm"><b>{selectedCustomer.name}</b> — <span className="num">{selectedCustomer.phone}</span></div>}
              {!existing && <>
                <input className="input" placeholder="ابحث بالاسم أو الهاتف" value={customerQuery} onChange={(e) => setCustomerQuery(e.target.value)} />
                <div className="max-h-48 divide-y overflow-y-auto rounded-lg border border-slate-200">
                  {matches.map((c) => (
                    <button key={c.id} type="button" onClick={() => setCustomerId(c.id)} className={cx('flex w-full justify-between px-3 py-2 text-sm hover:bg-slate-50', customerId === c.id && 'bg-primary-50')}>
                      <span>{c.name}</span><span className="num text-slate-500">{c.phone}</span>
                    </button>
                  ))}
                </div>
              </>}
            </div>
          )}
          {!existing && (
            <>
              <h4 className="pt-2 text-sm font-bold text-slate-700">3. المقدم (اختياري)</h4>
              <div className="grid grid-cols-2 gap-3">
                <Field label="مبلغ المقدم"><input type="number" className="input num" value={form.deposit} min={0} onChange={(e) => set('deposit', Number(e.target.value))} /></Field>
                <Field label="طريقة الدفع"><select className="input" value={form.method} onChange={(e) => set('method', e.target.value as PaymentMethod)}>{PAYMENT_METHODS.map((m) => <option key={m}>{m}</option>)}</select></Field>
              </div>
            </>
          )}
          <Field label="ملاحظات"><textarea className="input" rows={2} value={form.notes} onChange={(e) => set('notes', e.target.value)} /></Field>
        </section>
      </div>
      {error && <div className="mt-4 flex items-center gap-2 rounded-lg bg-rose-50 p-3 text-sm font-semibold text-rose-700"><AlertTriangle size={16} />{error}</div>}
    </Modal>
  );
}

export function BookingDetailsModal({ bookingId }: { bookingId: string }) {
  const s = useStore();
  const { close, open, print, notify } = useUI();
  const b = s.bookings.find((x) => x.id === bookingId);
  const [adj, setAdj] = useState({ type: 'extra' as 'extra' | 'discount', label: '', amount: 0 });
  if (!b) return null;
  const c = s.customers.find((x) => x.id === b.customerId);
  const hall = s.halls.find((h) => h.id === b.hallId);
  const plan = s.plans.find((p) => p.id === b.planId);
  const costs = s.expenses.filter((e) => e.bookingId === b.id);
  const cost = costs.reduce((a, e) => a + e.amount, 0);
  const addAdj = () => {
    if (!adj.label.trim() || adj.amount <= 0) return notify('أدخل البيان والمبلغ', 'err');
    s.addAdjustment(b.id, { ...adj, label: adj.label.trim(), date: todayISO() });
    setAdj({ type: 'extra', label: '', amount: 0 });
    notify(adj.type === 'extra' ? 'تمت إضافة البند' : 'تم تسجيل الخصم');
  };
  return (
    <Modal open wide onClose={close} title={<>الحجز {b.number} <Badge cls={BOOKING_STATUS[b.status].cls}>{BOOKING_STATUS[b.status].label}</Badge></>}
      footer={<>
        <button className="btn-secondary" onClick={() => open({ kind: 'booking', bookingId: b.id })}><Pencil size={15} />تعديل</button>
        <button className="btn-secondary" onClick={() => open({ kind: 'status', bookingId: b.id })}><RefreshCw size={15} />تحديث الحالة</button>
        <button className="btn-secondary" onClick={() => open({ kind: 'payment', bookingId: b.id })} disabled={b.status === 'cancelled'}><Wallet size={15} />تسجيل دفعة</button>
        <button className="btn-primary" onClick={() => print(b.id)}><Printer size={15} />طباعة العقد PDF</button>
      </>}>
      <div className="grid gap-4 md:grid-cols-3">
        <div className="rounded-lg bg-slate-50 p-3 text-sm md:col-span-2">
          <div className="grid grid-cols-2 gap-y-2">
            <span className="text-slate-500">العميل</span><b>{c?.name}</b>
            <span className="text-slate-500">الهاتف</span><span className="num">{c?.phone}</span>
            <span className="text-slate-500">القاعة</span><span>{hall?.name}</span>
            <span className="text-slate-500">التاريخ</span><span>{fmtDateLong(b.date)}</span>
            <span className="text-slate-500">الفترة</span><span>{SLOTS[b.slot].label} <span className="num text-xs text-slate-500">({SLOTS[b.slot].time})</span></span>
            <span className="text-slate-500">المناسبة</span><span>{b.eventType} — <span className="num">{b.guests}</span> ضيف</span>
            <span className="text-slate-500">الباقة</span><span>{plan?.name}</span>
          </div>
        </div>
        <div className="space-y-2 rounded-lg border border-slate-200 p-3 text-sm">
          <Row k="السعر الأساسي" v={fmtMoney(b.basePrice)} />
          <Row k="الإضافات" v={`+ ${fmtMoney(extrasOf(b))}`} cls="text-emerald-700" />
          <Row k="الخصومات" v={`− ${fmtMoney(discountsOf(b))}`} cls="text-rose-700" />
          <Row k="الإجمالي" v={fmtMoney(totalOf(b))} bold />
          <Row k="المدفوع" v={fmtMoney(paidOf(b))} cls="text-emerald-700" />
          <Row k="المتبقي" v={fmtMoney(remainingOf(b))} cls="text-rose-700" bold />
          <Row k="التكلفة المباشرة" v={fmtMoney(cost)} />
        </div>
      </div>

      <div className="mt-4 grid gap-4 md:grid-cols-2">
        <div>
          <h4 className="mb-2 text-sm font-bold">سجل الدفعات</h4>
          <table className="table rounded-lg border"><thead><tr><th>التاريخ</th><th>المبلغ</th><th>الطريقة</th><th>البيان</th></tr></thead>
            <tbody>{b.payments.length ? b.payments.map((p) => <tr key={p.id}><td>{fmtDate(p.date)}</td><td className="num">{fmtMoney(p.amount)}</td><td>{p.method}</td><td>{p.note}</td></tr>) : <tr><td colSpan={4} className="text-center text-slate-400">لا توجد دفعات</td></tr>}</tbody>
          </table>
        </div>
        <div>
          <h4 className="mb-2 text-sm font-bold">الإضافات والخصومات</h4>
          <table className="table rounded-lg border"><thead><tr><th>النوع</th><th>البيان</th><th>المبلغ</th><th></th></tr></thead>
            <tbody>{b.adjustments.map((a) => (
              <tr key={a.id}><td><Badge cls={a.type === 'extra' ? 'bg-emerald-50 text-emerald-700 ring-emerald-200' : 'bg-rose-50 text-rose-700 ring-rose-200'}>{a.type === 'extra' ? 'إضافة' : 'خصم'}</Badge></td><td>{a.label}</td><td className="num">{fmtMoney(a.amount)}</td>
                <td><button className="btn-ghost btn-sm" aria-label="حذف" onClick={() => s.removeAdjustment(b.id, a.id)}><Trash2 size={14} /></button></td></tr>))}
            </tbody>
          </table>
          {b.status !== 'cancelled' && (
            <div className="mt-2 flex flex-wrap gap-2">
              <select className="input w-24" value={adj.type} onChange={(e) => setAdj({ ...adj, type: e.target.value as 'extra' | 'discount' })}><option value="extra">إضافة</option><option value="discount">خصم</option></select>
              <input className="input min-w-0 flex-1" placeholder="البيان" value={adj.label} onChange={(e) => setAdj({ ...adj, label: e.target.value })} />
              <input type="number" className="input num w-28" placeholder="المبلغ" value={adj.amount || ''} onChange={(e) => setAdj({ ...adj, amount: Number(e.target.value) })} />
              <button className="btn-primary" onClick={addAdj}><Plus size={15} />إضافة</button>
            </div>
          )}
        </div>
      </div>
      {costs.length > 0 && (
        <div className="mt-4">
          <h4 className="mb-2 text-sm font-bold">تكاليف المناسبة</h4>
          <table className="table rounded-lg border"><thead><tr><th>البند</th><th>البيان</th><th>المورد</th><th>المبلغ</th></tr></thead>
            <tbody>{costs.map((e) => <tr key={e.id}><td>{e.category}</td><td className="whitespace-normal">{e.description}</td><td>{s.vendors.find((v) => v.id === e.vendorId)?.name ?? '—'}</td><td className="num">{fmtMoney(e.amount)}</td></tr>)}</tbody>
          </table>
        </div>
      )}
    </Modal>
  );
}

const Row = ({ k, v, cls, bold }: { k: string; v: string; cls?: string; bold?: boolean }) => (
  <div className={cx('flex justify-between gap-2', bold && 'border-t border-slate-100 pt-2 font-bold')}><span className="text-slate-500">{k}</span><span className={cx('num', cls)}>{v}</span></div>
);

export function PaymentModal({ bookingId }: { bookingId: string }) {
  const s = useStore();
  const { open, notify } = useUI();
  const b = s.bookings.find((x) => x.id === bookingId)!;
  const [p, setP] = useState({ amount: remainingOf(b), date: todayISO(), method: 'نقدي' as PaymentMethod, note: 'دفعة' });
  const back = () => open({ kind: 'bookingDetails', bookingId });
  const save = () => {
    if (p.amount <= 0) return notify('أدخل مبلغاً صحيحاً', 'err');
    if (p.amount > remainingOf(b)) return notify(`المبلغ أكبر من المتبقي (${fmtMoney(remainingOf(b))})`, 'err');
    s.addPayment(bookingId, p);
    notify('تم تسجيل الدفعة');
    back();
  };
  return (
    <Modal open onClose={back} title={`تسجيل دفعة — ${b.number}`} footer={<><button className="btn-secondary" onClick={back}>رجوع</button><button className="btn-primary" onClick={save}>حفظ الدفعة</button></>}>
      <p className="mb-3 text-sm text-slate-600">المتبقي على العميل: <b className="num text-rose-700">{fmtMoney(remainingOf(b))}</b></p>
      <div className="grid grid-cols-2 gap-3">
        <Field label="المبلغ"><input type="number" className="input num" value={p.amount} onChange={(e) => setP({ ...p, amount: Number(e.target.value) })} /></Field>
        <Field label="التاريخ"><input type="date" className="input" value={p.date} onChange={(e) => setP({ ...p, date: e.target.value })} /></Field>
        <Field label="طريقة الدفع"><select className="input" value={p.method} onChange={(e) => setP({ ...p, method: e.target.value as PaymentMethod })}>{PAYMENT_METHODS.map((m) => <option key={m}>{m}</option>)}</select></Field>
        <Field label="البيان"><input className="input" value={p.note} onChange={(e) => setP({ ...p, note: e.target.value })} /></Field>
      </div>
    </Modal>
  );
}

export function StatusModal({ bookingId }: { bookingId: string }) {
  const s = useStore();
  const { open, notify } = useUI();
  const b = s.bookings.find((x) => x.id === bookingId)!;
  const [status, setStatus] = useState<BookingStatus>(b.status);
  const [err, setErr] = useState('');
  const back = () => open({ kind: 'bookingDetails', bookingId });
  const save = () => {
    const r = s.setBookingStatus(bookingId, status);
    if (!r.ok) return setErr(r.error);
    notify(`تم تحديث الحالة إلى: ${BOOKING_STATUS[status].label}`);
    back();
  };
  return (
    <Modal open onClose={back} title={`تحديث حالة الحجز ${b.number}`} footer={<><button className="btn-secondary" onClick={back}>رجوع</button><button className="btn-primary" onClick={save}>حفظ</button></>}>
      <div className="grid grid-cols-2 gap-2">
        {(Object.keys(BOOKING_STATUS) as BookingStatus[]).map((k) => (
          <button key={k} onClick={() => { setStatus(k); setErr(''); }} className={cx('rounded-lg border p-3 text-sm font-bold', status === k ? 'border-primary-500 ring-2 ring-primary-100' : 'border-slate-200')}>
            <Badge cls={BOOKING_STATUS[k].cls}>{BOOKING_STATUS[k].label}</Badge>
          </button>
        ))}
      </div>
      {status === 'cancelled' && <p className="mt-3 text-xs text-slate-500">إلغاء الحجز يحرر الفترة في التقويم ويستبعد الحجز من الإيرادات.</p>}
      {err && <p className="mt-3 rounded-lg bg-rose-50 p-2 text-sm text-rose-700">{err}</p>}
    </Modal>
  );
}
