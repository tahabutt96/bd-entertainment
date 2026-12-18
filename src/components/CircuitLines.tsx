/** Animated circuit traces like the brand banner. */
export function CircuitLines({ side }: { side: "left" | "right" }) {
  const flip = side === "right";
  return (
    <svg viewBox="0 0 360 140" className={`pointer-events-none absolute top-1/2 hidden w-[28vw] max-w-[360px] -translate-y-1/2 text-brand/60 md:block ${flip ? "right-0 scale-x-[-1]" : "left-0"}`} aria-hidden="true">
      {[20, 70, 120].map((y, i) => {
        const len = i === 1 ? 290 : 340;
        return (
          <g key={y} style={{ animationDelay: `${0.2 + i * 0.15}s` }}>
            <line x1="0" y1={y} x2={len} y2={y} stroke="currentColor" strokeWidth="1.5" className="draw-line" style={{ ["--len" as string]: len, animationDelay: `${0.2 + i * 0.15}s` }} />
            <circle cx={len + 6} cy={y} r="6" fill="none" stroke="currentColor" strokeWidth="1.5" className="animate-zoom-in" style={{ animationDelay: `${1.2 + i * 0.15}s` }} />
          </g>
        );
      })}
    </svg>
  );
}
