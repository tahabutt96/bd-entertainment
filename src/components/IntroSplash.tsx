import { useEffect, useState } from "react";

const SEEN_KEY = "bd-intro-seen";
const SHOW_MS = 1900;
const FADE_MS = 500;

/** Branded intro shown once per browser session, then fades into the page. */
export function IntroSplash() {
  const [phase, setPhase] = useState<"show" | "fade" | "done">(() => {
    try {
      if (sessionStorage.getItem(SEEN_KEY)) return "done";
    } catch {
      /* storage blocked: just show it */
    }
    return "show";
  });

  useEffect(() => {
    if (phase !== "show") return;
    try {
      sessionStorage.setItem(SEEN_KEY, "1");
    } catch {
      /* ignore */
    }
    const quick = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    const t1 = setTimeout(() => setPhase("fade"), quick ? 300 : SHOW_MS);
    return () => clearTimeout(t1);
  }, [phase]);

  useEffect(() => {
    if (phase !== "fade") return;
    const t2 = setTimeout(() => setPhase("done"), FADE_MS);
    return () => clearTimeout(t2);
  }, [phase]);

  if (phase === "done") return null;

  return (
    <div
      aria-hidden="true"
      onClick={() => setPhase("fade")}
      className={`intro fixed inset-0 z-[100] grid place-items-center overflow-hidden bg-ink text-white transition-opacity duration-500 ${phase === "fade" ? "pointer-events-none opacity-0" : "opacity-100"}`}
    >
      <div className="intro-glow" />
      <div className="relative flex flex-col items-center px-6">
        <div className="flex items-center gap-3 sm:gap-4">
          <img src="./brand/logo-mark.png" alt="" className="intro-logo h-16 w-16 sm:h-24 sm:w-24" />
          <span className="intro-word font-display text-5xl font-extrabold sm:text-7xl">
            Bit-Dev<span className="text-brand">.</span>
          </span>
        </div>
        <div className="mt-5 flex w-full items-center gap-4">
          <span className="intro-line h-px flex-1 origin-right bg-brand" />
          <span className="intro-tag text-lg font-semibold sm:text-2xl">ENTERTAINMENT</span>
          <span className="intro-line h-px flex-1 origin-left bg-brand" />
        </div>
        <div className="intro-bar mt-10 h-1 w-40 overflow-hidden rounded-full bg-white/10">
          <span className="block h-full w-full origin-left rounded-full bg-brand" />
        </div>
      </div>
    </div>
  );
}
