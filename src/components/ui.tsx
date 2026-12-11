import { useEffect, type ReactNode } from 'react';
import { X, ChevronRight, ChevronLeft } from 'lucide-react';
import { cx } from '../lib/utils';

export function Modal({ open, onClose, title, children, footer, wide }: { open: boolean; onClose: () => void; title: ReactNode; children: ReactNode; footer?: ReactNode; wide?: boolean }) {
  useEffect(() => {
    if (!open) return;
    const h = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-slate-900/50 p-3 sm:p-6" onMouseDown={onClose}>
      <div className={cx('card my-4 w-full', wide ? 'max-w-4xl' : 'max-w-xl')} onMouseDown={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
        <div className="card-header">
          <h3 className="card-title">{title}</h3>
          <button className="btn-ghost btn-sm" onClick={onClose} aria-label="إغلاق"><X size={18} /></button>
        </div>
        <div className="max-h-[75vh] overflow-y-auto p-4">{children}</div>
        {footer && <div className="flex flex-wrap justify-end gap-2 border-t border-slate-100 px-4 py-3">{footer}</div>}
      </div>
    </div>
  );
}

export const Badge = ({ cls, children }: { cls: string; children: ReactNode }) => (
  <span className={cx('inline-flex items-center rounded-full px-2 py-0.5 text-xs font-semibold ring-1 ring-inset', cls)}>{children}</span>
);

export const Field = ({ label, children, className }: { label: string; children: ReactNode; className?: string }) => (
  <label className={cx('block', className)}>
    <span className="label">{label}</span>
    {children}
  </label>
);

export const Toggle = ({ checked, onChange, label }: { checked: boolean; onChange: () => void; label?: string }) => (
  <button type="button" role="switch" aria-checked={checked} aria-label={label} onClick={onChange}
    className={cx('relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors', checked ? 'bg-primary-600' : 'bg-slate-300')}>
    <span className={cx('inline-block h-5 w-5 rounded-full bg-white shadow transition-transform', checked ? '-translate-x-[22px]' : '-translate-x-0.5')} />
  </button>
);

export function StatCard({ label, value, hint, icon, tone = 'primary' }: { label: string; value: ReactNode; hint?: ReactNode; icon?: ReactNode; tone?: 'primary' | 'emerald' | 'amber' | 'rose' | 'slate' }) {
  const tones = { primary: 'bg-primary-50 text-primary-700', emerald: 'bg-emerald-50 text-emerald-700', amber: 'bg-amber-50 text-amber-700', rose: 'bg-rose-50 text-rose-700', slate: 'bg-slate-100 text-slate-700' };
  return (
    <div className="card flex items-center gap-3 p-4">
      {icon && <div className={cx('grid h-11 w-11 shrink-0 place-items-center rounded-lg', tones[tone])}>{icon}</div>}
      <div className="min-w-0">
        <div className="text-xs font-semibold text-slate-500">{label}</div>
        <div className="num truncate text-lg font-bold text-slate-900">{value}</div>
        {hint && <div className="text-xs text-slate-500">{hint}</div>}
      </div>
    </div>
  );
}

export function PageHeader({ title, subtitle, icon, actions }: { title: string; subtitle?: string; icon?: ReactNode; actions?: ReactNode }) {
  return (
    <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
      <div className="flex items-center gap-3">
        {icon && <div className="grid h-11 w-11 place-items-center rounded-xl bg-primary-600 text-white">{icon}</div>}
        <div>
          <h1 className="text-xl font-bold text-slate-900">{title}</h1>
          {subtitle && <p className="text-sm text-slate-500">{subtitle}</p>}
        </div>
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

export function Pagination({ page, pages, onPage }: { page: number; pages: number; onPage: (p: number) => void }) {
  if (pages <= 1) return null;
  return (
    <div className="flex items-center justify-between gap-2 px-4 py-3 text-xs text-slate-500">
      <span>صفحة {page} من {pages}</span>
      <div className="flex gap-1">
        <button className="btn-secondary btn-sm" disabled={page <= 1} onClick={() => onPage(page - 1)}><ChevronRight size={14} />السابق</button>
        <button className="btn-secondary btn-sm" disabled={page >= pages} onClick={() => onPage(page + 1)}>التالي<ChevronLeft size={14} /></button>
      </div>
    </div>
  );
}

export const Empty = ({ children }: { children: ReactNode }) => <div className="p-8 text-center text-sm text-slate-500">{children}</div>;

export function TableWrap({ children }: { children: ReactNode }) {
  return <div className="overflow-x-auto">{children}</div>;
}
