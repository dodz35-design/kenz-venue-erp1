import { useUI } from '../lib/ui-state';
import { BookingDetailsModal, BookingFormModal, PaymentModal, StatusModal } from './BookingModals';
import { ExpenseModal } from './ExpenseModal';

export function ModalHost() {
  const m = useUI((s) => s.modal);
  if (!m) return null;
  switch (m.kind) {
    case 'booking': return <BookingFormModal key={JSON.stringify(m)} {...m} />;
    case 'bookingDetails': return <BookingDetailsModal key={m.bookingId} bookingId={m.bookingId} />;
    case 'payment': return <PaymentModal bookingId={m.bookingId} />;
    case 'status': return <StatusModal bookingId={m.bookingId} />;
    case 'expense': return <ExpenseModal key={m.expenseId ?? 'new'} {...m} />;
  }
}
