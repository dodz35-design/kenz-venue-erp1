import { CalendarCheck, Users, Truck, ShoppingCart, Warehouse, Droplets, TrendingUp, PartyPopper, Calculator, BadgePercent, FileSpreadsheet, LayoutDashboard, Building2 } from 'lucide-react';
import type { ReactNode } from 'react';

export interface NavItem { route: string; label: string; desc: string; icon: ReactNode; group: 'ops' | 'finance' }

export const NAV: NavItem[] = [
  { route: 'bookings', label: 'حجوزات', desc: 'محرك الحجز وجدول المناسبات', icon: <CalendarCheck size={22} />, group: 'ops' },
  { route: 'halls', label: 'القاعات', desc: 'إضافة وحذف القاعات وصورها', icon: <Building2 size={22} />, group: 'ops' },
  { route: 'customers', label: 'عملاء', desc: 'قاعدة بيانات العملاء وسجلهم', icon: <Users size={22} />, group: 'ops' },
  { route: 'vendors', label: 'موردين', desc: 'تموين، إضاءة، ديكور، صوت', icon: <Truck size={22} />, group: 'ops' },
  { route: 'purchases', label: 'مشتريات', desc: 'تسجيل المصروفات والمشتريات', icon: <ShoppingCart size={22} />, group: 'ops' },
  { route: 'inventory', label: 'مخازن', desc: 'أصول القاعات وتنبيهات المخزون', icon: <Warehouse size={22} />, group: 'ops' },
  { route: 'cashflow', label: 'تقارير السيولة', desc: 'التدفقات النقدية الداخلة والخارجة', icon: <Droplets size={22} />, group: 'finance' },
  { route: 'profitability', label: 'تقارير الربحية', desc: 'الربحية الشهرية ولكل قاعة', icon: <TrendingUp size={22} />, group: 'finance' },
  { route: 'event-profit', label: 'ربحية أفراح', desc: 'صافي ربح كل مناسبة', icon: <PartyPopper size={22} />, group: 'finance' },
  { route: 'event-cost', label: 'تكلفة أفراح', desc: 'تفصيل تكاليف كل مناسبة', icon: <Calculator size={22} />, group: 'finance' },
  { route: 'adjustments', label: 'إضافات وخصومات', desc: 'بنود إضافية وخصومات العملاء', icon: <BadgePercent size={22} />, group: 'finance' },
  { route: 'income', label: 'قائمة دخل', desc: 'قائمة الدخل التفصيلية', icon: <FileSpreadsheet size={22} />, group: 'finance' },
];

export const DASHBOARD_ICON = <LayoutDashboard size={18} />;
