import { MONTHS, WEEKDAYS } from './constants';

const nf = new Intl.NumberFormat('ar-EG-u-nu-latn', { maximumFractionDigits: 0 });

export const fmtNum = (n: number) => nf.format(Math.round(n));
export const fmtMoney = (n: number) => `${nf.format(Math.round(n))} ج.م`;
export const fmtPct = (n: number) => `${(Number.isFinite(n) ? n : 0).toFixed(1)}٪`;

export const pad = (n: number) => String(n).padStart(2, '0');
export const toISO = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const todayISO = () => toISO(new Date());
export const parseISO = (s: string) => {
  const [y, m, d] = s.split('-').map(Number);
  return new Date(y, m - 1, d);
};
export const addDays = (s: string, days: number) => {
  const d = parseISO(s);
  d.setDate(d.getDate() + days);
  return toISO(d);
};
export const fmtDate = (s: string) => {
  const d = parseISO(s);
  return `${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
};
export const fmtDateLong = (s: string) => `${WEEKDAYS[parseISO(s).getDay()]}، ${fmtDate(s)}`;
export const daysInMonth = (y: number, m: number) => new Date(y, m + 1, 0).getDate();
export const monthKey = (s: string) => s.slice(0, 7);

let counter = 0;
export const uid = (prefix = 'id') =>
  `${prefix}_${Date.now().toString(36)}${(counter++).toString(36)}${Math.random().toString(36).slice(2, 6)}`;

export function mulberry32(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const sum = <T,>(arr: T[], f: (x: T) => number) => arr.reduce((a, x) => a + f(x), 0);

export const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(' ');
