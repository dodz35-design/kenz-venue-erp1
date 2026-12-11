import { useState } from 'react';
import { useStore } from '../store/useStore';
import { useUI } from '../lib/ui-state';
import { Field, Modal } from './ui';
import { EXPENSE_CATEGORIES, EXPENSE_STATUS, PAYMENT_METHODS } from '../lib/constants';
import { todayISO } from '../lib/utils';
import type { ExpenseStatus, PaymentMethod } from '../lib/types';

export function ExpenseModal({ expenseId, bookingId }: { expenseId?: string; bookingId?: string }) {
  const s = useStore();
  const { close, notify } = useUI();
  const existing = expenseId ? s.expenses.find((e) => e.id === expenseId) : undefined;
  const linked = bookingId ? s.bookings.find((b) => b.id === bookingId) : undefined;
  const [f, setF] = useState({
    date: existing?.date ?? todayISO(),
    hallId: existing?.hallId ?? linked?.hallId ?? '',
    category: existing?.category ?? (linked ? 'تموين وضيافة' : 'مستلزمات تشغيل'),
    description: existing?.description ?? (linked ? `— ${linked.number}` : ''),
    vendorId: existing?.vendorId ?? '',
    bookingId: existing?.bookingId ?? bookingId ?? '',
    amount: existing?.amount ?? 0,
    paidAmount: existing?.paidAmount ?? 0,
    status: (existing?.status ?? 'pending') as ExpenseStatus,
    method: (existing?.method ?? 'نقدي') as PaymentMethod,
  });
  const [err, setErr] = useState('');
  const upcoming = s.bookings.filter((b) => b.status !== 'cancelled').sort((a, b) => (a.date < b.date ? 1 : -1)).slice(0, 150);

  const setStatus = (status: ExpenseStatus) =>
    setF((x) => ({ ...x, status, paidAmount: status === 'paid' ? x.amount : status === 'pending' ? 0 : x.paidAmount || Math.round(x.amount / 2) }));

  const save = () => {
    if (!f.description.trim()) return setErr('أدخل بيان المصروف');
    if (f.amount <= 0) return setErr('أدخل مبلغاً صحيحاً');
    if (f.paidAmount > f.amount) return setErr('المدفوع أكبر من قيمة المصروف');
    const status: ExpenseStatus = f.paidAmount >= f.amount ? 'paid' : f.paidAmount > 0 ? 'partial' : 'pending';
    const payload = { ...f, status, description: f.description.trim(), hallId: f.hallId || null, vendorId: f.vendorId || null, bookingId: f.bookingId || null };
    if (existing) s.updateExpense(existing.id, payload);
    else s.addExpense(payload);
    notify(existing ? 'تم تحديث المصروف' : 'تم تسجيل المصروف');
    close();
  };

  return (
    <Modal open onClose={close} title={existing ? 'تعديل مصروف' : 'تسجيل مصروف / مشتريات'} footer={<><button className="btn-secondary" onClick={close}>إلغاء</button><button className="btn-primary" onClick={save}>حفظ</button></>}>
      <div className="grid grid-cols-2 gap-3">
        <Field label="التاريخ"><input type="date" className="input" value={f.date} onChange={(e) => setF({ ...f, date: e.target.value })} /></Field>
        <Field label="البند"><select className="input" value={f.category} onChange={(e) => setF({ ...f, category: e.target.value })}>{EXPENSE_CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select></Field>
        <Field label="البيان" className="col-span-2"><input className="input" value={f.description} onChange={(e) => setF({ ...f, description: e.target.value })} /></Field>
        <Field label="القاعة"><select className="input" value={f.hallId} onChange={(e) => setF({ ...f, hallId: e.target.value })}><option value="">عام (كل القاعات)</option>{s.halls.map((h) => <option key={h.id} value={h.id}>{h.name}</option>)}</select></Field>
        <Field label="المورد"><select className="input" value={f.vendorId} onChange={(e) => setF({ ...f, vendorId: e.target.value })}><option value="">— بدون —</option>{s.vendors.map((v) => <option key={v.id} value={v.id}>{v.name}</option>)}</select></Field>
        <Field label="مرتبط بحجز (لتكلفة الفرح)" className="col-span-2">
          <select className="input" value={f.bookingId} onChange={(e) => setF({ ...f, bookingId: e.target.value })}>
            <option value="">— غير مرتبط —</option>
            {upcoming.map((b) => <option key={b.id} value={b.id}>{b.number} — {s.customers.find((c) => c.id === b.customerId)?.name} — {b.date}</option>)}
          </select>
        </Field>
        <Field label="القيمة (ج.م)"><input type="number" className="input num" value={f.amount} onChange={(e) => setF({ ...f, amount: Number(e.target.value), paidAmount: f.status === 'paid' ? Number(e.target.value) : f.paidAmount })} /></Field>
        <Field label="طريقة الدفع"><select className="input" value={f.method} onChange={(e) => setF({ ...f, method: e.target.value as PaymentMethod })}>{PAYMENT_METHODS.map((m) => <option key={m}>{m}</option>)}</select></Field>
        <Field label="الحالة"><select className="input" value={f.status} onChange={(e) => setStatus(e.target.value as ExpenseStatus)}>{(Object.keys(EXPENSE_STATUS) as ExpenseStatus[]).map((k) => <option key={k} value={k}>{EXPENSE_STATUS[k].label}</option>)}</select></Field>
        <Field label="المدفوع (ج.م)"><input type="number" className="input num" value={f.paidAmount} onChange={(e) => setF({ ...f, paidAmount: Number(e.target.value) })} /></Field>
      </div>
      {err && <p className="mt-3 rounded-lg bg-rose-50 p-2 text-sm text-rose-700">{err}</p>}
    </Modal>
  );
}
