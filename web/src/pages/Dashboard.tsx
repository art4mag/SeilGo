import { useState, useEffect } from "react";
import { apiGet } from "../lib/api";
import {
  TrendingUp,
  ShoppingCart,
  DollarSign,
  Percent,
  Package,
  Megaphone,
  AlertTriangle,
  BarChart3,
} from "lucide-react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

interface DashboardData {
  kpi: {
    revenue: number;
    ordersCount: number;
    profit: number;
    marginPercent: number;
    stocksTotal: number;
    adSpend: number;
    drr: number;
    warningsCount: number;
  };
  chart: Array<{ day: string; revenue: number; count: number }>;
  events: Array<{
    id: string;
    title: string;
    level: string;
    createdAt: string;
  }>;
}

const KPI_CONFIG = [
  { key: "revenue", label: "Выручка", icon: TrendingUp, format: "currency" },
  { key: "ordersCount", label: "Заказы", icon: ShoppingCart, format: "number" },
  { key: "profit", label: "Прибыль", icon: DollarSign, format: "currency" },
  { key: "marginPercent", label: "Маржа", icon: Percent, format: "percent" },
  { key: "stocksTotal", label: "Остатки", icon: Package, format: "number" },
  { key: "adSpend", label: "Реклама", icon: Megaphone, format: "currency" },
  { key: "drr", label: "ДРР", icon: BarChart3, format: "percent" },
  {
    key: "warningsCount",
    label: "Предупреждения",
    icon: AlertTriangle,
    format: "number",
  },
] as const;

function formatValue(value: number, format: string) {
  if (format === "currency")
    return `${Math.round(value).toLocaleString("ru-RU")} ₽`;
  if (format === "percent") return `${value}%`;
  return value.toLocaleString("ru-RU");
}

export function Dashboard() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiGet<DashboardData>("/dashboard")
      .then(setData)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-2 border-[var(--color-accent)] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!data) {
    return (
      <div className="glass rounded-[var(--radius-lg)] p-8 text-center text-[var(--color-text-3)]">
        Не удалось загрузить данные. Проверьте подключение к серверу.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold text-[var(--color-text)]">Главная</h1>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {KPI_CONFIG.map((kpi) => {
          const value = data.kpi[kpi.key as keyof typeof data.kpi];
          return (
            <div key={kpi.key} className="glass rounded-[var(--radius-lg)] p-4">
              <div className="flex items-center gap-2 mb-2">
                <div className="w-8 h-8 rounded-[var(--radius-sm)] bg-[var(--color-accent-3)] flex items-center justify-center">
                  <kpi.icon
                    size={16}
                    className="text-[var(--color-accent)]"
                  />
                </div>
                <span className="text-xs text-[var(--color-text-3)]">
                  {kpi.label}
                </span>
              </div>
              <div className="text-lg font-bold text-[var(--color-text)]">
                {formatValue(value, kpi.format)}
              </div>
            </div>
          );
        })}
      </div>

      <div className="glass rounded-[var(--radius-lg)] p-4">
        <h2 className="text-sm font-medium text-[var(--color-text-2)] mb-4">
          Выручка за 30 дней
        </h2>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data.chart}>
              <defs>
                <linearGradient id="revenueGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop
                    offset="0%"
                    stopColor="var(--color-accent)"
                    stopOpacity={0.3}
                  />
                  <stop
                    offset="100%"
                    stopColor="var(--color-accent)"
                    stopOpacity={0}
                  />
                </linearGradient>
              </defs>
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="var(--glass-border)"
              />
              <XAxis
                dataKey="day"
                tickFormatter={(v) =>
                  new Date(v).toLocaleDateString("ru-RU", {
                    day: "numeric",
                    month: "short",
                  })
                }
                tick={{ fontSize: 11, fill: "var(--color-text-3)" }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                tickFormatter={(v) => `${(v / 1000).toFixed(0)}к`}
                tick={{ fontSize: 11, fill: "var(--color-text-3)" }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                contentStyle={{
                  background: "var(--glass-1)",
                  border: "1px solid var(--glass-border)",
                  borderRadius: "var(--radius-sm)",
                  backdropFilter: "blur(12px)",
                }}
                labelFormatter={(v) => new Date(v).toLocaleDateString("ru-RU")}
                formatter={(value) => [
                  `${Number(value).toLocaleString("ru-RU")} ₽`,
                  "Выручка",
                ]}
              />
              <Area
                type="monotone"
                dataKey="revenue"
                stroke="var(--color-accent)"
                strokeWidth={2}
                fill="url(#revenueGrad)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="glass rounded-[var(--radius-lg)] p-4">
        <h2 className="text-sm font-medium text-[var(--color-text-2)] mb-3">
          Последние события
        </h2>
        <div className="space-y-2">
          {data.events.length === 0 ? (
            <p className="text-sm text-[var(--color-text-3)]">Нет событий</p>
          ) : (
            data.events.map((ev) => (
              <div
                key={ev.id}
                className="flex items-center gap-3 py-2 border-b border-[var(--glass-border-2)] last:border-0"
              >
                <div
                  className={`w-2 h-2 rounded-full ${
                    ev.level === "CRITICAL"
                      ? "bg-[var(--color-bad)]"
                      : ev.level === "IMPORTANT"
                        ? "bg-[var(--color-warn)]"
                        : "bg-[var(--color-info)]"
                  }`}
                />
                <span className="text-sm text-[var(--color-text)] flex-1">
                  {ev.title}
                </span>
                <span className="text-xs text-[var(--color-text-3)]">
                  {new Date(ev.createdAt).toLocaleDateString("ru-RU")}
                </span>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
