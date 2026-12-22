export type BookingStatus = 'tentative' | 'confirmed' | 'completed' | 'cancelled';
export type Slot = 'day' | 'night';
export type ExpenseStatus = 'paid' | 'partial' | 'pending';
export type VendorCategory = 'catering' | 'lighting' | 'decor' | 'sound' | 'photo' | 'maintenance';
export type PaymentMethod = 'نقدي' | 'تحويل بنكي' | 'فودافون كاش' | 'إنستاباي' | 'شيك';

export interface Hall {
  id: string;
  name: string;
  style: string;
  minGuests: number;
  maxGuests: number;
  images?: string[];
}

export interface Plan {
  id: string;
  name: string;
  kind: 'package' | 'rate';
  minGuests: number;
  maxGuests: number;
  hours: number;
  price: number;
  active: boolean;
  features: string[];
}

export interface Customer {
  id: string;
  name: string;
  phone: string;
  email?: string;
  area: string;
  source: string;
  notes?: string;
  createdAt: string;
}

export interface Adjustment {
  id: string;
  type: 'extra' | 'discount';
  label: string;
  amount: number;
  date: string;
}

export interface Payment {
  id: string;
  date: string;
  amount: number;
  method: PaymentMethod;
  note?: string;
}

export interface Booking {
  id: string;
  number: string;
  customerId: string;
  hallId: string;
  planId: string;
  date: string;
  slot: Slot;
  eventType: string;
  guests: number;
  basePrice: number;
  adjustments: Adjustment[];
  payments: Payment[];
  status: BookingStatus;
  notes?: string;
  createdAt: string;
}

export interface Expense {
  id: string;
  date: string;
  hallId: string | null;
  category: string;
  description: string;
  vendorId: string | null;
  bookingId: string | null;
  amount: number;
  paidAmount: number;
  status: ExpenseStatus;
  method: PaymentMethod;
}

export interface Vendor {
  id: string;
  name: string;
  category: VendorCategory;
  contact: string;
  phone: string;
  email?: string;
  area: string;
  rating: number;
  notes?: string;
}

export interface InventoryItem {
  id: string;
  name: string;
  category: string;
  unit: string;
  qty: number;
  minQty: number;
  location: string;
  unitCost: number;
}

export interface StockMove {
  id: string;
  itemId: string;
  date: string;
  delta: number;
  reason: string;
}
