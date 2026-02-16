import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { SectionReveal } from "./SectionReveal";

const FAQ_ITEMS = [
  {
    q: "Какие маркетплейсы поддерживаются?",
    a: "На старте — Wildberries, Ozon и Яндекс Маркет. В планах подключение других площадок.",
  },
  {
    q: "Как подключить свой магазин?",
    a: "Нужно создать API-ключ в личном кабинете маркетплейса и ввести его в настройках SeilGo. Подробная инструкция — в документации.",
  },
  {
    q: "Мои данные в безопасности?",
    a: "Да. API-ключи хранятся в зашифрованном виде. Доступ разделён по ролям. Мы не передаём данные третьим лицам.",
  },
  {
    q: "Можно ли отменить подписку?",
    a: "Да, подписку можно отменить в любой момент. До конца оплаченного периода все функции сохраняются.",
  },
  {
    q: "Как часто обновляются данные?",
    a: "На бесплатном тарифе — раз в час. На платных тарифах — каждые 15 минут. Мы строго соблюдаем лимиты API маркетплейсов.",
  },
];

export function Faq() {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  return (
    <SectionReveal className="py-20 md:py-28 bg-bg-soft/50" id="faq">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-14">
          <h2 className="text-3xl md:text-4xl font-bold text-text">Частые вопросы</h2>
        </div>

        <div className="flex flex-col gap-3" role="list">
          {FAQ_ITEMS.map((item, i) => {
            const isOpen = openIndex === i;
            return (
              <div key={i} className="glass rounded-xl overflow-hidden" role="listitem">
                <button
                  className="w-full flex items-center justify-between px-5 py-4 text-left text-sm font-semibold text-text transition-colors hover:text-accent"
                  onClick={() => setOpenIndex(isOpen ? null : i)}
                  aria-expanded={isOpen}
                >
                  {item.q}
                  <ChevronDown
                    size={18}
                    className={`text-text-3 transition-transform duration-200 flex-shrink-0 ml-4 ${
                      isOpen ? "rotate-180" : ""
                    }`}
                    aria-hidden="true"
                  />
                </button>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.2, ease: [0.2, 0.8, 0.2, 1] }}
                      className="overflow-hidden"
                    >
                      <p className="px-5 pb-4 text-sm text-text-2 leading-relaxed">{item.a}</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>
    </SectionReveal>
  );
}
