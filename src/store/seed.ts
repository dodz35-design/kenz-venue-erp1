import type { Booking, Customer, Expense, Hall, InventoryItem, Plan, Slot, StockMove, Vendor, PaymentMethod } from '../lib/types';
import { addDays, mulberry32, pad, todayISO, toISO } from '../lib/utils';

export const HALLS: Hall[] = [
  { id: 'h1', name: 'قاعة الفخامة الحديثة', style: 'ثريات كريستالية ورخام إيطالي', minGuests: 200, maxGuests: 500 },
  { id: 'h2', name: 'قاعة الملكي الكلاسيكي', style: 'نقوش ذهبية وأعمدة رومانية', minGuests: 100, maxGuests: 300 },
  { id: 'h3', name: 'قاعة الأناقة الهادئة', style: 'تصميم أبيض وزهور طبيعية', minGuests: 50, maxGuests: 200 },
];

export const PLANS: Plan[] = [
  {
    id: 'p1', name: 'الباقة الأساسية', kind: 'package', minGuests: 50, maxGuests: 200, hours: 6, price: 45000, active: true,
    features: ['قاعة مجهّزة كاملاً', 'نظام إضاءة أساسي', 'نظام صوت', 'مواقف سيارات', 'فريق نظافة'],
  },
  {
    id: 'p2', name: 'الباقة القياسية', kind: 'package', minGuests: 200, maxGuests: 500, hours: 8, price: 85000, active: true,
    features: ['قاعة مجهّزة فاخرة', 'إضاءة LED متطورة', 'نظام صوت Surround', 'كوشة أفراح كاملة', 'ديكور زهور أساسي', 'منسق مناسبة', 'مواقف + استقبال VIP'],
  },
  {
    id: 'p3', name: 'الباقة الفاخرة', kind: 'package', minGuests: 500, maxGuests: 800, hours: 10, price: 160000, active: true,
    features: ['قاعة ملكية فاخرة', 'إضاءة LED مبرمجة كاملاً', 'نظام صوت Dolby احترافي', 'كوشة ملكية مُخصصة', 'ديكور زهور كامل ومخصص', 'خدمة طعام شاملة', 'منسق متخصص طوال الفعالية', 'استقبال VIP + ممشى أحمر', 'تصوير فوتوغرافي أساسي'],
  },
  { id: 'p4', name: 'باقة الخطوبة وكتب الكتاب', kind: 'rate', minGuests: 50, maxGuests: 250, hours: 5, price: 32000, active: true, features: ['كوشة خطوبة', 'إضاءة أساسية', 'دي جي'] },
  { id: 'p5', name: 'حفلات التخرج وأعياد الميلاد', kind: 'rate', minGuests: 50, maxGuests: 300, hours: 5, price: 28000, active: true, features: ['تجهيز مسرح', 'شاشة عرض', 'نظام صوت'] },
  { id: 'p6', name: 'المؤتمرات والفعاليات الشركاتية', kind: 'rate', minGuests: 50, maxGuests: 500, hours: 8, price: 40000, active: true, features: ['بروجكتور وشاشات', 'ميكروفونات لاسلكية', 'استراحة قهوة'] },
  { id: 'p7', name: 'عرض أيام الأسبوع (الأحد — الأربعاء)', kind: 'rate', minGuests: 50, maxGuests: 300, hours: 6, price: 36000, active: false, features: ['خصم على الحجز في غير المواسم', 'إضاءة أساسية'] },
];

