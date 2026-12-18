import { useEffect, useState } from "react";

export function Countdown({ to }: { to: string }) {
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  const diff = Math.max(0, new Date(to).getTime() - now);
  const parts = [
    ["days", Math.floor(diff / 86400000)],
    ["hrs", Math.floor(diff / 3600000) % 24],
    ["min", Math.floor(diff / 60000) % 60],
    ["sec", Math.floor(diff / 1000) % 60],
  ] as const;
  return (
    <div className="flex gap-2" aria-label="Time until the event">
      {parts.map(([label, n]) => (
        <div key={label} className="min-w-[56px] rounded-xl bg-white/10 px-2 py-2 text-center backdrop-blur">
          <span key={n} className="block font-display text-2xl font-bold tabular-nums animate-fade-in">{String(n).padStart(2, "0")}</span>
          <span className="text-[10px] font-semibold uppercase tracking-wider opacity-70">{label}</span>
        </div>
      ))}
    </div>
  );
}
