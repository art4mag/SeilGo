import { useState, useEffect } from "react";
import { apiGet, apiPut } from "../lib/api";
import { CheckCheck } from "lucide-react";

interface Notification {
  id: string;
  title: string;
  message: string | null;
  level: string;
  isRead: boolean;
  createdAt: string;
}

const LEVEL_STYLES: Record<string, string> = {
  CRITICAL: "bg-[var(--color-bad)]",
  IMPORTANT: "bg-[var(--color-warn)]",
  INFO: "bg-[var(--color-info)]",
  SUCCESS: "bg-[var(--color-ok)]",
};

export function Notifications() {
  const [items, setItems] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("");

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams();
    params.set("limit", "100");
    if (filter) params.set("level", filter);

    apiGet<{ data: Notification[] }>(`/notifications?${params}`)
      .then((r) => setItems(r.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [filter]);

  const markRead = async (id: string) => {
    await apiPut(`/notifications/${id}/read`, {});
    setItems((prev) => prev.map((n) => (n.id === id ? { ...n, isRead: true } : n)));
  };

  const markAllRead = async () => {
    await apiPut("/notifications/read-all", {});
    setItems((prev) => prev.map((n) => ({ ...n, isRead: true })));
  };

  const unreadCount = items.filter((n) => !n.isRead).length;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold text-[var(--color-text)]">
          Уведомления {unreadCount > 0 && <span className="text-sm text-[var(--color-accent)]">({unreadCount})</span>}
        </h1>
        {unreadCount > 0 && (
          <button onClick={markAllRead} className="h-9 px-4 rounded-[var(--radius-md)] glass text-sm text-[var(--color-text-2)] hover:text-[var(--color-accent)] flex items-center gap-2 transition-colors">
            <CheckCheck size={16} /> Прочитать все
          </button>
        )}
      </div>

      <div className="flex gap-2">
        {["", "CRITICAL", "IMPORTANT", "INFO", "SUCCESS"].map((l) => (
          <button
            key={l}
            onClick={() => setFilter(l)}
            className={`h-9 px-3 rounded-[var(--radius-md)] text-xs font-medium transition-all ${
              filter === l ? "bg-[var(--color-accent)] text-white" : "glass text-[var(--color-text-2)]"
            }`}
          >
            {l || "Все"}
          </button>
        ))}
      </div>

      <div className="space-y-2">
        {loading ? (
          <div className="flex items-center justify-center h-32">
            <div className="w-6 h-6 border-2 border-[var(--color-accent)] border-t-transparent rounded-full animate-spin" />
          </div>
        ) : items.length === 0 ? (
          <div className="glass rounded-[var(--radius-lg)] p-8 text-center text-[var(--color-text-3)]">Нет уведомлений</div>
        ) : (
          items.map((n) => (
            <div
              key={n.id}
              onClick={() => !n.isRead && markRead(n.id)}
              className={`glass rounded-[var(--radius-lg)] p-4 flex items-start gap-3 cursor-pointer transition-all ${
                !n.isRead ? "border-l-2 border-l-[var(--color-accent)]" : "opacity-70"
              }`}
            >
              <div className={`w-2 h-2 rounded-full mt-1.5 flex-shrink-0 ${LEVEL_STYLES[n.level] || "bg-gray-400"}`} />
              <div className="flex-1 min-w-0">
                <h3 className={`text-sm ${!n.isRead ? "font-medium text-[var(--color-text)]" : "text-[var(--color-text-2)]"}`}>{n.title}</h3>
                {n.message && <p className="text-xs text-[var(--color-text-3)] mt-1">{n.message}</p>}
              </div>
              <span className="text-xs text-[var(--color-text-3)] flex-shrink-0">
                {new Date(n.createdAt).toLocaleDateString("ru-RU")}
              </span>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
