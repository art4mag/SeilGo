import { useAuth } from "../lib/auth";
import { useAppContext } from "../lib/context";

export function Settings() {
  const { account } = useAuth();
  const { companyId } = useAppContext();
  const currentCompany = account?.companyRoles?.find((r) => r.company.id === companyId);

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold text-[var(--color-text)]">Настройки</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="glass rounded-[var(--radius-lg)] p-4 space-y-3">
          <h3 className="text-sm font-medium text-[var(--color-text-2)]">Профиль</h3>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-[var(--color-text-3)]">Email</span>
              <span className="text-[var(--color-text)]">{account?.email}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[var(--color-text-3)]">Имя</span>
              <span className="text-[var(--color-text)]">{account?.displayName || "—"}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[var(--color-text-3)]">Телефон</span>
              <span className="text-[var(--color-text)]">{account?.phone || "—"}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[var(--color-text-3)]">Статус</span>
              <span className="text-[var(--color-ok)]">{account?.status}</span>
            </div>
          </div>
        </div>

        <div className="glass rounded-[var(--radius-lg)] p-4 space-y-3">
          <h3 className="text-sm font-medium text-[var(--color-text-2)]">Компания</h3>
          {currentCompany ? (
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-[var(--color-text-3)]">Название</span>
                <span className="text-[var(--color-text)]">{currentCompany.company.title}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--color-text-3)]">ИНН</span>
                <span className="text-[var(--color-text)]">{currentCompany.company.inn || "—"}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--color-text-3)]">Валюта</span>
                <span className="text-[var(--color-text)]">{currentCompany.company.currency}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--color-text-3)]">Роль</span>
                <span className="text-[var(--color-accent)]">{currentCompany.role}</span>
              </div>
            </div>
          ) : (
            <p className="text-sm text-[var(--color-text-3)]">Компания не выбрана</p>
          )}
        </div>
      </div>

      <div className="glass rounded-[var(--radius-lg)] p-4 space-y-3">
        <h3 className="text-sm font-medium text-[var(--color-text-2)]">Все компании</h3>
        <div className="space-y-2">
          {account?.companyRoles?.map((r) => (
            <div key={r.company.id} className="flex items-center justify-between py-2 border-b border-[var(--glass-border-2)] last:border-0 text-sm">
              <span className="text-[var(--color-text)]">{r.company.title}</span>
              <span className="text-xs px-2 py-0.5 rounded-full bg-[var(--color-accent-3)] text-[var(--color-accent)]">{r.role}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
