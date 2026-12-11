# kenz-venue-erp

منظومة إدارة قاعة كنز (Wedding Hall Kenz) — واجهة عربية RTL لإدارة الحجوزات والعملاء والموردين والمشتريات والمخازن والتقارير المالية.

## Stack
React 18 · TypeScript · Vite · Tailwind CSS · Zustand (persisted to `localStorage`) · Recharts

## التشغيل
```bash
npm install
npm run dev      # development server on :5173
npm run build    # type-check + production build to dist/
npm run start    # serve dist/ on $PORT (default 4173)
```

## ملاحظات
- أسماء القاعات والباقات مأخوذة من `kenz-wedding-platform`؛ باقي البيانات (حجوزات، عملاء، مصروفات، مخزون) بيانات تجريبية مولّدة في `src/store/seed.ts`.
- لا يوجد Backend حالياً: كل التعديلات محفوظة في متصفح المستخدم، وزر "بيانات تجريبية" يعيد ضبطها.
- طباعة العقد تتم عبر نافذة الطباعة في المتصفح (Save as PDF).
