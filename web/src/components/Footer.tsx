export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="py-10 border-t border-[var(--glass-border)]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          {/* Логотип */}
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-accent to-accent-2 flex items-center justify-center">
              <span className="text-white font-bold text-xs">SG</span>
            </div>
            <span className="font-bold text-text">SeilGo</span>
          </div>

          {/* Ссылки */}
          <nav className="flex items-center gap-6 text-sm text-text-3" aria-label="Подвал">
            <a href="#features" className="hover:text-text transition-colors">
              Возможности
            </a>
            <a href="#pricing" className="hover:text-text transition-colors">
              Тарифы
            </a>
            <a href="#faq" className="hover:text-text transition-colors">
              Вопросы
            </a>
          </nav>

          <p className="text-xs text-text-3">&copy; {year} SeilGo</p>
        </div>
      </div>
    </footer>
  );
}
