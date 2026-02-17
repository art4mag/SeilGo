import { useState, useEffect } from "react";
import { apiGet, apiPost } from "../lib/api";
import { Shield, Users, Activity, Ban } from "lucide-react";

interface Overview {
  accounts: number;
  companies: number;
  orders: number;
  revenue: number;
}

interface AccountRow {
  id: string;
  email: string;
  displayName: string | null;
  status: string;
  isOwner: boolean;
  createdAt: string;
  _count: { companyRoles: number };
}

export function Owner() {
  const [tab, setTab] = useState<"overview" | "accounts" | "log">("overview");
  const [overview, setOverview] = useState<Overview | null>(null);
  const [accounts, setAccounts] = useState<AccountRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    if (tab === "overview") {
      apiGet<{ data: Overview }>("/owner/overview")
        .then((r) => setOverview(r.data))
        .catch(() => {})
        .finally(() => setLoading(false));
    } else if (tab === "accounts") {
      apiGet<{ data: AccountRow[] }>("/owner/accounts")
        .then((r) => setAccounts(r.data))
        .catch(() => {})
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, [tab]);

  const toggleBan = async (id: string, currentStatus: string) => {
    const action = currentStatus === "BANNED" ? "unban" : "ban";
    await apiPost(`/owner/accounts/${id}/${action}`, {});
    setAccounts((prev) =>
      prev.map((a) =>
        a.id === id ? { ...a, status: action === "ban" ? "BANNED" : "ACTIVE" } : a
      )
    );
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <Shield size={20} className="text-[var(--color-bad)]" />
        <h1 className="text-xl font-bold text-[var(--color-text)]">Админка</h1>
      </div>

      <div className="flex gap-2">
        {([
          { key: "overview" as const, icon: Activity, label: "Обзор" },
          { key: "accounts" as const, icon: Users, label: "Аккаунты" },
        ]).map((t) => (
          <button key={t.key} onClick={() => setTab(t.key)} className={`h-9 px-4 rounded-[var(--radius-md)] text-sm font-medium flex items-center gap-2 transition-all ${tab === t.key ? "bg-[var(--color-bad)] text-white" : "glass text-[var(--color-text-2)]"}`}>
            <t.icon size={16} /> {t.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-32">
          <div className="w-6 h-6 border-2 border-[var(--color-accent)] border-t-transparent rounded-full animate-spin" />
        </div>
      ) : tab === "overview" && overview ? (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <div className="glass rounded-[var(--radius-lg)] p-4">
            <span className="text-xs text-[var(--color-text-3)] block mb-1">Аккаунты</span>
            <span className="text-lg font-bold">{overview.accounts}</span>
          </div>
          <div className="glass rounded-[var(--radius-lg)] p-4">
            <span className="text-xs text-[var(--color-text-3)] block mb-1">Компании</span>
            <span className="text-lg font-bold">{overview.companies}</span>
          </div>
          <div className="glass rounded-[var(--radius-lg)] p-4">
            <span className="text-xs text-[var(--color-text-3)] block mb-1">Заказов</span>
            <span className="text-lg font-bold">{overview.orders}</span>
          </div>
          <div className="glass rounded-[var(--radius-lg)] p-4">
            <span className="text-xs text-[var(--color-text-3)] block mb-1">Выручка</span>
            <span className="text-lg font-bold">{Math.round(overview.revenue).toLocaleString("ru-RU")} ₽</span>
          </div>
        </div>
      ) : tab === "accounts" ? (
        <div className="glass rounded-[var(--radius-lg)] overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[var(--glass-border-2)] text-[var(--color-text-3)] text-left">
                <th className="px-4 py-3 font-medium">Email</th>
                <th className="px-4 py-3 font-medium">Имя</th>
                <th className="px-4 py-3 font-medium">Статус</th>
                <th className="px-4 py-3 font-medium text-right">Компаний</th>
                <th className="px-4 py-3 font-medium">Дата</th>
                <th className="px-4 py-3 font-medium" />
              </tr>
            </thead>
            <tbody>
              {accounts.map((a) => (
                <tr key={a.id} className="border-b border-[var(--glass-border-2)] last:border-0">
                  <td className="px-4 py-3 text-[var(--color-text)]">{a.email}</td>
                  <td className="px-4 py-3 text-[var(--color-text-2)]">{a.displayName || "—"}</td>
                  <td className="px-4 py-3">
                    <span className={`text-xs px-2 py-0.5 rounded-full ${a.status === "BANNED" ? "bg-[rgba(208,48,80,0.15)] text-[var(--color-bad)]" : "bg-[rgba(24,160,88,0.15)] text-[var(--color-ok)]"}`}>
                      {a.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">{a._count.companyRoles}</td>
                  <td className="px-4 py-3 text-[var(--color-text-3)]">{new Date(a.createdAt).toLocaleDateString("ru-RU")}</td>
                  <td className="px-4 py-3">
                    {!a.isOwner && (
                      <button onClick={() => toggleBan(a.id, a.status)} className={`w-8 h-8 rounded-[var(--radius-sm)] flex items-center justify-center transition-colors ${a.status === "BANNED" ? "text-[var(--color-ok)] hover:bg-[rgba(24,160,88,0.15)]" : "text-[var(--color-bad)] hover:bg-[rgba(208,48,80,0.15)]"}`} title={a.status === "BANNED" ? "Разблокировать" : "Заблокировать"}>
                        <Ban size={14} />
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}
    </div>
  );
}
