import { useEffect, useRef, useState } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../auth/AuthProvider";
import { DEMO } from "../config";
import { Avatar } from "./ui";
import { Icon } from "./Icon";
import { ThemeToggle } from "./ThemeToggle";

const nav = [
  { to: "/", label: "Home", icon: "home" },
  { to: "/events", label: "Events", icon: "calendar" },
  { to: "/pay", label: "Pay", icon: "wallet" },
  { to: "/ideas", label: "Ideas", icon: "bulb" },
  { to: "/year", label: "Our Year", icon: "star" },
];

export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <Link to="/" className="group flex items-center gap-2.5" aria-label="BD Entertainment home">
      <img src="./brand/logo-mark.png" alt="" className="h-9 w-9 transition-transform duration-500 group-hover:rotate-[-8deg] group-hover:scale-110" />
      {!compact && (
        <span className="leading-none">
          <span className="block font-display text-lg font-bold">Bit-Dev<span className="text-brand">.</span></span>
          <span className="block text-[9px] font-semibold tracking-[0.35em] muted">ENTERTAINMENT</span>
        </span>
      )}
    </Link>
  );
}

function UserMenu() {
  const { user, isAdmin, signOut } = useAuth();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const loc = useLocation();
  useEffect(() => setOpen(false), [loc.pathname]);
  useEffect(() => {
    const fn = (e: MouseEvent) => ref.current && !ref.current.contains(e.target as Node) && setOpen(false);
    document.addEventListener("mousedown", fn);
    return () => document.removeEventListener("mousedown", fn);
  }, []);
  if (!user) return null;
  return (
    <div className="relative" ref={ref}>
      <button onClick={() => setOpen((o) => !o)} className="rounded-full transition hover:ring-4 hover:ring-brand/20" aria-label="Account menu" aria-expanded={open}>
        <Avatar name={user.name} url={user.photoUrl} size={38} />
      </button>
      {open && (
        <div className="card absolute right-0 top-12 z-40 w-60 origin-top-right p-2 shadow-2xl animate-zoom-in">
          <div className="px-3 py-2">
            <p className="truncate font-semibold">{user.name}</p>
            <p className="truncate text-xs muted">{user.email}</p>
          </div>
          <hr className="my-1 border-black/5 dark:border-white/5" />
          <MenuLink to="/profile" icon="user">My profile</MenuLink>
          {isAdmin && <MenuLink to="/admin/payments" icon="shield">Admin</MenuLink>}
          {!DEMO && (
            <button onClick={signOut} className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm hover:bg-black/5 dark:hover:bg-white/5">
              <Icon name="logout" className="h-4 w-4" /> Sign out
            </button>
          )}
        </div>
      )}
    </div>
  );
}

function SignOutButton() {
  const { signOut } = useAuth();
  if (DEMO) return null;
  return (
    <button onClick={signOut} className="icon-btn" aria-label="Sign out" title="Sign out">
      <Icon name="logout" className="h-5 w-5" />
    </button>
  );
}

function MenuLink({ to, icon, children }: { to: string; icon: string; children: React.ReactNode }) {
  return (
    <Link to={to} className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm hover:bg-black/5 dark:hover:bg-white/5">
      <Icon name={icon} className="h-4 w-4" /> {children}
    </Link>
  );
}

export function Layout() {
  const { pathname } = useLocation();
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 8);
    window.addEventListener("scroll", fn, { passive: true });
    return () => window.removeEventListener("scroll", fn);
  }, []);
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [pathname]);

  return (
    <div className="bg-circuit min-h-screen">
      {DEMO && (
        <div className="bg-brand px-4 py-1.5 text-center text-xs font-medium text-white">
          Preview mode · sample data, nothing is saved. Connect Firebase in <code>src/config.ts</code> to go live.
        </div>
      )}
      <header className={`sticky top-0 z-30 transition-all duration-300 ${scrolled ? "border-b border-black/5 bg-paper/80 backdrop-blur-xl dark:border-white/5 dark:bg-ink/80" : ""}`}>
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          <Logo />
          <nav className="hidden items-center gap-1 md:flex" aria-label="Main">
            {nav.map((n) => (
              <NavLink
                key={n.to}
                to={n.to}
                end={n.to === "/"}
                className={({ isActive }) =>
                  `relative rounded-xl px-3.5 py-2 text-sm font-medium transition ${isActive ? "text-brand" : "text-zinc-600 hover:text-ink dark:text-zinc-300 dark:hover:text-white"}`
                }
              >
                {({ isActive }) => (
                  <>
                    {n.label}
                    {isActive && <span className="absolute inset-x-3 -bottom-0.5 h-0.5 rounded-full bg-brand animate-zoom-in" />}
                  </>
                )}
              </NavLink>
            ))}
          </nav>
          <div className="flex items-center gap-1">
            <ThemeToggle />
            <SignOutButton />
            <UserMenu />
          </div>
        </div>
      </header>

      <main key={pathname} className="mx-auto max-w-6xl px-4 pb-28 pt-4 animate-fade-in sm:px-6 md:pb-16">
        <Outlet />
      </main>

      {/* Mobile bottom tab bar */}
      <nav className="pb-safe fixed inset-x-0 bottom-0 z-30 border-t border-black/5 bg-white/90 backdrop-blur-xl dark:border-white/5 dark:bg-ink-800/90 md:hidden" aria-label="Main">
        <div className="grid grid-cols-5">
          {nav.map((n) => (
            <NavLink key={n.to} to={n.to} end={n.to === "/"} className={({ isActive }) => `flex flex-col items-center gap-1 py-2.5 text-[11px] font-medium transition ${isActive ? "text-brand" : "muted"}`}>
              {({ isActive }) => (
                <>
                  <span className={`grid h-8 w-12 place-items-center rounded-full transition-all duration-300 ${isActive ? "bg-brand/10 scale-105" : ""}`}>
                    <Icon name={n.icon} className="h-5 w-5" />
                  </span>
                  {n.label}
                </>
              )}
            </NavLink>
          ))}
        </div>
      </nav>
    </div>
  );
}
