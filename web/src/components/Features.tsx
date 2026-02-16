import {
  BarChart3,
  ShoppingCart,
  Wallet,
  Package,
  Bell,
  Shield,
} from "lucide-react";
import { GlassCard } from "./GlassCard";
import { SectionReveal } from "./SectionReveal";

const FEATURES = [
  {
    icon: BarChart3,
    title: "Единый дашборд",
    desc: "Выручка, заказы, маржа и ROAS по всем маркетплейсам в реальном времени.",
  },
  {
    icon: ShoppingCart,
    title: "Управление заказами",
    desc: "Все заказы Wildberries, Ozon и Яндекс Маркет в одной таблице с фильтрами.",
  },
  {
    icon: Wallet,
    title: "Финансовая аналитика",
    desc: "Юнит-экономика, комиссии, логистика — точные расчёты по каждому товару.",
  },
  {
    icon: Package,
    title: "Остатки и поставки",
    desc: "Контроль остатков на складах маркетплейсов, планирование поставок.",
  },
  {
    icon: Bell,
    title: "Уведомления и риски",
    desc: "Предупреждения об изменении цены, заканчивающемся стоке и аномалиях.",
  },
  {
    icon: Shield,
    title: "Безопасность данных",
    desc: "Все API-ключи зашифрованы. Разделение ролей и прав доступа в команде.",
  },
];

export function Features() {
  return (
    <SectionReveal className="py-20 md:py-28" id="features">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-14">
          <h2 className="text-3xl md:text-4xl font-bold text-text">Всё для продавца</h2>
          <p className="mt-4 text-text-2 text-base leading-relaxed">
            Объединяем данные с Wildberries, Ozon и Яндекс Маркет в удобный интерфейс с
            продвинутой аналитикой.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {FEATURES.map((f, i) => (
            <GlassCard key={f.title} className="flex flex-col gap-3">
              <div className="w-11 h-11 rounded-lg bg-accent-3/50 flex items-center justify-center text-accent">
                <f.icon size={22} aria-hidden="true" />
              </div>
              <h3 className="text-base font-bold text-text">{f.title}</h3>
              <p className="text-sm text-text-2 leading-relaxed">{f.desc}</p>
              {/* скрытый индекс для stagger-анимации */}
              <span className="sr-only">Функция {i + 1}</span>
            </GlassCard>
          ))}
        </div>
      </div>
    </SectionReveal>
  );
}
