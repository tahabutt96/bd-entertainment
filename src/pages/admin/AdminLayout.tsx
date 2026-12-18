import { NavLink, Outlet } from "react-router-dom";
import { Icon } from "../../components/Icon";

const tabs = [
  { to: "/admin/payments", label: "Payments", icon: "wallet" },
  { to: "/admin/events", label: "Events", icon: "calendar" },
  { to: "/admin/expenses", label: "Expenses", icon: "receipt" },
  { to: "/admin/members", label: "Members", icon: "users" },
  { to: "/admin/settings", label: "Settings", icon: "settings" },
];

export function AdminLayout() {
  return (
    <div>
      <div className="mb-6 flex items-center gap-2 animate-fade-up">
        <span className="grid h-9 w-9 place-items-center rounded-xl bg-brand text-white"><Icon name="shield" className="h-5 w-5" /></span>
        <h1 className="text-2xl font-bold">Admin</h1>
      </div>
      <nav className="-mx-4 mb-6 flex gap-1 overflow-x-auto px-4 sm:mx-0 sm:px-0" aria-label="Admin">
        {tabs.map((t) => (
          <NavLink key={t.to} to={t.to} className={({ isActive }) => `flex shrink-0 items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition ${isActive ? "bg-ink text-white dark:bg-white dark:text-ink" : "hover:bg-black/5 dark:hover:bg-white/5"}`}>
            <Icon name={t.icon} className="h-4 w-4" />{t.label}
          </NavLink>
        ))}
      </nav>
      <Outlet />
    </div>
  );
}
