import type { BookingStatus, ExpenseStatus, Slot, VendorCategory, PaymentMethod } from './types';

export const VENUE = {
  name: 'قاعة كنز',
  nameEn: 'Wedding Hall Kenz',
  address: 'اللبيني — الهرم — المريوطية، الجيزة',
  phones: ['01012783603', '01142642373'],
  email: 'weddinghallkenz@gmail.com',
};

export const SESSION_URL = 'https://app.devin.ai/sessions/68cc8c0efbd14482941b18210974c0c5';

export const MONTHS = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
export const WEEKDAYS = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];

export const SLOTS: Record<Slot, { label: string; time: string }> = {
  day: { label: 'فترة نهارية', time: '01:00 م — 07:00 م' },
  night: { label: 'فترة مسائية', time: '08:00 م — 02:00 ص' },
};

export const BOOKING_STATUS: Record<BookingStatus, { label: string; cls: string }> = {
  tentative: { label: 'مبدئي', cls: 'bg-amber-50 text-amber-700 ring-amber-200' },
  confirmed: { label: 'مؤكد', cls: 'bg-primary-50 text-primary-700 ring-primary-200' },
  completed: { label: 'مكتمل', cls: 'bg-emerald-50 text-emerald-700 ring-emerald-200' },
  cancelled: { label: 'ملغي', cls: 'bg-rose-50 text-rose-700 ring-rose-200' },
};

export const EXPENSE_STATUS: Record<ExpenseStatus, { label: string; cls: string }> = {
  paid: { label: 'مدفوع', cls: 'bg-emerald-50 text-emerald-700 ring-emerald-200' },
  partial: { label: 'مدفوع جزئياً', cls: 'bg-amber-50 text-amber-700 ring-amber-200' },
  pending: { label: 'مستحق', cls: 'bg-rose-50 text-rose-700 ring-rose-200' },
};

export const VENDOR_CATEGORIES: Record<VendorCategory, string> = {
  catering: 'تموين وضيافة',
  lighting: 'إضاءة',
  decor: 'ديكور وكوش',
  sound: 'صوت ودي جي',
  photo: 'تصوير',
  maintenance: 'صيانة',
};

export const DIRECT_CATEGORIES = ['تموين وضيافة', 'ديكور وورود', 'إضاءة', 'صوت ودي جي', 'تصوير', 'عمالة مناسبات'];
export const OPERATING_CATEGORIES = ['رواتب', 'كهرباء ومياه', 'صيانة', 'تسويق وإعلان', 'إيجار وتراخيص', 'مستلزمات تشغيل', 'أخرى'];
export const EXPENSE_CATEGORIES = [...DIRECT_CATEGORIES, ...OPERATING_CATEGORIES];

export const PAYMENT_METHODS: PaymentMethod[] = ['نقدي', 'تحويل بنكي', 'فودافون كاش', 'إنستاباي', 'شيك'];

export const EVENT_TYPES = ['زفاف', 'خطوبة', 'كتب كتاب', 'حفل تخرج', 'عيد ميلاد', 'مؤتمر', 'حفل تكريم'];

export const BLOCKING_STATUSES: BookingStatus[] = ['tentative', 'confirmed', 'completed'];
