import { useState, useEffect } from "react";
import { apiGet } from "../lib/api";

interface InternalWH {
  id: string;
  title: string;
  address: string | null;
  _count: { stocks: number };
}

interface Batch {
  id: string;
  title: string;
  totalCost: number;
  totalQty: number;
  arrivedAt: string | null;
  createdAt: string;
}

interface Shipment {
  id: string;
  title: string;
  status: string;
  createdAt: string;
  _count: { items: number };
}

export function Warehouse() {
  const [tab, setTab] = useState<"internal" | "batches" | "shipments">("internal");
  const [wh, setWh] = useState<InternalWH[]>([]);
  const [batches, setBatches] = useState<Batch[]>([]);
  const [shipments, setShipments] = useState<Shipment[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    if (tab === "internal") {
      apiGet<{ data: InternalWH[] }>("/warehouse/internal")
        .then((r) => setWh(r.data)).catch(() => {}).finally(() => setLoading(false));
    } else if (tab === "batches") {
      apiGet<{ data: Batch[] }>("/warehouse/batches")
        .then((r) => setBatches(r.data)).catch(() => {}).finally(() => setLoading(false));
    } else {
      apiGet<{ data: Shipment[] }>("/warehouse/shipments")
        .then((r) => setShipments(r.data)).catch(() => {}).finally(() => setLoading(false));
    }
  }, [tab]);

  const tabs = [
    { key: "internal" as const, label: "Склады" },
    { key: "batches" as const, label: "Партии" },
    { key: "shipments" as const, label: "Отгрузки" },
  ];

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold text-[var(--color-text)]">Склад</h1>

      <div className="flex gap-2">
        {tabs.map((t) => (
          <button key={t.key} onClick={() => setTab(t.key)} className={`h-9 px-4 rounded-[var(--radius-md)] text-sm font-medium transition-all ${tab === t.key ? "bg-[var(--color-accent)] text-white" : "glass text-[var(--color-text-2)]"}`}>{t.label}</button>
        ))}
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-32">
          <div className="w-6 h-6 border-2 border-[var(--color-accent)] border-t-transparent rounded-full animate-spin" />
        </div>
      ) : tab === "internal" ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {wh.map((w) => (
            <div key={w.id} className="glass rounded-[var(--radius-lg)] p-4">
              <h3 className="font-medium text-[var(--color-text)]">{w.title}</h3>
              <p className="text-sm text-[var(--color-text-3)] mt-1">{w.address || "Адрес не указан"}</p>
              <p className="text-sm text-[var(--color-text-2)] mt-2">Позиций: {w._count.stocks}</p>
            </div>
          ))}
          {wh.length === 0 && <p className="text-sm text-[var(--color-text-3)]">Нет складов</p>}
        </div>
      ) : tab === "batches" ? (
        <div className="glass rounded-[var(--radius-lg)] overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[var(--glass-border-2)] text-[var(--color-text-3)] text-left">
                <th className="px-4 py-3 font-medium">Партия</th>
                <th className="px-4 py-3 font-medium text-right">Кол-во</th>
                <th className="px-4 py-3 font-medium text-right">Стоимость</th>
                <th className="px-4 py-3 font-medium">Прибытие</th>
              </tr>
            </thead>
            <tbody>
              {batches.map((b) => (
                <tr key={b.id} className="border-b border-[var(--glass-border-2)] last:border-0">
                  <td className="px-4 py-3 text-[var(--color-text)]">{b.title}</td>
                  <td className="px-4 py-3 text-right">{b.totalQty}</td>
                  <td className="px-4 py-3 text-right">{Math.round(b.totalCost).toLocaleString("ru-RU")} ₽</td>
                  <td className="px-4 py-3 text-[var(--color-text-2)]">{b.arrivedAt ? new Date(b.arrivedAt).toLocaleDateString("ru-RU") : "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="glass rounded-[var(--radius-lg)] overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[var(--glass-border-2)] text-[var(--color-text-3)] text-left">
                <th className="px-4 py-3 font-medium">Отгрузка</th>
                <th className="px-4 py-3 font-medium">Статус</th>
                <th className="px-4 py-3 font-medium text-right">Позиций</th>
                <th className="px-4 py-3 font-medium">Дата</th>
              </tr>
            </thead>
            <tbody>
              {shipments.map((s) => (
                <tr key={s.id} className="border-b border-[var(--glass-border-2)] last:border-0">
                  <td className="px-4 py-3 text-[var(--color-text)]">{s.title}</td>
                  <td className="px-4 py-3">
                    <span className="text-xs px-2 py-0.5 rounded-full bg-[var(--color-accent-3)] text-[var(--color-accent)]">{s.status}</span>
                  </td>
                  <td className="px-4 py-3 text-right">{s._count.items}</td>
                  <td className="px-4 py-3 text-[var(--color-text-2)]">{new Date(s.createdAt).toLocaleDateString("ru-RU")}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
