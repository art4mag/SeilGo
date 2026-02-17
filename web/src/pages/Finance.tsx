import { useState, useEffect } from "react";
import { apiGet } from "../lib/api";

interface FinanceOp {
  id: string;
  operationType: string;
  amount: number;
  description: string | null;
  operationDate: string;
  marketplace: string | null;
}

export function Finance() {
  const [ops, setOps] = useState<FinanceOp[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<"dds" | "opiu">("dds");

  useEffect(() => {
    setLoading(true);
    apiGet<{ data: FinanceOp[] }>(`/finance/${tab}`)
      .then((res) => setOps(res.data))
      .catch(() => setOps([]))
      .finally(() => setLoading(false));
  }, [tab]);

  const income = ops.filter((o) => o.operationType === "INCOME").reduce((s, o) => s + o.amount, 0);
  const expense = ops.filter((o) => o.operationType === "EXPENSE").reduce((s, o) => s + o.amount, 0);

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold text-[var(--color-text)]">Финансы</h1>

      <div className="flex gap-2">
        <button onClick={() => setTab("dds")} className={`h-9 px-4 rounded-[var(--radius-md)] text-sm font-medium transition-all ${tab === "dds" ? "bg-[var(--color-accent)] text-white" : "glass text-[var(--color-text-2)]"}`}>
          ДДС
        </button>
        <button onClick={() => setTab("opiu")} className={`h-9 px-4 rounded-[var(--radius-md)] text-sm font-medium transition-all ${tab === "opiu" ? "bg-[var(--color-accent)] text-white" : "glass text-[var(--color-text-2)]"}`}>
          ОПиУ
        </button>
      </div>

      <div className="grid grid-cols-3 gap-3">
        <div className="glass rounded-[var(--radius-lg)] p-4">
          <span className="text-xs text-[var(--color-text-3)] block mb-1">Доходы</span>
          <span className="text-lg font-bold text-[var(--color-ok)]">{Math.round(income).toLocaleString("ru-RU")} ₽</span>
        </div>
        <div className="glass rounded-[var(--radius-lg)] p-4">
          <span className="text-xs text-[var(--color-text-3)] block mb-1">Расходы</span>
          <span className="text-lg font-bold text-[var(--color-bad)]">{Math.round(expense).toLocaleString("ru-RU")} ₽</span>
        </div>
        <div className="glass rounded-[var(--radius-lg)] p-4">
          <span className="text-xs text-[var(--color-text-3)] block mb-1">Разница</span>
          <span className={`text-lg font-bold ${income - expense > 0 ? "text-[var(--color-ok)]" : "text-[var(--color-bad)]"}`}>{Math.round(income - expense).toLocaleString("ru-RU")} ₽</span>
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
                <th className="px-4 py-3 font-medium">Дата</th>
                <th className="px-4 py-3 font-medium">Тип</th>
                <th className="px-4 py-3 font-medium">Описание</th>
                <th className="px-4 py-3 font-medium">МП</th>
                <th className="px-4 py-3 font-medium text-right">Сумма</th>
              </tr>
            </thead>
            <tbody>
              {ops.map((op) => (
                <tr key={op.id} className="border-b border-[var(--glass-border-2)] last:border-0">
                  <td className="px-4 py-3 text-[var(--color-text-2)]">{new Date(op.operationDate).toLocaleDateString("ru-RU")}</td>
                  <td className="px-4 py-3">
                    <span className={`text-xs px-2 py-0.5 rounded-full ${op.operationType === "INCOME" ? "bg-[rgba(24,160,88,0.15)] text-[var(--color-ok)]" : "bg-[rgba(208,48,80,0.15)] text-[var(--color-bad)]"}`}>
                      {op.operationType === "INCOME" ? "Доход" : op.operationType === "EXPENSE" ? "Расход" : op.operationType}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-[var(--color-text)]">{op.description || "—"}</td>
                  <td className="px-4 py-3 text-[var(--color-text-3)]">{op.marketplace || "—"}</td>
                  <td className={`px-4 py-3 text-right font-medium ${op.operationType === "INCOME" ? "text-[var(--color-ok)]" : "text-[var(--color-bad)]"}`}>
                    {op.operationType === "EXPENSE" ? "−" : "+"}{Math.round(op.amount).toLocaleString("ru-RU")} ₽
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
