import { Navigate } from "react-router-dom";
import { useAuth } from "../auth/AuthProvider";
import { CircuitLines } from "../components/CircuitLines";
import { ThemeToggle } from "../components/ThemeToggle";
import { ErrorNote } from "../components/ui";

export function SignIn() {
  const { account, loading, error, signIn } = useAuth();
  if (!loading && account) return <Navigate to="/" replace />;

  return (
    <div className="bg-circuit relative flex min-h-screen flex-col overflow-hidden">
      <img src="./brand/logo-mark.png" alt="" aria-hidden="true" className="pointer-events-none absolute -right-40 top-1/2 w-[640px] max-w-none -translate-y-1/2 opacity-[0.06] animate-float" />
      <CircuitLines side="left" />
      <CircuitLines side="right" />
      <div className="absolute right-4 top-4"><ThemeToggle /></div>

      <main className="relative z-10 m-auto flex w-full max-w-xl flex-col items-center px-6 py-16 text-center">
        <div className="flex items-center gap-3 animate-zoom-in sm:gap-4">
          <img src="./brand/logo-mark.png" alt="" className="h-16 w-16 sm:h-24 sm:w-24" />
          <h1 className="font-display text-5xl font-extrabold sm:text-7xl">
            Bit-Dev<span className="text-brand">.</span>
          </h1>
        </div>
        <div className="mt-5 flex w-full items-center gap-4 animate-fade-up" style={{ animationDelay: "0.2s" }}>
          <span className="h-px flex-1 bg-brand" />
          <span className="text-lg font-semibold tracking-[0.45em] sm:text-2xl">ENTERTAINMENT</span>
          <span className="h-px flex-1 bg-brand" />
        </div>
        <p className="mt-4 text-xs font-medium tracking-[0.3em] muted animate-fade-up sm:text-sm" style={{ animationDelay: "0.35s" }}>
          SPORTS · EVENTS · TEAM MOMENTS
        </p>

        <p className="mt-10 max-w-sm text-balance muted animate-fade-up" style={{ animationDelay: "0.5s" }}>
          The team's home for game nights, celebrations and everything we love outside of work.
        </p>

        <button onClick={signIn} className="btn-primary mt-8 px-6 py-3.5 text-base animate-fade-up" style={{ animationDelay: "0.65s" }}>
          <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
            <path fill="#fff" d="M21.6 12.2c0-.7-.1-1.4-.2-2H12v3.8h5.4a4.6 4.6 0 01-2 3v2.5h3.2c1.9-1.7 3-4.3 3-7.3z" />
            <path fill="#fff" opacity=".85" d="M12 22c2.7 0 5-.9 6.6-2.4l-3.2-2.5c-.9.6-2 1-3.4 1-2.6 0-4.8-1.8-5.6-4.1H3.1v2.6A10 10 0 0012 22z" />
            <path fill="#fff" opacity=".7" d="M6.4 14c-.2-.6-.3-1.3-.3-2s.1-1.4.3-2V7.4H3.1a10 10 0 000 9.2L6.4 14z" />
            <path fill="#fff" opacity=".55" d="M12 6c1.5 0 2.8.5 3.8 1.5l2.9-2.9A10 10 0 003.1 7.4L6.4 10C7.2 7.7 9.4 6 12 6z" />
          </svg>
          Sign in with Google
        </button>
        <p className="mt-3 text-xs muted animate-fade-up" style={{ animationDelay: "0.75s" }}>
          Bit-Dev emails get in instantly. Gmail accounts need an admin's OK.
        </p>
        {error && <div className="mt-6 w-full"><ErrorNote>{error}</ErrorNote></div>}
      </main>
    </div>
  );
}
