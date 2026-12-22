import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { clearImages } from '../lib/imageStore';
import type { Adjustment, Booking, BookingStatus, Customer, Expense, Hall, InventoryItem, Payment, Plan, Slot, Vendor } from '../lib/types';
import { BLOCKING_STATUSES } from '../lib/constants';
import { pad, todayISO, uid } from '../lib/utils';
import { buildSeed, type SeedData } from './seed';

export type Result<T = undefined> = { ok: true; value: T } | { ok: false; error: string };

export type NewBooking = Omit<Booking, 'id' | 'number' | 'createdAt' | 'adjustments' | 'payments'> & {
  adjustments?: Adjustment[];
  payments?: Payment[];
};

interface Actions {
  findConflict: (hallId: string, date: string, slot: Slot, excludeId?: string) => Booking | undefined;
  addBooking: (b: NewBooking) => Result<Booking>;
  updateBooking: (id: string, patch: Partial<Booking>) => Result;
  setBookingStatus: (id: string, status: BookingStatus) => Result;
  addPayment: (bookingId: string, p: Omit<Payment, 'id'>) => void;
  addAdjustment: (bookingId: string, a: Omit<Adjustment, 'id'>) => void;
  removeAdjustment: (bookingId: string, adjId: string) => void;
  addCustomer: (c: Omit<Customer, 'id' | 'createdAt'>) => Customer;
  updateCustomer: (id: string, patch: Partial<Customer>) => void;
  addVendor: (v: Omit<Vendor, 'id'>) => void;
  updateVendor: (id: string, patch: Partial<Vendor>) => void;
  addExpense: (e: Omit<Expense, 'id'>) => void;
  updateExpense: (id: string, patch: Partial<Expense>) => void;
  deleteExpense: (id: string) => void;
  togglePlan: (id: string) => void;
  upsertPlan: (p: Plan) => void;
  addItem: (i: Omit<InventoryItem, 'id'>) => void;
  updateItem: (id: string, patch: Partial<InventoryItem>) => void;
  adjustStock: (itemId: string, delta: number, reason: string) => void;
  updateHall: (id: string, patch: Partial<Omit<Hall, 'id'>>) => void;
  addHall: (h: Omit<Hall, 'id'>) => Hall;
  removeHall: (id: string) => { ok: true } | { ok: false; error: string };
  resetDemo: () => void;
}

export type Store = SeedData & Actions;

