import { Check } from "lucide-react";
import { GlassCard } from "./GlassCard";
import { SectionReveal } from "./SectionReveal";

interface Plan {
  name: string;
  price: string;
  period: string;
  desc: string;
  features: string[];
  accent?: boolean;
}

const PLANS: Plan[] = [
  {
    name: "Старт",
    price: "0 ₽",
    period: "навсегда",
    desc: "Для тех, кто только начинает продавать.",
    features: [
      "1 маркетплейс",
      "До 50 товаров",
      "Базовый дашборд",
      "Обновление раз в час",
    ],
  },
  {
    name: "Бизнес",
    price: "2 990 ₽",
    period: "/ мес",
    desc: "Для растущего бизнеса с несколькими площадками.",
    features: [
      "Все маркетплейсы",
      "До 500 товаров",
      "Полная аналитика",
      "Уведомления и риски",
      "3 пользователя",
    ],
    accent: true,
  },
  {
    name: "Про",
    price: "7 990 ₽",
    period: "/ мес",
    desc: "Для команд с большим объёмом продаж.",
    features: [
      "Все маркетплейсы",
      "Без ограничений товаров",
      "Расширенные отчёты",
      "Приоритетная поддержка",
      "До 10 пользователей",
      "API-доступ",
    ],
  },
];

export function Pricing() {
  return (
    <SectionReveal className="py-20 md:py-28" id="pricing">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-14">
          <h2 className="text-3xl md:text-4xl font-bold text-text">Тарифы</h2>
          <p className="mt-4 text-text-2 text-base leading-relaxed">
            Начните бесплатно. Переходите на платный тариф, когда будете готовы.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 max-w-5xl mx-auto">
          {PLANS.map((plan) => (
            <GlassCard
              key={plan.name}
              className={`flex flex-col ${plan.accent ? "ring-2 ring-accent/40" : ""}`}
            >
              <h3 className="text-lg font-bold text-text">{plan.name}</h3>
              <p className="text-sm text-text-3 mt-1">{plan.desc}</p>

              <div className="mt-5 flex items-baseline gap-1">
                <span className="text-3xl font-bold text-text">{plan.price}</span>
                <span className="text-sm text-text-3">{plan.period}</span>
              </div>

              <ul className="mt-6 flex flex-col gap-2.5 flex-1" role="list">
                {plan.features.map((f) => (
                  <li key={f} className="flex items-start gap-2 text-sm text-text-2">
                    <Check size={16} className="text-ok mt-0.5 flex-shrink-0" aria-hidden="true" />
                    {f}
                  </li>
                ))}
              </ul>

              <button
                className={`mt-6 w-full h-11 rounded-pill font-semibold text-sm transition-all duration-160 active:scale-[0.98] ${
                  plan.accent
                    ? "bg-accent text-white hover:brightness-110"
                    : "glass text-text hover:brightness-105"
                }`}
                style={plan.accent ? { boxShadow: "var(--shadow-accent)" } : undefined}
              >
                {plan.price === "0 ₽" ? "Начать бесплатно" : "Выбрать тариф"}
              </button>
            </GlassCard>
          ))}
        </div>
      </div>
    </SectionReveal>
  );
}
