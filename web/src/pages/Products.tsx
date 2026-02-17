import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { apiGet } from "../lib/api";
import { Search, ExternalLink } from "lucide-react";

interface Product {
  id: string;
  title: string;
  article: string | null;
  brand: string | null;
  marketplace: string;
  imageUrl: string | null;
  isActive: boolean;
  stockTotal: number;
  unitEconomics: {
    price: number;
    profitNet: number;
    marginPercent: number | null;
    roiPercent: number | null;
  } | null;
}

const MP_LABELS: Record<string, string> = { WB: "Wildberries", OZON: "Ozon", YM: "Яндекс Маркет" };

export function Products() {
  const [products, setProducts] = useState<Product[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [mp, setMp] = useState<string>("");
  const [page, setPage] = useState(1);

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams();
    params.set("page", String(page));
    params.set("limit", "20");
    if (search) params.set("search", search);
    if (mp) params.set("marketplace", mp);

    apiGet<{ data: Product[]; total: number }>(`/products?${params}`)
      .then((res) => {
        setProducts(res.data);
        setTotal(res.total);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [page, search, mp]);

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold text-[var(--color-text)]">Товары</h1>

      <div className="flex items-center gap-3 flex-wrap">
        <div className="relative flex-1 min-w-[200px]">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--color-text-3)]" />
          <input
            type="text"
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            placeholder="Поиск по названию, артикулу..."
            className="w-full h-10 pl-9 pr-3 rounded-[var(--radius-md)] bg-[var(--glass-2)] border border-[var(--glass-border)] text-sm text-[var(--color-text)] placeholder:text-[var(--color-text-3)] focus:outline-none focus:border-[var(--color-accent)] transition-colors"
          />
        </div>
        {["", "WB", "OZON", "YM"].map((val) => (
          <button
            key={val}
            onClick={() => { setMp(val); setPage(1); }}
            className={`h-10 px-4 rounded-[var(--radius-md)] text-sm font-medium transition-all ${
              mp === val
                ? "bg-[var(--color-accent)] text-white"
                : "glass text-[var(--color-text-2)] hover:text-[var(--color-accent)]"
            }`}
          >
            {val ? MP_LABELS[val] : "Все"}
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
                <th className="px-4 py-3 font-medium">Товар</th>
                <th className="px-4 py-3 font-medium">Артикул</th>
                <th className="px-4 py-3 font-medium">МП</th>
                <th className="px-4 py-3 font-medium text-right">Остатки</th>
                <th className="px-4 py-3 font-medium text-right">Маржа</th>
                <th className="px-4 py-3 font-medium text-right">Прибыль</th>
                <th className="px-4 py-3 font-medium" />
              </tr>
            </thead>
            <tbody>
              {products.map((p) => (
                <tr key={p.id} className="border-b border-[var(--glass-border-2)] last:border-0 hover:bg-[var(--color-accent-3)] transition-colors">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      {p.imageUrl ? (
                        <img src={p.imageUrl} alt="" className="w-8 h-8 rounded-[var(--radius-sm)] object-cover" />
                      ) : (
                        <div className="w-8 h-8 rounded-[var(--radius-sm)] bg-[var(--glass-2)] flex items-center justify-center text-[var(--color-text-3)] text-xs">—</div>
                      )}
                      <span className="text-[var(--color-text)] font-medium max-w-[200px] truncate">{p.title}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-[var(--color-text-2)]">{p.article || "—"}</td>
                  <td className="px-4 py-3">
                    <span className="text-xs px-2 py-0.5 rounded-full bg-[var(--color-accent-3)] text-[var(--color-accent)]">
                      {p.marketplace}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right text-[var(--color-text)]">{p.stockTotal}</td>
                  <td className="px-4 py-3 text-right">
                    {p.unitEconomics?.marginPercent != null ? (
                      <span className={p.unitEconomics.marginPercent > 0 ? "text-[var(--color-ok)]" : "text-[var(--color-bad)]"}>
                        {p.unitEconomics.marginPercent}%
                      </span>
                    ) : "—"}
                  </td>
                  <td className="px-4 py-3 text-right">
                    {p.unitEconomics ? (
                      <span className={p.unitEconomics.profitNet > 0 ? "text-[var(--color-ok)]" : "text-[var(--color-bad)]"}>
                        {Math.round(p.unitEconomics.profitNet).toLocaleString("ru-RU")} ₽
                      </span>
                    ) : "—"}
                  </td>
                  <td className="px-4 py-3">
                    <Link to={`/products/${p.id}`} className="text-[var(--color-accent)] hover:brightness-110">
                      <ExternalLink size={16} />
                    </Link>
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
