import { ChevronDown, Search, Sun, Moon } from "lucide-react";
import { useTheme } from "../hooks/useTheme";
import { useAuth } from "../lib/auth";
import { useAppContext } from "../lib/context";

export function TopBar() {
  const { theme, toggle } = useTheme();
  const { account, logout } = useAuth();
  const { companyId, setCompanyId } = useAppContext();

  const companies = account?.companyRoles?.map((r) => r.company) || [];
  const currentCompany = companies.find((c) => c.id === companyId);

  return (
    <header className="h-14 glass rounded-[var(--radius-lg)] flex items-center px-4 gap-3">
      <div className="relative group">
        <button className="flex items-center gap-2 text-sm font-medium text-[var(--color-text)] hover:text-[var(--color-accent)] transition-colors">
          <span className="max-w-[180px] truncate">
            {currentCompany?.title || "Выберите компанию"}
          </span>
          <ChevronDown size={16} className="text-[var(--color-text-3)]" />
        </button>
        <div className="absolute top-full left-0 mt-2 w-60 glass rounded-[var(--radius-md)] p-2 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50">
          {companies.map((c) => (
            <button
              key={c.id}
              onClick={() => setCompanyId(c.id)}
              className={`w-full text-left px-3 py-2 rounded-[var(--radius-sm)] text-sm transition-colors ${
                c.id === companyId
                  ? "bg-[var(--color-accent-3)] text-[var(--color-accent)]"
                  : "text-[var(--color-text-2)] hover:bg-[var(--color-accent-3)]"
              }`}
            >
              {c.title}
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1" />

      <div className="relative">
        <Search
          size={16}
          className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--color-text-3)]"
        />
        <input
          type="text"
          placeholder="Поиск..."
          className="h-9 w-52 pl-9 pr-3 rounded-[var(--radius-pill)] bg-[var(--glass-2)] border border-[var(--glass-border)] text-sm text-[var(--color-text)] placeholder:text-[var(--color-text-3)] focus:outline-none focus:border-[var(--color-accent)] transition-colors"
        />
      </div>

      <button
        onClick={toggle}
        className="w-9 h-9 rounded-[var(--radius-sm)] flex items-center justify-center text-[var(--color-text-2)] hover:text-[var(--color-accent)] hover:bg-[var(--color-accent-3)] transition-all"
        title={theme === "dark" ? "Светлая тема" : "Тёмная тема"}
      >
        {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
      </button>

      <div className="flex items-center gap-2">
        <div className="w-8 h-8 rounded-full bg-[var(--color-accent-3)] flex items-center justify-center text-xs font-bold text-[var(--color-accent)]">
          {account?.displayName?.[0]?.toUpperCase() ||
            account?.email?.[0]?.toUpperCase() ||
            "?"}
        </div>
        <button
          onClick={logout}
          className="text-xs text-[var(--color-text-3)] hover:text-[var(--color-bad)] transition-colors"
        >
          Выход
        </button>
      </div>
    </header>
  );
}
