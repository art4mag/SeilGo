import { motion } from "framer-motion";
import { ArrowRight, BarChart3, TrendingUp, ShoppingBag } from "lucide-react";

export function Hero() {
  return (
    <section className="relative pt-32 pb-20 md:pt-40 md:pb-28 overflow-hidden">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto">
          {/* Бейдж */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
          >
            <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-pill text-xs font-semibold bg-accent-3/60 text-accent">
              <span className="w-1.5 h-1.5 rounded-full bg-accent animate-pulse" />
              Аналитика маркетплейсов
            </span>
          </motion.div>

          {/* Заголовок */}
          <motion.h1
            className="mt-6 text-4xl sm:text-5xl md:text-[3.5rem] font-bold leading-tight tracking-tight text-text"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            Управляйте продажами
            <br />
            на{" "}
            <span className="bg-gradient-to-r from-accent to-accent-2 bg-clip-text text-transparent">
              всех маркетплейсах
            </span>
          </motion.h1>

          {/* Описание */}
          <motion.p
            className="mt-5 text-lg text-text-2 max-w-xl mx-auto leading-relaxed"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.35 }}
          >
            Wildberries, Ozon, Яндекс Маркет — вся аналитика, заказы и финансы в одном окне.
            Принимайте решения на основе данных.
          </motion.p>

          {/* Кнопки */}
          <motion.div
            className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.5 }}
          >
            <a
              href="#pricing"
              className="inline-flex items-center gap-2 px-7 h-12 rounded-pill bg-accent text-white font-semibold text-base transition-all duration-160 hover:brightness-110 active:scale-[0.98]"
              style={{ boxShadow: "var(--shadow-accent)" }}
            >
              Попробовать бесплатно
              <ArrowRight size={18} />
            </a>
            <a
              href="#how-it-works"
              className="glass inline-flex items-center gap-2 px-7 h-12 rounded-pill font-semibold text-base text-text transition-all duration-160 hover:brightness-105 active:scale-[0.98]"
            >
              Как это работает
            </a>
          </motion.div>
        </div>

        {/* Карточки-превью */}
        <motion.div
          className="mt-16 grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-3xl mx-auto"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.65 }}
        >
          <HeroStat icon={<BarChart3 size={20} />} label="Выручка" value="2.4 млн ₽" delta="+12%" />
          <HeroStat icon={<ShoppingBag size={20} />} label="Заказы" value="1 240" delta="+8%" />
          <HeroStat icon={<TrendingUp size={20} />} label="Маржа" value="34%" delta="+3%" />
        </motion.div>
      </div>
    </section>
  );
}

function HeroStat({
  icon,
  label,
  value,
  delta,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  delta: string;
}) {
  return (
    <div className="glass rounded-xl p-4 flex items-center gap-3">
      <div className="w-10 h-10 rounded-lg bg-accent-3/50 flex items-center justify-center text-accent flex-shrink-0">
        {icon}
      </div>
      <div>
        <p className="text-xs text-text-3 font-medium">{label}</p>
        <p className="text-xl font-bold text-text leading-none mt-0.5">{value}</p>
      </div>
      <span className="ml-auto text-xs font-semibold text-ok">{delta}</span>
    </div>
  );
}
