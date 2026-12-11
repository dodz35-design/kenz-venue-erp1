import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { useStore } from '../store/useStore';
import { useUI } from '../lib/ui-state';
import { SLOTS, VENUE } from '../lib/constants';
import { fmtDate, fmtDateLong, fmtMoney, todayISO } from '../lib/utils';
import { discountsOf, extrasOf, paidOf, remainingOf, totalOf } from '../lib/finance';

export function ContractPrint() {
  const { printBookingId, clearPrint } = useUI();
  const s = useStore();
  const b = s.bookings.find((x) => x.id === printBookingId);

  useEffect(() => {
    if (!b) return;
    const prevTitle = document.title;
    document.title = `عقد-حجز-${b.number}`;
    const after = () => { document.title = prevTitle; clearPrint(); };
    window.addEventListener('afterprint', after, { once: true });
    const t = setTimeout(() => window.print(), 150);
    return () => { clearTimeout(t); window.removeEventListener('afterprint', after); document.title = prevTitle; };
  }, [b, clearPrint]);

  if (!b) return null;
  const c = s.customers.find((x) => x.id === b.customerId);
  const hall = s.halls.find((h) => h.id === b.hallId);
  const plan = s.plans.find((p) => p.id === b.planId);
  const cell = 'border border-slate-300 px-3 py-1.5';

  return createPortal(
    <div dir="rtl" className="text-[12px] leading-relaxed text-slate-900">
      <div className="flex items-start justify-between border-b-2 border-primary-700 pb-3">
        <div>
          <div className="text-2xl font-bold text-primary-800">{VENUE.name}</div>
          <div className="text-xs text-slate-500">{VENUE.nameEn}</div>
          <div className="mt-1 text-xs">{VENUE.address}</div>
        </div>
        <div className="text-left text-xs">
          <div>هاتف: {VENUE.phones.join(' — ')}</div>
          <div>{VENUE.email}</div>
          <div className="mt-1 font-bold">رقم العقد: {b.number}</div>
          <div>تاريخ الإصدار: {fmtDate(todayISO())}</div>
        </div>
      </div>
      <h1 className="my-4 text-center text-xl font-bold">عقد حجز قاعة مناسبات وإيصال استلام</h1>
      <table className="mb-4 w-full border-collapse">
        <tbody>
          <tr><td className={cell + ' w-1/4 bg-slate-50 font-bold'}>الطرف الأول</td><td className={cell} colSpan={3}>{VENUE.name} — يمثلها مدير الحجوزات</td></tr>
          <tr><td className={cell + ' bg-slate-50 font-bold'}>الطرف الثاني (العميل)</td><td className={cell}>{c?.name}</td><td className={cell + ' bg-slate-50 font-bold'}>الهاتف</td><td className={cell}>{c?.phone}</td></tr>
          <tr><td className={cell + ' bg-slate-50 font-bold'}>القاعة</td><td className={cell}>{hall?.name}</td><td className={cell + ' bg-slate-50 font-bold'}>نوع المناسبة</td><td className={cell}>{b.eventType}</td></tr>
          <tr><td className={cell + ' bg-slate-50 font-bold'}>تاريخ المناسبة</td><td className={cell}>{fmtDateLong(b.date)}</td><td className={cell + ' bg-slate-50 font-bold'}>الفترة</td><td className={cell}>{SLOTS[b.slot].label} ({SLOTS[b.slot].time})</td></tr>
          <tr><td className={cell + ' bg-slate-50 font-bold'}>الباقة</td><td className={cell}>{plan?.name} — {plan?.hours} ساعات</td><td className={cell + ' bg-slate-50 font-bold'}>عدد الضيوف</td><td className={cell}>{b.guests}</td></tr>
        </tbody>
      </table>
      <h2 className="mb-1 font-bold">البيان المالي</h2>
      <table className="mb-4 w-full border-collapse">
        <thead><tr className="bg-slate-100"><th className={cell + ' text-start'}>البند</th><th className={cell + ' text-start'}>المبلغ</th></tr></thead>
        <tbody>
          <tr><td className={cell}>سعر الحجز الأساسي</td><td className={cell}>{fmtMoney(b.basePrice)}</td></tr>
          {b.adjustments.map((a) => <tr key={a.id}><td className={cell}>{a.type === 'extra' ? 'إضافة: ' : 'خصم: '}{a.label}</td><td className={cell}>{a.type === 'extra' ? '+' : '−'} {fmtMoney(a.amount)}</td></tr>)}
          <tr><td className={cell + ' font-bold'}>إجمالي الإضافات / الخصومات</td><td className={cell}>+ {fmtMoney(extrasOf(b))} / − {fmtMoney(discountsOf(b))}</td></tr>
          <tr className="bg-slate-50"><td className={cell + ' font-bold'}>إجمالي قيمة العقد</td><td className={cell + ' font-bold'}>{fmtMoney(totalOf(b))}</td></tr>
          <tr><td className={cell + ' font-bold'}>إجمالي المدفوع</td><td className={cell}>{fmtMoney(paidOf(b))}</td></tr>
          <tr><td className={cell + ' font-bold'}>المتبقي المستحق</td><td className={cell + ' font-bold'}>{fmtMoney(remainingOf(b))}</td></tr>
        </tbody>
      </table>
      {b.payments.length > 0 && (
        <>
          <h2 className="mb-1 font-bold">إيصالات الاستلام</h2>
          <table className="mb-4 w-full border-collapse">
            <thead><tr className="bg-slate-100"><th className={cell + ' text-start'}>التاريخ</th><th className={cell + ' text-start'}>المبلغ</th><th className={cell + ' text-start'}>طريقة الدفع</th><th className={cell + ' text-start'}>البيان</th></tr></thead>
            <tbody>{b.payments.map((p) => <tr key={p.id}><td className={cell}>{fmtDate(p.date)}</td><td className={cell}>{fmtMoney(p.amount)}</td><td className={cell}>{p.method}</td><td className={cell}>{p.note}</td></tr>)}</tbody>
          </table>
        </>
      )}
      <h2 className="mb-1 font-bold">الشروط والأحكام</h2>
      <ol className="mb-6 list-decimal space-y-0.5 ps-5">
        <li>يُعد الحجز مؤكداً بعد سداد مقدم الحجز وتوقيع هذا العقد.</li>
        <li>يُسدَّد المبلغ المتبقي بالكامل قبل موعد المناسبة بثلاثة أيام على الأقل.</li>
        <li>يلتزم العميل بالمدة المحددة للباقة، وتُحتسب الساعات الإضافية وفق لائحة الأسعار.</li>
        <li>في حالة الإلغاء قبل الموعد بأقل من 30 يوماً لا يُسترد مقدم الحجز، ويمكن إعادة الجدولة مرة واحدة حسب التوافر.</li>
        <li>العميل مسؤول عن أي تلفيات تحدث لمحتويات القاعة أثناء المناسبة.</li>
      </ol>
      <div className="mt-10 grid grid-cols-2 gap-10 text-center">
        <div><div className="border-t border-slate-400 pt-1">توقيع الطرف الأول وختم القاعة</div></div>
        <div><div className="border-t border-slate-400 pt-1">توقيع الطرف الثاني (العميل)</div></div>
      </div>
    </div>,
    document.getElementById('print-area')!,
  );
}