export const VENDORS: Vendor[] = [
  { id: 'v1', name: 'الريحانة للضيافة والتموين', category: 'catering', contact: 'أ. حسن الريحاني', phone: '01005561234', area: 'الهرم', rating: 5, email: 'orders@alrayhana.example' },
  { id: 'v2', name: 'مطبخ النخبة للحفلات', category: 'catering', contact: 'شيف مجدي عوض', phone: '01223348871', area: 'فيصل', rating: 4 },
  { id: 'v3', name: 'حلواني الأمراء', category: 'catering', contact: 'أ. سامح فوزي', phone: '01118876540', area: 'الدقي', rating: 4 },
  { id: 'v4', name: 'ضوء المسرح لأنظمة الإضاءة', category: 'lighting', contact: 'م. وائل شكري', phone: '01099012345', area: '6 أكتوبر', rating: 5 },
  { id: 'v5', name: 'نور ستار للإضاءة الذكية', category: 'lighting', contact: 'م. أيمن فريد', phone: '01556677889', area: 'المهندسين', rating: 4 },
  { id: 'v6', name: 'بيت الورد للتنسيق', category: 'decor', contact: 'أ. نهى رمضان', phone: '01277788990', area: 'الشيخ زايد', rating: 5 },
  { id: 'v7', name: 'أرابيسك للديكور والكوش', category: 'decor', contact: 'أ. كمال الشريف', phone: '01033445566', area: 'المريوطية', rating: 4 },
  { id: 'v8', name: 'ساوند ماستر دي جي', category: 'sound', contact: 'دي جي تامر', phone: '01144556677', area: 'المنيل', rating: 5 },
  { id: 'v9', name: 'فرقة النجوم للزفة', category: 'sound', contact: 'أ. عادل النجم', phone: '01011223344', area: 'العمرانية', rating: 4 },
  { id: 'v10', name: 'عدسة الذكريات للتصوير', category: 'photo', contact: 'أ. ياسر عبد العزيز', phone: '01288990011', area: 'الهرم', rating: 5 },
  { id: 'v11', name: 'المهندس للتكييف والصيانة', category: 'maintenance', contact: 'م. رأفت سليم', phone: '01066778899', area: 'حدائق الأهرام', rating: 4 },
];

const FIRST = ['محمد', 'أحمد', 'محمود', 'مصطفى', 'كريم', 'يوسف', 'عمر', 'طارق', 'هاني', 'شريف', 'إسلام', 'مينا', 'بيتر', 'أمير', 'حسام', 'وليد', 'رامي', 'خالد', 'إبراهيم', 'سامح', 'سارة', 'منى', 'دينا', 'ريهام', 'نورهان', 'آية', 'هبة', 'ياسمين', 'مريم', 'إيمان'];
const LAST = ['عبد الرحمن', 'السيد', 'مصطفى', 'حسن', 'إبراهيم', 'سامي', 'فؤاد', 'عادل', 'نبيل', 'جمال', 'فايز', 'نصيف', 'صلاح', 'علي', 'منصور', 'عزت', 'الشافعي', 'عبد الله', 'فاروق', 'سعيد', 'مجدي', 'الجندي', 'رشوان', 'البحيري', 'زكي', 'عثمان'];
const AREAS = ['الهرم', 'فيصل', 'المريوطية', 'الدقي', 'المهندسين', '6 أكتوبر', 'الشيخ زايد', 'حدائق الأهرام', 'العمرانية', 'المنيل', 'الجيزة', 'المعادي'];
const SOURCES = ['فيسبوك', 'توصية عميل', 'زيارة مباشرة', 'واتساب', 'إنستجرام', 'جوجل'];
const CORPORATE = ['شركة النيل للاستثمار العقاري', 'مدرسة المستقبل الدولية', 'شركة الأهرام للأدوية', 'نقابة المهندسين — فرع الجيزة', 'شركة دلتا للتكنولوجيا', 'أكاديمية الفنون التطبيقية'];
const PREFIX = ['010', '011', '012', '015'];

const EXTRAS = [
  { label: 'بوفيه عشاء إضافي', perGuest: 180 },
  { label: 'تصوير فيديو سينمائي', fixed: 12000 },
  { label: 'فرقة زفة', fixed: 7500 },
  { label: 'ساعة إضافية', fixed: 6000 },
  { label: 'ألعاب نارية باردة', fixed: 4500 },
  { label: 'شاشات عرض LED', fixed: 5000 },
  { label: 'ترابيزة حلويات وكب كيك', fixed: 8500 },
];
const DISCOUNTS = ['خصم حجز مبكر', 'خصم عميل متكرر', 'خصم عرض الصيف', 'خصم أيام الأسبوع'];

export interface SeedData {
  halls: Hall[];
  plans: Plan[];
  customers: Customer[];
  bookings: Booking[];
  expenses: Expense[];
  vendors: Vendor[];
  inventory: InventoryItem[];
  stockMoves: StockMove[];
}

