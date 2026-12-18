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
      <nav className="mb-6 grid grid-cols-5 gap-1 rounded-2xl bg-black/[0.04] p-1 dark:bg-white/[0.06] sm:flex sm:bg-transparent sm:p-0 dark:sm:bg-transparent" aria-label="Admin">
        {tabs.map((t) => (
          <NavLink key={t.to} to={t.to} className={({ isActive }) => `flex min-w-0 flex-col items-center gap-1 rounded-xl px-0.5 py-2 text-[10.5px] font-semibold tracking-tight transition sm:flex-row sm:gap-2 sm:px-4 sm:text-sm sm:tracking-normal ${isActive ? "bg-ink text-white shadow-sm dark:bg-white dark:text-ink" : "muted hover:bg-black/5 dark:hover:bg-white/5"}`}>
            <Icon name={t.icon} className="h-5 w-5 shrink-0 sm:h-4 sm:w-4" /><span className="max-w-full truncate">{t.label}</span>
          </NavLink>
        ))}
      </nav>
      <Outlet />
    </div>
  );
}
