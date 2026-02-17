import { useState, useEffect } from "react";
import { apiGet } from "../lib/api";

interface PlanRow {
  id: string;
  year: number;
  month: number;
  marketplace: string | null;
  revenuePlan: number;
  revenueFact: number;
  ordersPlan: number;
  ordersFact: number;
}

const MONTH_NAMES = ["Янв", "Фев", "Мар", "Апр", "Май", "Июн", "Июл", "Авг", "Сен", "Окт", "Ноя", "Дек"];

export function SalesPlan() {
  const [plans, setPlans] = useState<PlanRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [year, setYear] = useState(new Date().getFullYear());

  useEffect(() => {
    setLoading(true);
    apiGet<{ data: PlanRow[] }>(`/plan?year=${year}`)
      .then((r) => setPlans(r.data))
      .catch(() => setPlans([]))
      .finally(() => setLoading(false));
  }, [year]);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold text-[var(--color-text)]">План продаж</h1>
        <div className="flex gap-2">
          {[year - 1, year, year + 1].map((y) => (
            <button key={y} onClick={() => setYear(y)} className={`h-9 px-3 rounded-[var(--radius-md)] text-sm ${year === y ? "bg-[var(--color-accent)] text-white" : "glass text-[var(--color-text-2)]"}`}>{y}</button>
          ))}
        </div>
      </div>

      <div className="glass rounded-[var(--radius-lg)] overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center h-32">
            <div className="w-6 h-6 border-2 border-[var(--color-accent)] border-t-transparent rounded-full animate-spin" />
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[var(--glass-border-2)] text-[var(--color-text-3)] text-left">
                <th className="px-4 py-3 font-medium">Месяц</th>
                <th className="px-4 py-3 font-medium">МП</th>
                <th className="px-4 py-3 font-medium text-right">Выручка план</th>
                <th className="px-4 py-3 font-medium text-right">Выручка факт</th>
                <th className="px-4 py-3 font-medium text-right">%</th>
                <th className="px-4 py-3 font-medium text-right">Заказы план</th>
                <th className="px-4 py-3 font-medium text-right">Заказы факт</th>
              </tr>
            </thead>
            <tbody>
              {plans.map((p) => {
                const pct = p.revenuePlan > 0 ? Math.round((p.revenueFact / p.revenuePlan) * 100) : 0;
                return (
                  <tr key={p.id} className="border-b border-[var(--glass-border-2)] last:border-0">
                    <td className="px-4 py-3 text-[var(--color-text)] font-medium">{MONTH_NAMES[p.month - 1]}</td>
                    <td className="px-4 py-3 text-[var(--color-text-2)]">{p.marketplace || "Все"}</td>
                    <td className="px-4 py-3 text-right">{Math.round(p.revenuePlan).toLocaleString("ru-RU")} ₽</td>
                    <td className="px-4 py-3 text-right font-medium">{Math.round(p.revenueFact).toLocaleString("ru-RU")} ₽</td>
                    <td className="px-4 py-3 text-right">
                      <span className={pct >= 100 ? "text-[var(--color-ok)]" : pct >= 70 ? "text-[var(--color-warn)]" : "text-[var(--color-bad)]"}>{pct}%</span>
                    </td>
                    <td className="px-4 py-3 text-right">{p.ordersPlan}</td>
                    <td className="px-4 py-3 text-right">{p.ordersFact}</td>
                  </tr>
                );
              })}
              {plans.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-[var(--color-text-3)]">Нет данных по плану за {year} год</td>
                </tr>
              )}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
