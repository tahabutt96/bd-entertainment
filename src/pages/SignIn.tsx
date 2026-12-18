import { useState, type FormEvent } from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../auth/AuthProvider";
import { CircuitLines } from "../components/CircuitLines";
import { ThemeToggle } from "../components/ThemeToggle";
import { ErrorNote } from "../components/ui";
import { fieldErrors, type EmailMode, type FieldErrors } from "../lib/email-auth";
import { Icon } from "../components/Icon";

export function SignIn() {
  const { account, loading, error, signIn, signInWithEmail, signUpWithEmail, resetPassword } = useAuth();
  const [mode, setMode] = useState<EmailMode>("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [show, setShow] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [touched, setTouched] = useState(false);
  const [busy, setBusy] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [note, setNote] = useState<string | null>(null);

  if (!loading && account) return <Navigate to={account.verified ? "/" : "/verify"} replace />;

  async function submit(e: FormEvent) {
    e.preventDefault();
    setNote(null);
    setTouched(true);
    const found = fieldErrors(mode, { email, password, confirm });
    setErrors(found);
    if (Object.keys(found).length) return setFormError(null);
    setBusy(true);
    const err = mode === "signup" ? await signUpWithEmail(email, password) : await signInWithEmail(email, password);
    setBusy(false);
    setFormError(err);
  }

  async function forgot() {
    setNote(null);
    const emailError = fieldErrors("signin", { email, password: "x", confirm: "" }).email;
    if (emailError) {
      setErrors({ email: emailError === "Enter your email address." ? "Type your email first, then press Forgot password." : emailError });
      return;
    }
    setErrors({});
    setBusy(true);
    const err = await resetPassword(email);
    setBusy(false);
    setFormError(err);
    if (!err) setNote(`Check ${email.trim()} for a reset link, and look in Junk/Spam too. We only send it if this email has a password account here. Signed up with Google? Just use Continue with Google.`);
  }

  // After the first submit, update field messages as the person types.
  const recheck = (next: Partial<{ email: string; password: string; confirm: string }>) => {
    if (touched) setErrors(fieldErrors(mode, { email, password, confirm, ...next }));
  };
  const fieldMsg = (k: keyof FieldErrors) =>
    errors[k] && <p id={`${k}-error`} className="mt-1 text-xs font-medium text-red-600 dark:text-red-400">{errors[k]}</p>;
  const ring = (k: keyof FieldErrors) => (errors[k] ? " border-red-500 focus:border-red-500 focus:ring-red-500/15" : "");

  const tab = (m: EmailMode, label: string) => (
    <button
      type="button"
      onClick={() => { setMode(m); setFormError(null); setNote(null); setErrors({}); setTouched(false); setConfirm(""); }}
      className={`flex-1 rounded-lg py-2 text-sm font-semibold transition ${mode === m ? "bg-brand text-white shadow" : "muted hover:bg-black/5 dark:hover:bg-white/5"}`}
      aria-pressed={mode === m}
    >
      {label}
    </button>
  );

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

        <div className="card mt-8 w-full max-w-sm p-5 text-left animate-fade-up" style={{ animationDelay: "0.65s" }}>
          <div className="flex gap-1 rounded-xl bg-black/5 p-1 dark:bg-white/5">
            {tab("signin", "Sign in")}
            {tab("signup", "Create account")}
          </div>
          <form onSubmit={submit} className="mt-4 space-y-3" noValidate>
            <div>
              <label className="label" htmlFor="email">Email</label>
              <input
                id="email" type="email" autoComplete="email" inputMode="email" maxLength={254}
                className={"input" + ring("email")} value={email} placeholder="you@bitdevglobal.com"
                aria-invalid={!!errors.email} aria-describedby={errors.email ? "email-error" : undefined}
                onChange={(e) => { setEmail(e.target.value); recheck({ email: e.target.value }); }}
              />
              {fieldMsg("email")}
            </div>
            <div>
              <label className="label" htmlFor="password">Password</label>
              <div className="relative">
                <input
                  id="password" type={show ? "text" : "password"} maxLength={128}
                  className={"input pr-11" + ring("password")} value={password}
                  autoComplete={mode === "signup" ? "new-password" : "current-password"}
                  placeholder={mode === "signup" ? "8+ characters, a letter and a number" : "Your password"}
                  aria-invalid={!!errors.password} aria-describedby={errors.password ? "password-error" : undefined}
                  onChange={(e) => { setPassword(e.target.value); recheck({ password: e.target.value }); }}
                />
                <button
                  type="button" onClick={() => setShow((v) => !v)}
                  className="absolute inset-y-0 right-0 grid w-11 place-items-center text-zinc-500 transition hover:text-brand"
                  aria-label={show ? "Hide password" : "Show password"} aria-pressed={show} title={show ? "Hide password" : "Show password"}
                >
                  <Icon name={show ? "eye-off" : "eye"} className="h-5 w-5" />
                </button>
              </div>
              {fieldMsg("password")}
            </div>
            {mode === "signup" && (
              <div className="animate-fade-up">
                <label className="label" htmlFor="confirm">Confirm password</label>
                <input
                  id="confirm" type={show ? "text" : "password"} maxLength={128} autoComplete="new-password"
                  className={"input" + ring("confirm")} value={confirm} placeholder="Type it again"
                  aria-invalid={!!errors.confirm} aria-describedby={errors.confirm ? "confirm-error" : undefined}
                  onChange={(e) => { setConfirm(e.target.value); recheck({ confirm: e.target.value }); }}
                />
                {fieldMsg("confirm")}
              </div>
            )}
            {formError && <ErrorNote>{formError}</ErrorNote>}
            {note && <p className="text-sm text-emerald-600 dark:text-emerald-400">{note}</p>}
            <button type="submit" className="btn-primary w-full py-3" disabled={busy}>
              {mode === "signup" ? "Create account" : "Sign in"}
            </button>
            {mode === "signin" && (
              <button type="button" onClick={forgot} className="block w-full text-center text-xs font-semibold text-brand hover:underline" disabled={busy}>
                Forgot password?
              </button>
            )}
          </form>
          <div className="my-4 flex items-center gap-3 text-xs muted">
            <span className="h-px flex-1 bg-black/10 dark:bg-white/10" />or<span className="h-px flex-1 bg-black/10 dark:bg-white/10" />
          </div>
          <button onClick={signIn} type="button" className="btn-ghost w-full border border-black/10 py-3 dark:border-white/10">
            <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
              <path fill="currentColor" d="M21.6 12.2c0-.7-.1-1.4-.2-2H12v3.8h5.4a4.6 4.6 0 01-2 3v2.5h3.2c1.9-1.7 3-4.3 3-7.3z" />
              <path fill="currentColor" opacity=".85" d="M12 22c2.7 0 5-.9 6.6-2.4l-3.2-2.5c-.9.6-2 1-3.4 1-2.6 0-4.8-1.8-5.6-4.1H3.1v2.6A10 10 0 0012 22z" />
              <path fill="currentColor" opacity=".7" d="M6.4 14c-.2-.6-.3-1.3-.3-2s.1-1.4.3-2V7.4H3.1a10 10 0 000 9.2L6.4 14z" />
              <path fill="currentColor" opacity=".55" d="M12 6c1.5 0 2.8.5 3.8 1.5l2.9-2.9A10 10 0 003.1 7.4L6.4 10C7.2 7.7 9.4 6 12 6z" />
            </svg>
            Continue with Google
          </button>
        </div>
        {error && <div className="mt-6 w-full"><ErrorNote>{error}</ErrorNote></div>}
      </main>
    </div>
  );
}
