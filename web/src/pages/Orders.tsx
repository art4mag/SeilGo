import { useState, useEffect } from "react";
import { apiGet } from "../lib/api";

interface OrderItem {
  id: string;
  price: number;
  revenue: number;
  product: { id: string; title: string; article: string | null } | null;
}

interface Order {
  id: string;
  externalOrderId: string | null;
  marketplace: string;
  status: string;
  revenueTotal: number;
  createdAtMarketplace: string;
  region: string | null;
  items: OrderItem[];
}

const STATUS_LABELS: Record<string, string> = {
  NEW: "Новый",
  ACCEPTED: "Принят",
  ASSEMBLED: "Собран",
  SHIPPED: "Отправлен",
  DELIVERED: "Доставлен",
  CANCELLED: "Отменён",
  RETURNED: "Возврат",
};

const STATUS_COLORS: Record<string, string> = {
  NEW: "bg-[var(--color-info)]",
  ACCEPTED: "bg-[var(--color-accent)]",
  ASSEMBLED: "bg-[var(--color-warn)]",
  SHIPPED: "bg-[var(--color-info)]",
  DELIVERED: "bg-[var(--color-ok)]",
  CANCELLED: "bg-[var(--color-bad)]",
  RETURNED: "bg-[var(--color-bad)]",
};

export function Orders() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState("");

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams();
    params.set("page", String(page));
    params.set("limit", "20");
    if (status) params.set("status", status);

    apiGet<{ data: Order[]; total: number }>(`/orders?${params}`)
      .then((res) => {
        setOrders(res.data);
        setTotal(res.total);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [page, status]);

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold text-[var(--color-text)]">Заказы</h1>

      <div className="flex gap-2 flex-wrap">
        {["", "NEW", "ACCEPTED", "SHIPPED", "DELIVERED", "CANCELLED", "RETURNED"].map((s) => (
          <button
            key={s}
            onClick={() => { setStatus(s); setPage(1); }}
            className={`h-9 px-3 rounded-[var(--radius-md)] text-xs font-medium transition-all ${
              status === s ? "bg-[var(--color-accent)] text-white" : "glass text-[var(--color-text-2)]"
            }`}
          >
            {s ? STATUS_LABELS[s] || s : "Все"}
          </button>
        ))}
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
                <th className="px-4 py-3 font-medium">Заказ</th>
                <th className="px-4 py-3 font-medium">Дата</th>
                <th className="px-4 py-3 font-medium">МП</th>
                <th className="px-4 py-3 font-medium">Статус</th>
                <th className="px-4 py-3 font-medium text-right">Позиций</th>
                <th className="px-4 py-3 font-medium text-right">Сумма</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o.id} className="border-b border-[var(--glass-border-2)] last:border-0 hover:bg-[var(--color-accent-3)] transition-colors">
                  <td className="px-4 py-3 text-[var(--color-text)] font-medium">
                    {o.externalOrderId || o.id.slice(0, 8)}
                  </td>
                  <td className="px-4 py-3 text-[var(--color-text-2)]">
                    {new Date(o.createdAtMarketplace).toLocaleDateString("ru-RU")}
                  </td>
                  <td className="px-4 py-3">
                    <span className="text-xs px-2 py-0.5 rounded-full bg-[var(--color-accent-3)] text-[var(--color-accent)]">{o.marketplace}</span>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex items-center gap-1.5 text-xs`}>
                      <span className={`w-1.5 h-1.5 rounded-full ${STATUS_COLORS[o.status] || "bg-gray-400"}`} />
                      {STATUS_LABELS[o.status] || o.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right text-[var(--color-text-2)]">{o.items.length}</td>
                  <td className="px-4 py-3 text-right font-medium text-[var(--color-text)]">
                    {Math.round(o.revenueTotal).toLocaleString("ru-RU")} ₽
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {total > 20 && (
        <div className="flex items-center justify-center gap-2">
          <button onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1} className="h-9 px-3 rounded-[var(--radius-sm)] glass text-sm disabled:opacity-40">Назад</button>
          <span className="text-sm text-[var(--color-text-2)]">{page} / {Math.ceil(total / 20)}</span>
          <button onClick={() => setPage((p) => p + 1)} disabled={page >= Math.ceil(total / 20)} className="h-9 px-3 rounded-[var(--radius-sm)] glass text-sm disabled:opacity-40">Далее</button>
        </div>
      )}
    </div>
  );
}
