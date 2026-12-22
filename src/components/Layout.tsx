import { useState, type ReactNode } from 'react';
import { Menu, X, RotateCcw, Building2 } from 'lucide-react';
import { NAV, DASHBOARD_ICON } from '../lib/nav';
import { go } from '../lib/router';
import { useUI } from '../lib/ui-state';
import { useStore } from '../store/useStore';
import { SESSION_URL, VENUE } from '../lib/constants';
import { cx } from '../lib/utils';

export function Layout({ route, children }: { route: string; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const toast = useUI((s) => s.toast);
  const notify = useUI((s) => s.notify);
  const resetDemo = useStore((s) => s.resetDemo);
  const items = [{ route: 'dashboard', label: 'الرئيسية', icon: DASHBOARD_ICON }, ...NAV];
  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-[1440px] items-center gap-3 px-3 sm:px-5">
          <button className="btn-ghost btn-sm min-[1360px]:hidden" onClick={() => setOpen(!open)} aria-label="القائمة">{open ? <X size={20} /> : <Menu size={20} />}</button>
          <a href="#/" className="flex items-center gap-2">
            <span className="grid h-9 w-9 place-items-center rounded-lg bg-primary-700 text-white"><Building2 size={20} /></span>
            <span className="leading-tight"><b className="block text-sm text-slate-900">{VENUE.name}</b><span className="text-[11px] text-slate-500">منظومة إدارة القاعات</span></span>
          </a>
          <nav className="mx-2 hidden flex-1 items-center gap-0.5 overflow-x-auto min-[1360px]:flex">
            {items.map((n) => (
              <button key={n.route} onClick={() => go(n.route === 'dashboard' ? '' : n.route)}
                className={cx('whitespace-nowrap rounded-md px-2.5 py-1.5 text-[13px] font-semibold', route === n.route ? 'bg-primary-50 text-primary-700' : 'text-slate-600 hover:bg-slate-100')}>{n.label}</button>
            ))}
          </nav>
          <button className="btn-ghost btn-sm ms-auto" title="إعادة تعيين البيانات التجريبية"
            onClick={() => { if (confirm('إعادة تعيين كل البيانات التجريبية؟ سيتم حذف أي تعديلات.')) { resetDemo(); notify('تمت إعادة تعيين البيانات'); } }}>
            <RotateCcw size={15} /><span className="hidden sm:inline">بيانات تجريبية</span>
          </button>
        </div>
        {open && (
          <nav className="grid grid-cols-2 gap-1 border-t border-slate-100 p-2 sm:grid-cols-3 min-[1360px]:hidden">
            {items.map((n) => (
              <button key={n.route} onClick={() => { go(n.route === 'dashboard' ? '' : n.route); setOpen(false); }}
                className={cx('flex items-center gap-2 rounded-md px-3 py-2 text-sm font-semibold', route === n.route ? 'bg-primary-50 text-primary-700' : 'text-slate-600')}>
                <span className="[&>svg]:h-4 [&>svg]:w-4">{n.icon}</span>{n.label}</button>
            ))}
          </nav>
        )}
      </header>
      <main className="mx-auto max-w-[1440px] px-3 py-5 sm:px-5">{children}</main>
      <footer className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-2 px-5 pb-6 text-xs text-slate-400">
        <span>© 2026 {VENUE.name} — بيانات تجريبية للعرض، تُحفظ في هذا المتصفح فقط.</span>
        <a className="hover:text-primary-600" href={SESSION_URL} target="_blank" rel="noreferrer">طلب تعديلات</a>
      </footer>
      {toast && (
        <div className={cx('fixed bottom-5 left-1/2 z-[60] -translate-x-1/2 rounded-lg px-4 py-2.5 text-sm font-semibold text-white shadow-lg', toast.tone === 'ok' ? 'bg-slate-900' : 'bg-rose-600')}>{toast.text}</div>
      )}
    </div>
  );
}