export function buildSeed(): SeedData {
  const rnd = mulberry32(20260814);
  const pick = <T,>(arr: T[]) => arr[Math.floor(rnd() * arr.length)];
  const between = (a: number, b: number) => Math.round(a + rnd() * (b - a));
  const round = (n: number, step = 500) => Math.round(n / step) * step;
  const today = todayISO();
  const methods: PaymentMethod[] = ['نقدي', 'تحويل بنكي', 'فودافون كاش', 'إنستاباي', 'شيك'];
  let seq = 0;
  const id = (p: string) => `${p}${(++seq).toString(36)}`;

  const customers: Customer[] = [];
  const phone = () => `${pick(PREFIX)}${String(between(10000000, 99999999))}`;
  const newCustomer = (createdAt: string, corporate = false): Customer => {
    const name = corporate ? pick(CORPORATE) : `${pick(FIRST)} ${pick(LAST)}`;
    const existing = customers.find((c) => c.name === name);
    if (existing) return existing;
    const c: Customer = {
      id: id('c'),
      name,
      phone: phone(),
      email: rnd() < 0.5 ? `client${customers.length + 101}@mail.example` : undefined,
      area: pick(AREAS),
      source: pick(SOURCES),
      createdAt,
    };
    customers.push(c);
    return c;
  };

  const bookings: Booking[] = [];
  const expenses: Expense[] = [];
  const monthFactor = [0.9, 0.8, 0.35, 0.9, 1.0, 1.3, 1.5, 1.9, 1.4, 1.1, 1.0, 1.2];
  const dayFactor = [0.6, 0.5, 0.5, 0.7, 3.2, 2.6, 1.3];
  const weightedType = (slot: Slot) => {
    const r = rnd();
    if (slot === 'night') {
      if (r < 0.58) return 'زفاف';
      if (r < 0.73) return 'خطوبة';
      if (r < 0.83) return 'كتب كتاب';
      if (r < 0.89) return 'حفل تكريم';
      if (r < 0.95) return 'عيد ميلاد';
      return 'حفل تخرج';
    }
    if (r < 0.3) return 'مؤتمر';
    if (r < 0.55) return 'حفل تخرج';
    if (r < 0.75) return 'عيد ميلاد';
    if (r < 0.9) return 'خطوبة';
    return 'حفل تكريم';
  };

  const planFor = (hallId: string, type: string): Plan => {
    if (type === 'مؤتمر') return PLANS[5];
    if (type === 'حفل تخرج' || type === 'عيد ميلاد') return PLANS[4];
    if ((type === 'خطوبة' || type === 'كتب كتاب') && rnd() < 0.6) return PLANS[3];
    if (hallId === 'h1') return rnd() < 0.35 ? PLANS[2] : PLANS[1];
    if (hallId === 'h2') return rnd() < 0.55 ? PLANS[1] : PLANS[0];
    return PLANS[0];
  };

  const start = new Date(2026, 0, 1);
  const end = new Date(2026, 11, 31);
  let num = 0;
  for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
    const date = toISO(d);
    const m = d.getMonth();
    for (const hall of HALLS) {
      for (const slot of ['night', 'day'] as Slot[]) {
        const base = slot === 'night' ? 0.15 : 0.045;
        const p = Math.min(0.92, base * monthFactor[m] * dayFactor[d.getDay()]);
        if (rnd() > p) continue;
        const type = weightedType(slot);
        const plan = planFor(hall.id, type);
        const lo = Math.max(hall.minGuests, plan.minGuests);
        const hi = Math.min(hall.maxGuests, plan.maxGuests);
        const guests = round(between(lo, Math.max(lo, hi)), 10);
        const leadDays = between(25, 150);
        const createdAt = addDays(date, -leadDays);
        const corporate = type === 'مؤتمر' || (type === 'حفل تكريم' && rnd() < 0.5);
        const repeat = customers.length > 10 && rnd() < 0.12;
        const customer = repeat ? pick(customers) : newCustomer(createdAt, corporate);
        const basePrice = round(plan.price * (slot === 'day' ? 0.85 : 1) * (hall.id === 'h3' ? 0.9 : 1));
        const past = date < today;
        let status: Booking['status'] = past ? 'completed' : rnd() < 0.7 ? 'confirmed' : 'tentative';
        if (rnd() < 0.04) status = 'cancelled';
        if (status === 'tentative' && date < addDays(today, 10)) status = 'confirmed';

        const adjustments: Booking['adjustments'] = [];
        if (rnd() < 0.45) {
          const n = between(1, 2);
          for (let i = 0; i < n; i++) {
            const e = pick(EXTRAS);
            const amount = 'perGuest' in e && e.perGuest ? round(e.perGuest * guests) : (e.fixed as number);
            if (!adjustments.some((a) => a.label === e.label))
              adjustments.push({ id: id('a'), type: 'extra', label: e.label, amount, date: createdAt });
          }
        }
        if (rnd() < 0.25) {
          const label = repeat ? 'خصم عميل متكرر' : pick(DISCOUNTS);
          adjustments.push({ id: id('a'), type: 'discount', label, amount: round(basePrice * pick([0.05, 0.08, 0.1])), date: createdAt });
        }
        const total = basePrice + adjustments.reduce((s, a) => s + (a.type === 'extra' ? a.amount : -a.amount), 0);

        const payments: Booking['payments'] = [];
        if (status !== 'cancelled') {
          const depositRatio = status === 'tentative' ? pick([0, 0.1, 0.15]) : pick([0.3, 0.4, 0.5]);
          const deposit = round(total * depositRatio);
          const depDate = addDays(createdAt, between(0, 5));
          if (deposit > 0 && depDate <= today) payments.push({ id: id('pay'), date: depDate, amount: deposit, method: pick(methods), note: 'مقدم حجز' });
          const midDate = addDays(date, -between(20, 35));
          const mid = round(total * 0.3);
          if (status !== 'tentative' && midDate <= today && midDate > depDate && rnd() < 0.8) payments.push({ id: id('pay'), date: midDate, amount: mid, method: pick(methods), note: 'دفعة ثانية' });
          const finalDate = addDays(date, -between(1, 4));
          if (past && finalDate <= today) {
            const paid = payments.reduce((s, x) => s + x.amount, 0);
            const left = total - paid;
            const remainderUnpaid = rnd() < 0.08 && date > addDays(today, -60);
            if (left > 0 && !remainderUnpaid) payments.push({ id: id('pay'), date: finalDate, amount: left, method: pick(methods), note: 'سداد نهائي' });
          }
        }

        num++;
        const booking: Booking = {
          id: id('b'),
          number: `KNZ-26-${pad(Math.floor(num / 100))}${pad(num % 100)}`,
          customerId: customer.id,
          hallId: hall.id,
          planId: plan.id,
          date,
          slot,
          eventType: type,
          guests,
          basePrice,
          adjustments,
          payments,
          status,
          createdAt,
        };
        bookings.push(booking);

        if (status === 'cancelled') continue;
        const costDate = addDays(date, -between(0, 3));
        const settled = costDate < addDays(today, -45);
        const addCost = (category: string, vendorId: string | null, description: string, amount: number) => {
          if (costDate > addDays(today, 7)) return;
          const future = costDate > today;
          const statusRoll = settled ? 'paid' : future ? (rnd() < 0.6 ? 'pending' : 'partial') : rnd() < 0.55 ? 'paid' : rnd() < 0.5 ? 'partial' : 'pending';
          const amt = round(amount, 100);
          const paidAmount = statusRoll === 'paid' ? amt : statusRoll === 'partial' ? round(amt * 0.5, 100) : 0;
          expenses.push({
            id: id('e'), date: costDate, hallId: hall.id, category, description, vendorId, bookingId: booking.id,
            amount: amt, paidAmount, status: statusRoll as Expense['status'], method: pick(methods),
          });
        };
        if (plan.id === 'p3' || adjustments.some((a) => a.label === 'بوفيه عشاء إضافي'))
          addCost('تموين وضيافة', pick(['v1', 'v2']), `بوفيه ${guests} فرد — ${booking.number}`, guests * between(130, 160));
        if (plan.id !== 'p6') addCost('ديكور وورود', pick(['v6', 'v7']), `تنسيق ورد وكوشة — ${booking.number}`, basePrice * (plan.id === 'p3' ? 0.12 : 0.08));
        if (plan.id === 'p2' || plan.id === 'p3') addCost('إضاءة', pick(['v4', 'v5']), `إضاءة وكشافات متحركة — ${booking.number}`, between(3500, 8000));
        if (type === 'زفاف' || type === 'خطوبة') addCost('صوت ودي جي', pick(['v8', 'v9']), `دي جي وزفة — ${booking.number}`, between(3000, 7000));
        if (plan.id === 'p3' || adjustments.some((a) => a.label === 'تصوير فيديو سينمائي')) addCost('تصوير', 'v10', `تصوير فوتوغرافي وفيديو — ${booking.number}`, between(6000, 10000));
        addCost('عمالة مناسبات', null, `عمالة خدمة ونظافة — ${booking.number}`, Math.max(2500, guests * between(10, 16)));
      }
    }
  }

  const monthly = [
    { cat: 'رواتب', desc: 'رواتب الموظفين الثابتة', base: 185000, var: 10000, hall: null },
    { cat: 'كهرباء ومياه', desc: 'فاتورة الكهرباء والمياه', base: 26000, var: 12000, hall: null },
    { cat: 'تسويق وإعلان', desc: 'إعلانات فيسبوك وإنستجرام', base: 9000, var: 7000, hall: null },
    { cat: 'مستلزمات تشغيل', desc: 'مستلزمات نظافة وتشغيل', base: 7000, var: 5000, hall: null },
  ];
  for (let m = 0; m < 12; m++) {
    const monthStart = `2026-${pad(m + 1)}-01`;
    if (monthStart > addDays(today, 20)) break;
    for (const item of monthly) {
      const date = `2026-${pad(m + 1)}-${item.cat === 'رواتب' ? '28' : pad(between(5, 20))}`;
      if (date > addDays(today, 20)) continue;
      const summer = m >= 5 && m <= 8 && item.cat === 'كهرباء ومياه' ? 1.5 : 1;
      const amount = round((item.base + rnd() * item.var) * summer, 100);
      const settled = date < addDays(today, -20);
      const status: Expense['status'] = settled ? 'paid' : date > today ? 'pending' : rnd() < 0.5 ? 'paid' : 'partial';
      expenses.push({
        id: id('e'), date, hallId: item.hall, category: item.cat, description: `${item.desc} — ${m + 1}/2026`, vendorId: null, bookingId: null,
        amount, paidAmount: status === 'paid' ? amount : status === 'partial' ? round(amount / 2, 100) : 0, status, method: item.cat === 'رواتب' ? 'تحويل بنكي' : pick(methods),
      });
    }
    if (m % 3 === 0) {
      const date = `2026-${pad(m + 1)}-10`;
      if (date <= today)
        expenses.push({ id: id('e'), date, hallId: null, category: 'إيجار وتراخيص', description: `رسوم التراخيص والتأمين — الربع ${m / 3 + 1}`, vendorId: null, bookingId: null, amount: 48000, paidAmount: 48000, status: 'paid', method: 'تحويل بنكي' });
    }
    if (rnd() < 0.8) {
      const hall = pick(HALLS);
      const date = `2026-${pad(m + 1)}-${pad(between(2, 26))}`;
      if (date <= addDays(today, 10)) {
        const amount = round(between(4000, 22000), 100);
        const status: Expense['status'] = date < addDays(today, -30) ? 'paid' : 'pending';
        expenses.push({ id: id('e'), date, hallId: hall.id, category: 'صيانة', description: pick(['صيانة التكييف المركزي', 'صيانة الثريات والإضاءة', 'إصلاح أرضيات الرخام', 'صيانة المولد الكهربائي', 'دهانات وتجديد']) + ` — ${hall.name}`, vendorId: 'v11', bookingId: null, amount, paidAmount: status === 'paid' ? amount : 0, status, method: pick(methods) });
      }
    }
  }
  expenses.sort((a, b) => (a.date < b.date ? 1 : -1));

  const inventory: InventoryItem[] = [
    { id: 'i1', name: 'كراسي تيفاني ذهبي', category: 'أثاث', unit: 'كرسي', qty: 820, minQty: 700, location: 'المخزن الرئيسي', unitCost: 650 },
    { id: 'i2', name: 'كراسي نابليون شفافة', category: 'أثاث', unit: 'كرسي', qty: 260, minQty: 300, location: 'قاعة الأناقة الهادئة', unitCost: 900 },
    { id: 'i3', name: 'طاولات دائرية (10 أفراد)', category: 'أثاث', unit: 'طاولة', qty: 92, minQty: 80, location: 'المخزن الرئيسي', unitCost: 2400 },
    { id: 'i4', name: 'طاولات بوفيه مستطيلة', category: 'أثاث', unit: 'طاولة', qty: 34, minQty: 20, location: 'المخزن الرئيسي', unitCost: 1800 },
    { id: 'i5', name: 'مفارش ساتان أبيض', category: 'مفروشات', unit: 'مفرش', qty: 140, minQty: 160, location: 'المخزن الرئيسي', unitCost: 220 },
    { id: 'i6', name: 'مفارش مخمل بورجوندي', category: 'مفروشات', unit: 'مفرش', qty: 64, minQty: 40, location: 'قاعة الملكي الكلاسيكي', unitCost: 380 },
    { id: 'i7', name: 'أطقم أطباق صيني', category: 'أدوات ضيافة', unit: 'طقم', qty: 940, minQty: 800, location: 'المطبخ', unitCost: 140 },
    { id: 'i8', name: 'كاسات كريستال', category: 'أدوات ضيافة', unit: 'كاس', qty: 1180, minQty: 1300, location: 'المطبخ', unitCost: 45 },
    { id: 'i9', name: 'شمعدانات ذهبية', category: 'ديكور', unit: 'قطعة', qty: 126, minQty: 100, location: 'المخزن الرئيسي', unitCost: 350 },
    { id: 'i10', name: 'باقات ورد صناعي', category: 'ديكور', unit: 'باقة', qty: 410, minQty: 250, location: 'المخزن الرئيسي', unitCost: 120 },
    { id: 'i11', name: 'سماعات JBL احترافية', category: 'صوتيات', unit: 'سماعة', qty: 12, minQty: 8, location: 'قاعة الفخامة الحديثة', unitCost: 18500 },
    { id: 'i12', name: 'ميكروفونات لاسلكية', category: 'صوتيات', unit: 'ميكروفون', qty: 7, minQty: 10, location: 'قاعة الفخامة الحديثة', unitCost: 4200 },
    { id: 'i13', name: 'كشافات LED متحركة', category: 'إضاءة', unit: 'كشاف', qty: 44, minQty: 30, location: 'قاعة الفخامة الحديثة', unitCost: 7800 },
    { id: 'i14', name: 'ماكينات دخان', category: 'إضاءة', unit: 'ماكينة', qty: 3, minQty: 3, location: 'المخزن الرئيسي', unitCost: 6500 },
    { id: 'i15', name: 'سجاد أحمر للممشى', category: 'مفروشات', unit: 'رول', qty: 6, minQty: 4, location: 'المخزن الرئيسي', unitCost: 3200 },
    { id: 'i16', name: 'كوشة ملكية مذهبة', category: 'ديكور', unit: 'كوشة', qty: 3, minQty: 2, location: 'قاعة الملكي الكلاسيكي', unitCost: 45000 },
  ];
  const stockMoves: StockMove[] = [
    { id: id('m'), itemId: 'i8', date: addDays(today, -12), delta: -64, reason: 'كسر وهالك — حفلات الشهر' },
    { id: id('m'), itemId: 'i5', date: addDays(today, -20), delta: -18, reason: 'تلف أثناء الغسيل' },
    { id: id('m'), itemId: 'i1', date: addDays(today, -35), delta: 120, reason: 'شراء دفعة جديدة' },
    { id: id('m'), itemId: 'i12', date: addDays(today, -8), delta: -2, reason: 'عطل — إرسال للصيانة' },
  ];

  return { halls: HALLS, plans: PLANS, customers, bookings, expenses, vendors: VENDORS, inventory, stockMoves };
}
