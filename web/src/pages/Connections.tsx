import { useState, useEffect } from "react";
import { apiGet, apiPost, apiDelete } from "../lib/api";
import { Plus, RefreshCw, Trash2, Zap } from "lucide-react";

interface Connection {
  id: string;
  marketplace: string;
  status: string;
  createdAt: string;
  _count: { units: number; warehousesMarketplace: number };
}

const MP_LABELS: Record<string, string> = { WB: "Wildberries", OZON: "Ozon", YM: "Яндекс Маркет" };
const STATUS_LABELS: Record<string, string> = {
  NOT_CONNECTED: "Не подключен",
  CONNECTED: "Подключен",
  ERROR: "Ошибка",
  SYNCING: "Синхронизация",
};

export function Connections() {
  const [conns, setConns] = useState<Connection[]>([]);
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);
  const [newMp, setNewMp] = useState("");

  const load = () => {
    setLoading(true);
    apiGet<{ data: Connection[] }>("/connections")
      .then((r) => setConns(r.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const addConnection = async () => {
    if (!newMp) return;
    try {
      await apiPost("/connections", { marketplace: newMp });
      setAdding(false);
      setNewMp("");
      load();
    } catch { /* */ }
  };

  const testConnection = async (id: string) => {
    await apiPost(`/connections/${id}/test`, {});
    load();
  };

  const syncConnection = async (id: string) => {
    await apiPost(`/connections/${id}/sync`, {});
    load();
  };

  const removeConnection = async (id: string) => {
    await apiDelete(`/connections/${id}`);
    load();
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold text-[var(--color-text)]">Подключения</h1>
        <button
          onClick={() => setAdding(true)}
          className="h-9 px-4 rounded-[var(--radius-md)] bg-[var(--color-accent)] text-white text-sm font-medium flex items-center gap-2 hover:brightness-110 transition-all"
        >
          <Plus size={16} /> Добавить
        </button>
      </div>

      {adding && (
        <div className="glass rounded-[var(--radius-lg)] p-4 flex items-center gap-3">
          <select
            value={newMp}
            onChange={(e) => setNewMp(e.target.value)}
            className="h-10 px-3 rounded-[var(--radius-md)] bg-[var(--glass-2)] border border-[var(--glass-border)] text-sm text-[var(--color-text)]"
          >
            <option value="">Выберите маркетплейс</option>
            <option value="WB">Wildberries</option>
            <option value="OZON">Ozon</option>
            <option value="YM">Яндекс Маркет</option>
          </select>
          <button onClick={addConnection} className="h-10 px-4 rounded-[var(--radius-md)] bg-[var(--color-accent)] text-white text-sm">Подключить</button>
          <button onClick={() => setAdding(false)} className="h-10 px-4 rounded-[var(--radius-md)] glass text-sm text-[var(--color-text-2)]">Отмена</button>
        </div>
      )}

      {loading ? (
        <div className="flex items-center justify-center h-32">
          <div className="w-6 h-6 border-2 border-[var(--color-accent)] border-t-transparent rounded-full animate-spin" />
        </div>
      ) : conns.length === 0 ? (
        <div className="glass rounded-[var(--radius-lg)] p-8 text-center text-[var(--color-text-3)]">
          Нет подключений. Добавьте маркетплейс для начала работы.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {conns.map((c) => (
            <div key={c.id} className="glass rounded-[var(--radius-lg)] p-4 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-medium text-[var(--color-text)]">{MP_LABELS[c.marketplace] || c.marketplace}</h3>
                <span className={`text-xs px-2 py-0.5 rounded-full ${
                  c.status === "CONNECTED" ? "bg-[rgba(24,160,88,0.15)] text-[var(--color-ok)]" :
                  c.status === "ERROR" ? "bg-[rgba(208,48,80,0.15)] text-[var(--color-bad)]" :
                  "bg-[var(--color-accent-3)] text-[var(--color-accent)]"
                }`}>
                  {STATUS_LABELS[c.status] || c.status}
                </span>
              </div>
              <div className="text-sm text-[var(--color-text-3)] space-y-1">
                <p>Юнитов: {c._count.units}</p>
                <p>Складов МП: {c._count.warehousesMarketplace}</p>
              </div>
              <div className="flex gap-2">
                <button onClick={() => testConnection(c.id)} title="Тест" className="w-8 h-8 rounded-[var(--radius-sm)] glass flex items-center justify-center text-[var(--color-text-3)] hover:text-[var(--color-accent)]"><Zap size={14} /></button>
                <button onClick={() => syncConnection(c.id)} title="Синхронизация" className="w-8 h-8 rounded-[var(--radius-sm)] glass flex items-center justify-center text-[var(--color-text-3)] hover:text-[var(--color-accent)]"><RefreshCw size={14} /></button>
                <button onClick={() => removeConnection(c.id)} title="Удалить" className="w-8 h-8 rounded-[var(--radius-sm)] glass flex items-center justify-center text-[var(--color-text-3)] hover:text-[var(--color-bad)] ml-auto"><Trash2 size={14} /></button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
