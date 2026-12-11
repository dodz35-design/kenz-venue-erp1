import { create } from 'zustand';
import type { Slot } from './types';

export type ModalState =
  | { kind: 'booking'; bookingId?: string; hallId?: string; date?: string; slot?: Slot }
  | { kind: 'bookingDetails'; bookingId: string }
  | { kind: 'payment'; bookingId: string }
  | { kind: 'status'; bookingId: string }
  | { kind: 'expense'; expenseId?: string; bookingId?: string }
  | null;

interface UI {
  modal: ModalState;
  printBookingId: string | null;
  toast: { text: string; tone: 'ok' | 'err' } | null;
  open: (m: ModalState) => void;
  close: () => void;
  print: (id: string) => void;
  clearPrint: () => void;
  notify: (text: string, tone?: 'ok' | 'err') => void;
}

export const useUI = create<UI>((set) => ({
  modal: null,
  printBookingId: null,
  toast: null,
  open: (modal) => set({ modal }),
  close: () => set({ modal: null }),
  print: (id) => set({ printBookingId: id }),
  clearPrint: () => set({ printBookingId: null }),
  notify: (text, tone = 'ok') => {
    set({ toast: { text, tone } });
    setTimeout(() => set({ toast: null }), 3200);
  },
}));
