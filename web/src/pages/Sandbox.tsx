import { useState, FormEvent } from "react";
import { apiPost } from "../lib/api";
import { Calculator, Package } from "lucide-react";

interface UnitResult {
  grossProfit: number;
  tax: number;
  netProfit: number;
  margin: number;
  roi: number;
  minPrice: number;
}

interface BatchResult {
  batchSize: number;
  revenue: number;
  costs: number;
  profit: number;
  roi: number;
  paybackDays: number;
}

export function Sandbox() {
  const [tab, setTab] = useState<"unit" | "batch">("unit");

  const [unitForm, setUnitForm] = useState({ price: "", costPrice: "", fees: "", logistics: "", adSpend: "", taxRate: "6" });
  const [unitResult, setUnitResult] = useState<UnitResult | null>(null);

  const [batchForm, setBatchForm] = useState({ budget: "", costPrice: "", expectedPrice: "", expectedDemand: "", fees: "", logistics: "", taxRate: "6" });
  const [batchResult, setBatchResult] = useState<BatchResult | null>(null);

  const [loading, setLoading] = useState(false);

  const calcUnit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await apiPost<{ data: UnitResult }>("/sandbox/calc-unit", {
        price: Number(unitForm.price),
        costPrice: Number(unitForm.costPrice),
        fees: Number(unitForm.fees || 0),
        logistics: Number(unitForm.logistics || 0),
        adSpend: Number(unitForm.adSpend || 0),
        taxRate: Number(unitForm.taxRate || 6),
      });
      setUnitResult(res.data);
    } catch { /* */ }
    setLoading(false);
  };

  const calcBatch = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await apiPost<{ data: BatchResult }>("/sandbox/calc-batch", {
        budget: Number(batchForm.budget),
        costPrice: Number(batchForm.costPrice),
        expectedPrice: Number(batchForm.expectedPrice),
        expectedDemand: Number(batchForm.expectedDemand || 0),
        fees: Number(batchForm.fees || 0),
        logistics: Number(batchForm.logistics || 0),
        taxRate: Number(batchForm.taxRate || 6),
      });
      setBatchResult(res.data);
    } catch { /* */ }
    setLoading(false);
  };

  const inputCls = "w-full h-10 px-3 rounded-[var(--radius-md)] bg-[var(--glass-2)] border border-[var(--glass-border)] text-sm text-[var(--color-text)] placeholder:text-[var(--color-text-3)] focus:outline-none focus:border-[var(--color-accent)] transition-colors";

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold text-[var(--color-text)]">Песочница</h1>

      <div className="flex gap-2">
        <button onClick={() => setTab("unit")} className={`h-9 px-4 rounded-[var(--radius-md)] text-sm font-medium flex items-center gap-2 transition-all ${tab === "unit" ? "bg-[var(--color-accent)] text-white" : "glass text-[var(--color-text-2)]"}`}>
          <Calculator size={16} /> Юнит-экономика
        </button>
        <button onClick={() => setTab("batch")} className={`h-9 px-4 rounded-[var(--radius-md)] text-sm font-medium flex items-center gap-2 transition-all ${tab === "batch" ? "bg-[var(--color-accent)] text-white" : "glass text-[var(--color-text-2)]"}`}>
          <Package size={16} /> Партия
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {tab === "unit" ? (
          <>
            <form onSubmit={calcUnit} className="glass rounded-[var(--radius-lg)] p-4 space-y-3">
              <h3 className="text-sm font-medium text-[var(--color-text-2)]">Параметры</h3>
              <div><label className="text-xs text-[var(--color-text-3)]">Цена продажи, ₽</label><input type="number" required value={unitForm.price} onChange={(e) => setUnitForm({ ...unitForm, price: e.target.value })} className={inputCls} /></div>
              <div><label className="text-xs text-[var(--color-text-3)]">Себестоимость, ₽</label><input type="number" required value={unitForm.costPrice} onChange={(e) => setUnitForm({ ...unitForm, costPrice: e.target.value })} className={inputCls} /></div>
              <div><label className="text-xs text-[var(--color-text-3)]">Комиссия МП, ₽</label><input type="number" value={unitForm.fees} onChange={(e) => setUnitForm({ ...unitForm, fees: e.target.value })} className={inputCls} /></div>
              <div><label className="text-xs text-[var(--color-text-3)]">Логистика, ₽</label><input type="number" value={unitForm.logistics} onChange={(e) => setUnitForm({ ...unitForm, logistics: e.target.value })} className={inputCls} /></div>
              <div><label className="text-xs text-[var(--color-text-3)]">Реклама, ₽</label><input type="number" value={unitForm.adSpend} onChange={(e) => setUnitForm({ ...unitForm, adSpend: e.target.value })} className={inputCls} /></div>
              <div><label className="text-xs text-[var(--color-text-3)]">Ставка налога, %</label><input type="number" value={unitForm.taxRate} onChange={(e) => setUnitForm({ ...unitForm, taxRate: e.target.value })} className={inputCls} /></div>
              <button type="submit" disabled={loading} className="w-full h-10 rounded-[var(--radius-md)] bg-[var(--color-accent)] text-white text-sm font-medium hover:brightness-110 disabled:opacity-60">{loading ? "Расчёт..." : "Рассчитать"}</button>
            </form>
            {unitResult && (
              <div className="glass rounded-[var(--radius-lg)] p-4 space-y-3">
                <h3 className="text-sm font-medium text-[var(--color-text-2)]">Результат</h3>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between"><span className="text-[var(--color-text-3)]">Валовая прибыль</span><span>{unitResult.grossProfit} ₽</span></div>
                  <div className="flex justify-between"><span className="text-[var(--color-text-3)]">Налог</span><span>{unitResult.tax} ₽</span></div>
                  <div className="flex justify-between"><span className="text-[var(--color-text-3)]">Чистая прибыль</span><span className={`font-bold ${unitResult.netProfit > 0 ? "text-[var(--color-ok)]" : "text-[var(--color-bad)]"}`}>{unitResult.netProfit} ₽</span></div>
                  <div className="flex justify-between"><span className="text-[var(--color-text-3)]">Маржинальность</span><span>{unitResult.margin}%</span></div>
                  <div className="flex justify-between"><span className="text-[var(--color-text-3)]">ROI</span><span>{unitResult.roi}%</span></div>
                  <div className="flex justify-between"><span className="text-[var(--color-text-3)]">Мин. цена (безубыточность)</span><span className="text-[var(--color-warn)]">{unitResult.minPrice} ₽</span></div>
                </div>
              </div>
            )}
          </>
        ) : (
          <>
            <form onSubmit={calcBatch} className="glass rounded-[var(--radius-lg)] p-4 space-y-3">
              <h3 className="text-sm font-medium text-[var(--color-text-2)]">Параметры партии</h3>
              <div><label className="text-xs text-[var(--color-text-3)]">Бюджет, ₽</label><input type="number" required value={batchForm.budget} onChange={(e) => setBatchForm({ ...batchForm, budget: e.target.value })} className={inputCls} /></div>
              <div><label className="text-xs text-[var(--color-text-3)]">Себестоимость, ₽</label><input type="number" required value={batchForm.costPrice} onChange={(e) => setBatchForm({ ...batchForm, costPrice: e.target.value })} className={inputCls} /></div>
              <div><label className="text-xs text-[var(--color-text-3)]">Ожидаемая цена, ₽</label><input type="number" required value={batchForm.expectedPrice} onChange={(e) => setBatchForm({ ...batchForm, expectedPrice: e.target.value })} className={inputCls} /></div>
              <div><label className="text-xs text-[var(--color-text-3)]">Ожидаемый спрос, шт/мес</label><input type="number" value={batchForm.expectedDemand} onChange={(e) => setBatchForm({ ...batchForm, expectedDemand: e.target.value })} className={inputCls} /></div>
              <div><label className="text-xs text-[var(--color-text-3)]">Комиссия МП, ₽</label><input type="number" value={batchForm.fees} onChange={(e) => setBatchForm({ ...batchForm, fees: e.target.value })} className={inputCls} /></div>
              <div><label className="text-xs text-[var(--color-text-3)]">Логистика, ₽</label><input type="number" value={batchForm.logistics} onChange={(e) => setBatchForm({ ...batchForm, logistics: e.target.value })} className={inputCls} /></div>
              <div><label className="text-xs text-[var(--color-text-3)]">Ставка налога, %</label><input type="number" value={batchForm.taxRate} onChange={(e) => setBatchForm({ ...batchForm, taxRate: e.target.value })} className={inputCls} /></div>
              <button type="submit" disabled={loading} className="w-full h-10 rounded-[var(--radius-md)] bg-[var(--color-accent)] text-white text-sm font-medium hover:brightness-110 disabled:opacity-60">{loading ? "Расчёт..." : "Рассчитать"}</button>
            </form>
            {batchResult && (
              <div className="glass rounded-[var(--radius-lg)] p-4 space-y-3">
                <h3 className="text-sm font-medium text-[var(--color-text-2)]">Результат партии</h3>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between"><span className="text-[var(--color-text-3)]">Размер партии</span><span className="font-bold">{batchResult.batchSize} шт</span></div>
                  <div className="flex justify-between"><span className="text-[var(--color-text-3)]">Выручка</span><span>{Math.round(batchResult.revenue).toLocaleString("ru-RU")} ₽</span></div>
                  <div className="flex justify-between"><span className="text-[var(--color-text-3)]">Затраты</span><span>{Math.round(batchResult.costs).toLocaleString("ru-RU")} ₽</span></div>
                  <div className="flex justify-between"><span className="text-[var(--color-text-3)]">Прибыль</span><span className={`font-bold ${batchResult.profit > 0 ? "text-[var(--color-ok)]" : "text-[var(--color-bad)]"}`}>{Math.round(batchResult.profit).toLocaleString("ru-RU")} ₽</span></div>
                  <div className="flex justify-between"><span className="text-[var(--color-text-3)]">ROI</span><span>{batchResult.roi}%</span></div>
                  <div className="flex justify-between"><span className="text-[var(--color-text-3)]">Окупаемость</span><span>{batchResult.paybackDays} дн.</span></div>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
