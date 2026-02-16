import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Sun, Moon, Menu, X } from "lucide-react";

interface HeaderProps {
  theme: "light" | "dark";
  onToggleTheme: () => void;
}

const NAV_ITEMS = [
  { label: "Возможности", href: "#features" },
  { label: "Как работает", href: "#how-it-works" },
  { label: "Тарифы", href: "#pricing" },
  { label: "Вопросы", href: "#faq" },
];

export function Header({ theme, onToggleTheme }: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="fixed top-0 inset-x-0 z-50">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-4">
        <div className="glass rounded-pill px-5 py-3 flex items-center justify-between">
          {/* Логотип */}
          <a href="#" className="flex items-center gap-2" aria-label="SeilGo — на главную">
            <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-accent to-accent-2 flex items-center justify-center">
              <span className="text-white font-bold text-sm">SG</span>
            </div>
            <span className="font-bold text-lg text-text">SeilGo</span>
          </a>

          {/* Навигация — десктоп */}
          <nav className="hidden md:flex items-center gap-1" aria-label="Основная навигация">
            {NAV_ITEMS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="px-4 py-2 rounded-pill text-sm font-medium text-text-2 transition-colors duration-160 hover:text-text hover:bg-accent-3/40"
              >
                {item.label}
              </a>
            ))}
          </nav>

          {/* Действия */}
          <div className="flex items-center gap-2">
            <button
              onClick={onToggleTheme}
              className="w-9 h-9 rounded-pill flex items-center justify-center text-text-2 hover:text-text transition-colors duration-160 hover:bg-accent-3/30"
              aria-label={theme === "light" ? "Включить тёмную тему" : "Включить светлую тему"}
            >
              {theme === "light" ? <Moon size={18} /> : <Sun size={18} />}
            </button>

            <a
              href="#pricing"
              className="hidden md:inline-flex items-center px-5 h-10 rounded-pill bg-accent text-white font-semibold text-sm transition-all duration-160 hover:brightness-110 active:scale-[0.98]"
              style={{ boxShadow: "var(--shadow-accent)" }}
            >
              Начать
            </a>

            {/* Бургер — мобильный */}
            <button
              className="md:hidden w-9 h-9 rounded-pill flex items-center justify-center text-text-2"
              onClick={() => setMobileOpen(!mobileOpen)}
              aria-label="Открыть меню"
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>

        {/* Мобильное меню */}
        <AnimatePresence>
          {mobileOpen && (
            <motion.nav
              className="md:hidden glass rounded-xl mt-2 p-4 flex flex-col gap-1"
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.16 }}
              aria-label="Мобильная навигация"
            >
              {NAV_ITEMS.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  className="px-4 py-3 rounded-lg text-sm font-medium text-text-2 hover:text-text hover:bg-accent-3/40 transition-colors"
                  onClick={() => setMobileOpen(false)}
                >
                  {item.label}
                </a>
              ))}
              <a
                href="#pricing"
                className="mt-2 flex items-center justify-center px-5 h-11 rounded-pill bg-accent text-white font-semibold text-sm"
                onClick={() => setMobileOpen(false)}
              >
                Начать бесплатно
              </a>
            </motion.nav>
          )}
        </AnimatePresence>
      </div>
    </header>
  );
}
