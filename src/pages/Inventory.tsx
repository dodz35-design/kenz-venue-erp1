import { useMemo, useState } from 'react';
import { Warehouse, Plus, AlertTriangle, ArrowDownUp, Package } from 'lucide-react';
import { useStore } from '../store/useStore';
import { useUI } from '../lib/ui-state';
import { Badge, Field, Modal, PageHeader, StatCard, TableWrap } from '../components/ui';
import { cx, fmtDate, fmtMoney, fmtNum, sum } from '../lib/utils';
import type { InventoryItem } from '../lib/types';

export default function Inventory() {
  const s = useStore();
  const { notify } = useUI();
  const [loc, setLoc] = useState('all');
  const [cat, setCat] = useState('all');
  const [onlyLow, setOnlyLow] = useState(false);
  const [move, setMove] = useState<{ item: InventoryItem; dir: 'in' | 'out'; qty: number; reason: string } | null>(null);
  const [add, setAdd] = useState<Omit<InventoryItem, 'id'> | null>(null);
  const locations = [...new Set(s.inventory.map((i) => i.location))];
  const cats = [...new Set(s.inventory.map((i) => i.category))];
  const low = s.inventory.filter((i) => i.qty <= i.minQty);
  const rows = useMemo(() => s.inventory.filter((i) => (loc === 'all' || i.location === loc) && (cat === 'all' || i.category === cat) && (!onlyLow || i.qty <= i.minQty)), [s.inventory, loc, cat, onlyLow]);

  const saveMove = () => {
    if (!move || move.qty <= 0) return notify('أدخل كمية صحيحة', 'err');
    if (move.dir === 'out' && move.qty > move.item.qty) return notify('الكمية المنصرفة أكبر من الرصيد', 'err');
    s.adjustStock(move.item.id, move.dir === 'in' ? move.qty : -move.qty, move.reason || (move.dir === 'in' ? 'إضافة للمخزون' : 'صرف من المخزون'));
    notify('تم تحديث الرصيد');
    setMove(null);
  };
  const saveAdd = () => {
    if (!add?.name.trim()) return notify('أدخل اسم الصنف', 'err');
    s.addItem({ ...add, name: add.name.trim() });
    notify('تمت إضافة الصنف');
    setAdd(null);
  };

  return (
    <div className="space-y-5">
      <PageHeader title="المخازن" subtitle="تتبع أصول القاعات والمستلزمات مع تنبيهات حد الطلب" icon={<Warehouse size={22} />}
        actions={<button className="btn-primary" onClick={() => setAdd({ name: '', category: cats[0], unit: 'قطعة', qty: 0, minQty: 10, location: 'المخزن الرئيسي', unitCost: 0 })}><Plus size={16} />صنف جديد</button>} />
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label="عدد الأصناف" value={fmtNum(s.inventory.length)} icon={<Package size={20} />} />
        <StatCard label="قيمة المخزون" value={fmtMoney(sum(s.inventory, (i) => i.qty * i.unitCost))} tone="emerald" />
        <StatCard label="أصناف تحت حد الطلب" value={fmtNum(low.length)} icon={<AlertTriangle size={20} />} tone="rose" />
        <StatCard label="مواقع التخزين" value={fmtNum(locations.length)} tone="slate" />
      </div>
      {low.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-800">
          <AlertTriangle size={18} /><b>تنبيه مخزون:</b>
          {low.map((i) => <span key={i.id} className="rounded-full bg-white px-2 py-0.5 text-xs ring-1 ring-rose-200">{i.name} (<span className="num">{i.qty}/{i.minQty}</span>)</span>)}
        </div>
      )}
      <div className="card">
        <div className="flex flex-wrap items-center gap-2 border-b border-slate-100 p-3">
          <select className="input w-auto" value={loc} onChange={(e) => setLoc(e.target.value)}><option value="all">كل المواقع</option>{locations.map((l) => <option key={l}>{l}</option>)}</select>
          <select className="input w-auto" value={cat} onChange={(e) => setCat(e.target.value)}><option value="all">كل التصنيفات</option>{cats.map((c) => <option key={c}>{c}</option>)}</select>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={onlyLow} onChange={(e) => setOnlyLow(e.target.checked)} />الأصناف المنخفضة فقط</label>
        </div>
        <TableWrap><table className="table">
          <thead><tr><th>الصنف</th><th>التصنيف</th><th>الموقع</th><th>الرصيد</th><th>حد الطلب</th><th className="w-40">المستوى</th><th>تكلفة الوحدة</th><th>القيمة</th><th>الحالة</th><th></th></tr></thead>
          <tbody>{rows.map((i) => {
            const ratio = Math.min(1, i.qty / (i.minQty * 1.6 || 1));
            const isLow = i.qty <= i.minQty;
            return (
              <tr key={i.id}>
                <td className="font-semibold">{i.name}</td><td>{i.category}</td><td className="text-slate-500">{i.location}</td>
                <td className="num font-bold">{fmtNum(i.qty)} <span className="text-xs font-normal text-slate-400">{i.unit}</span></td>
                <td className="num">{fmtNum(i.minQty)}</td>
                <td><div className="h-2 rounded-full bg-slate-100"><div className={cx('h-2 rounded-full', isLow ? 'bg-rose-500' : ratio < 0.8 ? 'bg-amber-400' : 'bg-emerald-500')} style={{ width: `${ratio * 100}%` }} /></div></td>
                <td className="num">{fmtMoney(i.unitCost)}</td><td className="num">{fmtMoney(i.qty * i.unitCost)}</td>
                <td>{isLow ? <Badge cls="bg-rose-50 text-rose-700 ring-rose-200">تحت الحد</Badge> : <Badge cls="bg-emerald-50 text-emerald-700 ring-emerald-200">متوفر</Badge>}</td>
                <td><div className="flex gap-1">
                  <button className="btn-secondary btn-sm" onClick={() => setMove({ item: i, dir: 'in', qty: 0, reason: '' })}>+ وارد</button>
                  <button className="btn-secondary btn-sm" onClick={() => setMove({ item: i, dir: 'out', qty: 0, reason: '' })}>− صرف</button>
                </div></td>
              </tr>);
          })}</tbody>
        </table></TableWrap>
      </div>
      <div className="card">
        <div className="card-header"><h3 className="card-title"><ArrowDownUp size={16} className="text-primary-600" />حركات المخزون الأخيرة</h3></div>
        <TableWrap><table className="table">
          <thead><tr><th>التاريخ</th><th>الصنف</th><th>الكمية</th><th>السبب</th></tr></thead>
          <tbody>{s.stockMoves.slice(0, 15).map((m) => (
            <tr key={m.id}><td>{fmtDate(m.date)}</td><td>{s.inventory.find((i) => i.id === m.itemId)?.name}</td>
              <td className={cx('num font-bold', m.delta > 0 ? 'text-emerald-700' : 'text-rose-700')} dir="ltr">{m.delta > 0 ? '+' : ''}{m.delta}</td><td>{m.reason}</td></tr>))}</tbody>
        </table></TableWrap>
      </div>

      <Modal open={!!move} onClose={() => setMove(null)} title={move ? `${move.dir === 'in' ? 'وارد' : 'صرف'} — ${move.item.name}` : ''} footer={<><button className="btn-secondary" onClick={() => setMove(null)}>إلغاء</button><button className="btn-primary" onClick={saveMove}>حفظ</button></>}>
        {move && (
          <div className="grid grid-cols-2 gap-3">
            <p className="col-span-2 text-sm text-slate-600">الرصيد الحالي: <b className="num">{move.item.qty}</b> {move.item.unit}</p>
            <Field label="الكمية"><input type="number" className="input num" min={1} value={move.qty || ''} onChange={(e) => setMove({ ...move, qty: Number(e.target.value) })} /></Field>
            <Field label="السبب"><input className="input" placeholder={move.dir === 'in' ? 'شراء / مرتجع' : 'كسر / تلف / نقل'} value={move.reason} onChange={(e) => setMove({ ...move, reason: e.target.value })} /></Field>
          </div>
        )}
      </Modal>
      <Modal open={!!add} onClose={() => setAdd(null)} title="صنف جديد" footer={<><button className="btn-secondary" onClick={() => setAdd(null)}>إلغاء</button><button className="btn-primary" onClick={saveAdd}>حفظ</button></>}>
        {add && (
          <div className="grid grid-cols-2 gap-3">
            <Field label="اسم الصنف" className="col-span-2"><input className="input" value={add.name} onChange={(e) => setAdd({ ...add, name: e.target.value })} /></Field>
            <Field label="التصنيف"><input className="input" list="inv-cats" value={add.category} onChange={(e) => setAdd({ ...add, category: e.target.value })} /><datalist id="inv-cats">{cats.map((c) => <option key={c} value={c} />)}</datalist></Field>
            <Field label="الموقع"><input className="input" list="inv-locs" value={add.location} onChange={(e) => setAdd({ ...add, location: e.target.value })} /><datalist id="inv-locs">{locations.map((c) => <option key={c} value={c} />)}</datalist></Field>
            <Field label="الوحدة"><input className="input" value={add.unit} onChange={(e) => setAdd({ ...add, unit: e.target.value })} /></Field>
            <Field label="الرصيد الافتتاحي"><input type="number" className="input num" value={add.qty} onChange={(e) => setAdd({ ...add, qty: Number(e.target.value) })} /></Field>
            <Field label="حد الطلب"><input type="number" className="input num" value={add.minQty} onChange={(e) => setAdd({ ...add, minQty: Number(e.target.value) })} /></Field>
            <Field label="تكلفة الوحدة"><input type="number" className="input num" value={add.unitCost} onChange={(e) => setAdd({ ...add, unitCost: Number(e.target.value) })} /></Field>
          </div>
        )}
      </Modal>
    </div>
  );
}
