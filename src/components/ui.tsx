import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { Icon } from "./Icon";
import { sized } from "../lib/cloudinary";

/* ---------- data loading ---------- */
export function useAsync<T>(fn: () => Promise<T>, deps: unknown[] = []) {
  const [data, setData] = useState<T | undefined>();
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const fnRef = useRef(fn);
  fnRef.current = fn;
  const reload = useCallback(async () => {
    setLoading(true);
    try {
      setData(await fnRef.current());
      setError(null);
    } catch (e) {
      console.error(e);
      setError("Something went wrong loading this. Please refresh.");
    } finally {
      setLoading(false);
    }
  }, []);
  /** Re-fetch without showing the loading state (used for live updates). Keeps old data if it fails. */
  const refresh = useCallback(async () => {
    try {
      setData(await fnRef.current());
      setError(null);
    } catch (e) {
      console.error(e);
    }
  }, []);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => void reload(), deps);
  return { data, error, loading, reload, refresh, setData };
}

/* ---------- avatar ---------- */
const initials = (name: string) =>
  name.split(/\s+/).filter(Boolean).slice(0, 2).map((p) => p[0]!.toUpperCase()).join("") || "?";
const hue = (s: string) => [...s].reduce((a, c) => a + c.charCodeAt(0), 0) % 360;

export function Avatar({ name, url, size = 40, ring = false }: { name: string; url?: string; size?: number; ring?: boolean }) {
  const cls = `shrink-0 rounded-full object-cover ${ring ? "ring-2 ring-white dark:ring-ink-800" : ""}`;
  if (url) return <img src={sized(url, size * 2)} alt={name} width={size} height={size} className={cls} style={{ width: size, height: size }} loading="lazy" />;
  return (
    <span
      className={`${cls} grid place-items-center font-semibold text-white`}
      style={{ width: size, height: size, fontSize: size * 0.38, background: `linear-gradient(135deg, hsl(${hue(name)} 65% 55%), hsl(${(hue(name) + 40) % 360} 70% 45%))` }}
      aria-label={name}
      title={name}
    >
      {initials(name)}
    </span>
  );
}

export function AvatarStack({ people, max = 5 }: { people: { name: string; photoUrl?: string }[]; max?: number }) {
  const shown = people.slice(0, max);
  return (
    <div className="flex items-center">
      <div className="flex -space-x-2">
        {shown.map((p, i) => <Avatar key={i} name={p.name} url={p.photoUrl} size={30} ring />)}
      </div>
      {people.length > max && <span className="ml-2 text-xs font-semibold muted">+{people.length - max}</span>}
    </div>
  );
}

/* ---------- page header ---------- */
export function PageHeader({ eyebrow, title, children }: { eyebrow?: string; title: string; children?: ReactNode }) {
  return (
    <header className="mb-6 flex flex-wrap items-end justify-between gap-4 animate-fade-up">
      <div>
        {eyebrow && <p className="eyebrow mb-1">{eyebrow}</p>}
        <h1 className="text-3xl font-bold sm:text-4xl">{title}</h1>
      </div>
      {children}
    </header>
  );
}

export function Empty({ icon = "star", title, children }: { icon?: string; title: string; children?: ReactNode }) {
  return (
    <div className="card grid place-items-center px-6 py-12 text-center animate-fade-in">
      <span className="mb-3 grid h-12 w-12 place-items-center rounded-2xl bg-brand/10 text-brand"><Icon name={icon} /></span>
      <p className="font-semibold">{title}</p>
      {children && <div className="mt-1 text-sm muted">{children}</div>}
    </div>
  );
}

export function ErrorNote({ children }: { children: ReactNode }) {
  return <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700 dark:bg-red-500/10 dark:text-red-300">{children}</p>;
}

/* ---------- modal ---------- */
export function Modal({ open, onClose, title, children, wide = false }: { open: boolean; onClose: () => void; title: string; children: ReactNode; wide?: boolean }) {
  useEffect(() => {
    if (!open) return;
    const fn = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", fn);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", fn);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);
  if (!open) return null;
  return createPortal(
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-4" role="dialog" aria-modal="true" aria-label={title}>
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm animate-fade-in" onClick={onClose} />
      <div className={`card relative max-h-[92vh] w-full overflow-y-auto rounded-b-none p-5 animate-fade-up sm:rounded-2xl sm:p-6 ${wide ? "sm:max-w-2xl" : "sm:max-w-md"}`}>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-xl font-bold">{title}</h2>
          <button className="icon-btn" onClick={onClose} aria-label="Close"><Icon name="x" /></button>
        </div>
        {children}
      </div>
    </div>,
    document.body,
  );
}

/* ---------- toast ---------- */
type ToastMsg = { id: number; text: string; kind: "ok" | "err" };
let push: ((t: Omit<ToastMsg, "id">) => void) | null = null;
export const toast = {
  ok: (text: string) => push?.({ text, kind: "ok" }),
  err: (text: string) => push?.({ text, kind: "err" }),
};

export function Toaster() {
  const [items, setItems] = useState<ToastMsg[]>([]);
  useEffect(() => {
    let n = 0;
    push = (t) => {
      const id = ++n;
      setItems((xs) => [...xs, { ...t, id }]);
      setTimeout(() => setItems((xs) => xs.filter((x) => x.id !== id)), 3500);
    };
    return () => {
      push = null;
    };
  }, []);
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-24 z-[60] flex flex-col items-center gap-2 px-4 md:bottom-6" aria-live="polite">
      {items.map((t) => (
        <div key={t.id} className={`pointer-events-auto flex items-center gap-2 rounded-xl px-4 py-3 text-sm font-medium text-white shadow-xl animate-fade-up ${t.kind === "ok" ? "bg-ink dark:bg-zinc-700" : "bg-red-600"}`}>
          <Icon name={t.kind === "ok" ? "check" : "x"} className="h-4 w-4" />
          {t.text}
        </div>
      ))}
    </div>
  );
}

/* ---------- stat ---------- */
export function Stat({ label, value, accent = false }: { label: string; value: string; accent?: boolean }) {
  return (
    <div>
      <p className="text-xs font-semibold uppercase tracking-wider muted">{label}</p>
      <p className={`mt-1 font-display text-2xl font-bold ${accent ? "text-brand" : ""}`}>{value}</p>
    </div>
  );
}