export const useStore = create<Store>()(
  persist(
    (set, get) => ({
      ...buildSeed(),

      findConflict: (hallId, date, slot, excludeId) =>
        get().bookings.find(
          (b) => b.id !== excludeId && b.hallId === hallId && b.date === date && b.slot === slot && BLOCKING_STATUSES.includes(b.status),
        ),

      addBooking: (input) => {
        const conflict = get().findConflict(input.hallId, input.date, input.slot);
        if (conflict) return { ok: false, error: `هذه الفترة محجوزة بالفعل (حجز رقم ${conflict.number}). اختر قاعة أو فترة أو تاريخاً آخر.` };
        const hall = get().halls.find((h) => h.id === input.hallId);
        if (hall && input.guests > hall.maxGuests) return { ok: false, error: `عدد الضيوف يتجاوز سعة ${hall.name} (${hall.maxGuests} ضيف).` };
        const year = input.date.slice(2, 4);
        const seqNum = get().bookings.filter((b) => b.number.startsWith(`KNZ-${year}-`)).length + 1;
        const booking: Booking = {
          adjustments: [],
          payments: [],
          ...input,
          id: uid('b'),
          number: `KNZ-${year}-${pad(Math.floor(seqNum / 100))}${pad(seqNum % 100)}`,
          createdAt: todayISO(),
        };
        set((s) => ({ bookings: [...s.bookings, booking] }));
        return { ok: true, value: booking };
      },

      updateBooking: (id, patch) => {
        const current = get().bookings.find((b) => b.id === id);
        if (!current) return { ok: false, error: 'الحجز غير موجود' };
        const next = { ...current, ...patch };
        if (BLOCKING_STATUSES.includes(next.status)) {
          const conflict = get().findConflict(next.hallId, next.date, next.slot, id);
          if (conflict) return { ok: false, error: `تعارض مع الحجز رقم ${conflict.number} في نفس القاعة والفترة.` };
        }
        set((s) => ({ bookings: s.bookings.map((b) => (b.id === id ? next : b)) }));
        return { ok: true, value: undefined };
      },

      setBookingStatus: (id, status) => get().updateBooking(id, { status }),

      addPayment: (bookingId, p) =>
        set((s) => ({
          bookings: s.bookings.map((b) => (b.id === bookingId ? { ...b, payments: [...b.payments, { ...p, id: uid('pay') }] } : b)),
        })),

      addAdjustment: (bookingId, a) =>
        set((s) => ({
          bookings: s.bookings.map((b) => (b.id === bookingId ? { ...b, adjustments: [...b.adjustments, { ...a, id: uid('a') }] } : b)),
        })),

      removeAdjustment: (bookingId, adjId) =>
        set((s) => ({
          bookings: s.bookings.map((b) => (b.id === bookingId ? { ...b, adjustments: b.adjustments.filter((a) => a.id !== adjId) } : b)),
        })),

      addCustomer: (c) => {
        const customer: Customer = { ...c, id: uid('c'), createdAt: todayISO() };
        set((s) => ({ customers: [customer, ...s.customers] }));
        return customer;
      },
      updateCustomer: (id, patch) => set((s) => ({ customers: s.customers.map((c) => (c.id === id ? { ...c, ...patch } : c)) })),

      addVendor: (v) => set((s) => ({ vendors: [...s.vendors, { ...v, id: uid('v') }] })),
      updateVendor: (id, patch) => set((s) => ({ vendors: s.vendors.map((v) => (v.id === id ? { ...v, ...patch } : v)) })),

      addExpense: (e) => set((s) => ({ expenses: [{ ...e, id: uid('e') }, ...s.expenses] })),
      updateExpense: (id, patch) => set((s) => ({ expenses: s.expenses.map((e) => (e.id === id ? { ...e, ...patch } : e)) })),
      deleteExpense: (id) => set((s) => ({ expenses: s.expenses.filter((e) => e.id !== id) })),

      togglePlan: (id) => set((s) => ({ plans: s.plans.map((p) => (p.id === id ? { ...p, active: !p.active } : p)) })),
      upsertPlan: (p) =>
        set((s) => ({ plans: s.plans.some((x) => x.id === p.id) ? s.plans.map((x) => (x.id === p.id ? p : x)) : [...s.plans, p] })),

      addItem: (i) => set((s) => ({ inventory: [...s.inventory, { ...i, id: uid('i') }] })),
      updateItem: (id, patch) => set((s) => ({ inventory: s.inventory.map((i) => (i.id === id ? { ...i, ...patch } : i)) })),
      adjustStock: (itemId, delta, reason) =>
        set((s) => ({
          inventory: s.inventory.map((i) => (i.id === itemId ? { ...i, qty: Math.max(0, i.qty + delta) } : i)),
          stockMoves: [{ id: uid('m'), itemId, delta, reason, date: todayISO() }, ...s.stockMoves],
        })),

      // Renaming a hall also renames inventory locations that used the old name.
      updateHall: (id, patch) =>
        set((s) => {
          const old = s.halls.find((h) => h.id === id);
          const rename = patch.name && old && patch.name !== old.name;
          return {
            halls: s.halls.map((h) => (h.id === id ? { ...h, ...patch } : h)),
            inventory: rename ? s.inventory.map((i) => (i.location === old.name ? { ...i, location: patch.name! } : i)) : s.inventory,
          };
        }),

      addHall: (h) => {
        const hall: Hall = { images: [], ...h, id: uid('h') };
        set((s) => ({ halls: [...s.halls, hall] }));
        return hall;
      },

      // Halls with bookings (any status) are kept to preserve booking history and reports.
      removeHall: (id) => {
        const { halls, bookings } = get();
        if (halls.length <= 1) return { ok: false, error: 'يجب أن تبقى قاعة واحدة على الأقل.' };
        const n = bookings.filter((b) => b.hallId === id).length;
        if (n) return { ok: false, error: `لا يمكن حذف القاعة لوجود ${n} حجز مرتبط بها.` };
        set((s) => ({ halls: s.halls.filter((h) => h.id !== id), expenses: s.expenses.map((e) => (e.hallId === id ? { ...e, hallId: null } : e)) }));
        return { ok: true };
      },

      resetDemo: () => { void clearImages(); set(() => ({ ...buildSeed() })); },
    }),
    {
      name: 'kenz-hall-erp-v2',
      version: 3,
      // v3: default hall names changed to Kenz 1 / Kenz 2; keep user data, rename untouched defaults only.
      migrate: (persisted, version) => {
        const st = persisted as Store;
        if (version < 3 && st?.halls) {
          const map: Record<string, [string, string]> = {
            h1: ['قاعة الفخامة الحديثة', 'Kenz 1'],
            h2: ['قاعة الملكي الكلاسيكي', 'Kenz 2'],
            h3: ['قاعة الأناقة الهادئة', 'قاعة 3 (اسم مؤقت)'],
          };
          const byOld = Object.fromEntries(Object.values(map));
          st.halls = st.halls.map((h) => (map[h.id] && h.name === map[h.id][0] ? { ...h, name: map[h.id][1] } : h));
          st.inventory = st.inventory?.map((i) => (byOld[i.location] ? { ...i, location: byOld[i.location] } : i));
        }
        return st;
      },
    },
  ),
);
