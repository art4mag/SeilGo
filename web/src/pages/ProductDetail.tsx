import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { apiGet } from "../lib/api";
import { ArrowLeft } from "lucide-react";

interface ProductData {
  id: string;
  title: string;
  article: string | null;
  brand: string | null;
  marketplace: string;
  imageUrl: string | null;
  category: string | null;
  isActive: boolean;
  stocks: Array<{
    quantity: number;
    warehouseType: string;
    warehouseInternal: { id: string; title: string } | null;
    warehouseMarketplace: { id: string; title: string } | null;
  }>;
  costInputs: Array<{
    costPrice: number;
    packing: number;
    deliveryToInternal: number;
    otherCosts: number;
  }>;
  unitEconomicsCache: Array<{
    price: number;
    marketplaceFees: number;
    logistics: number;
    storage: number;
    adSpendUnit: number;
    costPrice: number;
    taxAmount: number;
    profitNet: number;
    marginPercent: number | null;
    roiPercent: number | null;
    warehouseMarketplace: { id: string; title: string } | null;
  }>;
  ordersCount: number;
}

export function ProductDetail() {
  const { id } = useParams<{ id: string }>();
  const [product, setProduct] = useState<ProductData | null>(null);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<"summary" | "stocks" | "ue">("summary");

  useEffect(() => {
    if (!id) return;
    apiGet<{ data: ProductData }>(`/products/${id}`)
      .then((res) => setProduct(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-2 border-[var(--color-accent)] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="glass rounded-[var(--radius-lg)] p-8 text-center text-[var(--color-text-3)]">
        Товар не найден
      </div>
    );
  }

  const tabs = [
    { key: "summary", label: "Сводка" },
    { key: "stocks", label: "Остатки" },
    { key: "ue", label: "Юнит-экономика" },
  ] as const;

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <Link to="/products" className="text-[var(--color-text-3)] hover:text-[var(--color-accent)] transition-colors">
          <ArrowLeft size={20} />
        </Link>
        <h1 className="text-xl font-bold text-[var(--color-text)]">{product.title}</h1>
        <span className="text-xs px-2 py-0.5 rounded-full bg-[var(--color-accent-3)] text-[var(--color-accent)]">{product.marketplace}</span>
      </div>

      <div className="flex gap-2">
        {tabs.map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`h-9 px-4 rounded-[var(--radius-md)] text-sm font-medium transition-all ${
              tab === t.key ? "bg-[var(--color-accent)] text-white" : "glass text-[var(--color-text-2)]"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === "summary" && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="glass rounded-[var(--radius-lg)] p-4 space-y-3">
            <h3 className="text-sm font-medium text-[var(--color-text-2)]">Информация</h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between"><span className="text-[var(--color-text-3)]">Артикул</span><span>{product.article || "—"}</span></div>
              <div className="flex justify-between"><span className="text-[var(--color-text-3)]">Бренд</span><span>{product.brand || "—"}</span></div>
              <div className="flex justify-between"><span className="text-[var(--color-text-3)]">Категория</span><span>{product.category || "—"}</span></div>
              <div className="flex justify-between"><span className="text-[var(--color-text-3)]">Заказов</span><span>{product.ordersCount}</span></div>
              <div className="flex justify-between"><span className="text-[var(--color-text-3)]">Статус</span><span className={product.isActive ? "text-[var(--color-ok)]" : "text-[var(--color-bad)]"}>{product.isActive ? "Активен" : "Неактивен"}</span></div>
            </div>
          </div>
          <div className="glass rounded-[var(--radius-lg)] p-4 space-y-3">
            <h3 className="text-sm font-medium text-[var(--color-text-2)]">Себестоимость</h3>
            {product.costInputs.length === 0 ? (
              <p className="text-sm text-[var(--color-text-3)]">Не задана</p>
            ) : (
              product.costInputs.map((ci, i) => (
                <div key={i} className="space-y-1 text-sm">
                  <div className="flex justify-between"><span className="text-[var(--color-text-3)]">Закупка</span><span>{ci.costPrice} ₽</span></div>
                  <div className="flex justify-between"><span className="text-[var(--color-text-3)]">Упаковка</span><span>{ci.packing} ₽</span></div>
                  <div className="flex justify-between"><span className="text-[var(--color-text-3)]">Доставка</span><span>{ci.deliveryToInternal} ₽</span></div>
                  <div className="flex justify-between"><span className="text-[var(--color-text-3)]">Прочее</span><span>{ci.otherCosts} ₽</span></div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {tab === "stocks" && (
        <div className="glass rounded-[var(--radius-lg)] overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[var(--glass-border-2)] text-[var(--color-text-3)] text-left">
                <th className="px-4 py-3 font-medium">Склад</th>
                <th className="px-4 py-3 font-medium">Тип</th>
                <th className="px-4 py-3 font-medium text-right">Количество</th>
              </tr>
            </thead>
            <tbody>
              {product.stocks.map((s, i) => (
                <tr key={i} className="border-b border-[var(--glass-border-2)] last:border-0">
                  <td className="px-4 py-3 text-[var(--color-text)]">{s.warehouseInternal?.title || s.warehouseMarketplace?.title || "—"}</td>
                  <td className="px-4 py-3 text-[var(--color-text-2)]">{s.warehouseType === "INTERNAL" ? "Собственный" : "Маркетплейс"}</td>
                  <td className="px-4 py-3 text-right text-[var(--color-text)]">{s.quantity}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === "ue" && (
        <div className="space-y-3">
          {product.unitEconomicsCache.length === 0 ? (
            <div className="glass rounded-[var(--radius-lg)] p-8 text-center text-[var(--color-text-3)]">Нет данных юнит-экономики</div>
          ) : (
            product.unitEconomicsCache.map((ue, i) => (
              <div key={i} className="glass rounded-[var(--radius-lg)] p-4 space-y-2">
                <div className="text-sm font-medium text-[var(--color-text-2)]">{ue.warehouseMarketplace?.title || "Общая"}</div>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
                  <div><span className="text-[var(--color-text-3)] block">Цена</span><span className="font-medium">{ue.price} ₽</span></div>
                  <div><span className="text-[var(--color-text-3)] block">Комиссия</span><span>{ue.marketplaceFees} ₽</span></div>
                  <div><span className="text-[var(--color-text-3)] block">Логистика</span><span>{ue.logistics} ₽</span></div>
                  <div><span className="text-[var(--color-text-3)] block">Хранение</span><span>{ue.storage} ₽</span></div>
                  <div><span className="text-[var(--color-text-3)] block">Реклама</span><span>{ue.adSpendUnit} ₽</span></div>
                  <div><span className="text-[var(--color-text-3)] block">Себест.</span><span>{ue.costPrice} ₽</span></div>
                  <div><span className="text-[var(--color-text-3)] block">Налог</span><span>{ue.taxAmount} ₽</span></div>
                  <div>
                    <span className="text-[var(--color-text-3)] block">Прибыль</span>
                    <span className={`font-bold ${ue.profitNet > 0 ? "text-[var(--color-ok)]" : "text-[var(--color-bad)]"}`}>{ue.profitNet} ₽</span>
                  </div>
                </div>
                <div className="flex gap-4 text-sm pt-2 border-t border-[var(--glass-border-2)]">
                  <span>Маржа: <b className={ue.marginPercent && ue.marginPercent > 0 ? "text-[var(--color-ok)]" : "text-[var(--color-bad)]"}>{ue.marginPercent ?? "—"}%</b></span>
                  <span>ROI: <b>{ue.roiPercent ?? "—"}%</b></span>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
