import { Link, Settings, BarChart3 } from "lucide-react";
import { SectionReveal } from "./SectionReveal";

const STEPS = [
  {
    icon: Link,
    num: "01",
    title: "Подключите маркетплейс",
    desc: "Добавьте API-ключи Wildberries, Ozon или Яндекс Маркет. Занимает 2 минуты.",
  },
  {
    icon: Settings,
    num: "02",
    title: "Настройте под себя",
    desc: "Выберите метрики, настройте уведомления и роли для вашей команды.",
  },
  {
    icon: BarChart3,
    num: "03",
    title: "Анализируйте и растите",
    desc: "Отслеживайте динамику, находите точки роста и принимайте решения быстрее.",
  },
];

export function HowItWorks() {
  return (
    <SectionReveal className="py-20 md:py-28 bg-bg-soft/50" id="how-it-works">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-14">
          <h2 className="text-3xl md:text-4xl font-bold text-text">Как это работает</h2>
          <p className="mt-4 text-text-2 text-base leading-relaxed">
            Три простых шага — и вы видите полную картину продаж.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-4xl mx-auto">
          {STEPS.map((s) => (
            <div key={s.num} className="flex flex-col items-center text-center">
              <div className="relative mb-5">
                <div className="glass w-16 h-16 rounded-xl flex items-center justify-center">
                  <s.icon size={28} className="text-accent" aria-hidden="true" />
                </div>
                <span className="absolute -top-2 -right-2 w-7 h-7 rounded-full bg-accent text-white text-xs font-bold flex items-center justify-center">
                  {s.num}
                </span>
              </div>
              <h3 className="text-base font-bold text-text mb-2">{s.title}</h3>
              <p className="text-sm text-text-2 leading-relaxed max-w-xs">{s.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </SectionReveal>
  );
}
