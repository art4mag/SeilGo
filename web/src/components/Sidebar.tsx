import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  Wallet,
  Warehouse as WarehouseIcon,
  BarChart3,
  Beaker,
  KanbanSquare,
  Bell,
  Settings,
  Link2,
  Shield,
} from "lucide-react";
import { useAuth } from "../lib/auth";

const NAV_ITEMS = [
  { to: "/dashboard", icon: LayoutDashboard, label: "Главная" },
  { to: "/connections", icon: Link2, label: "Подключения" },
  { to: "/products", icon: Package, label: "Товары" },
  { to: "/orders", icon: ShoppingCart, label: "Заказы" },
  { to: "/finance", icon: Wallet, label: "Финансы" },
  { to: "/warehouse", icon: WarehouseIcon, label: "Склад" },
  { to: "/plan", icon: BarChart3, label: "План" },
  { to: "/sandbox", icon: Beaker, label: "Песочница" },
  { to: "/kanban", icon: KanbanSquare, label: "Канбан" },
];

const BOTTOM_ITEMS = [
  { to: "/notifications", icon: Bell, label: "Уведомления" },
  { to: "/settings", icon: Settings, label: "Настройки" },
];

export function Sidebar() {
  const { account } = useAuth();

  return (
    <aside className="fixed left-3 top-3 bottom-3 w-[68px] glass rounded-[var(--radius-xl)] z-40 flex flex-col items-center py-4 gap-1">
      <div className="w-10 h-10 rounded-[var(--radius-md)] bg-[var(--color-accent)] flex items-center justify-center mb-4">
        <span className="text-white font-bold text-sm">SG</span>
      </div>

      <nav className="flex flex-col gap-1 flex-1">
        {NAV_ITEMS.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            title={item.label}
            className={({ isActive }) =>
              `w-10 h-10 rounded-[var(--radius-sm)] flex items-center justify-center transition-all duration-200 ${
                isActive
                  ? "bg-[var(--color-accent)] text-white shadow-[var(--shadow-accent)]"
                  : "text-[var(--color-text-2)] hover:bg-[var(--color-accent-3)] hover:text-[var(--color-accent)]"
              }`
            }
          >
            <item.icon size={20} />
          </NavLink>
        ))}
      </nav>

      <div className="flex flex-col gap-1">
        {BOTTOM_ITEMS.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            title={item.label}
            className={({ isActive }) =>
              `w-10 h-10 rounded-[var(--radius-sm)] flex items-center justify-center transition-all duration-200 ${
                isActive
                  ? "bg-[var(--color-accent)] text-white shadow-[var(--shadow-accent)]"
                  : "text-[var(--color-text-2)] hover:bg-[var(--color-accent-3)] hover:text-[var(--color-accent)]"
              }`
            }
          >
            <item.icon size={20} />
          </NavLink>
        ))}

        {account?.isOwner && (
          <NavLink
            to="/owner"
            title="Админка"
            className={({ isActive }) =>
              `w-10 h-10 rounded-[var(--radius-sm)] flex items-center justify-center transition-all duration-200 ${
                isActive
                  ? "bg-[var(--color-bad)] text-white"
                  : "text-[var(--color-text-3)] hover:bg-[rgba(208,48,80,0.15)] hover:text-[var(--color-bad)]"
              }`
            }
          >
            <Shield size={20} />
          </NavLink>
        )}
      </div>
    </aside>
  );
}
