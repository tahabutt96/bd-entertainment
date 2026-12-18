import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { checkResetCode, setNewPassword, verifyEmailCode } from "../auth/actions";
import { BusyButton, Spinner, useBusy } from "../components/busy";
import { CircuitLines } from "../components/CircuitLines";
import { Icon } from "../components/Icon";
import { ErrorNote } from "../components/ui";
import { authErrorMessage, fieldErrors, type FieldErrors } from "../lib/email-auth";
import type { AuthActionLink } from "../lib/auth-action";

/** Our own site address without the ?mode=… part, so the email link lands on a clean page afterwards. */
const siteUrl = (hash: string) => `${window.location.origin}${window.location.pathname}${hash}`;

const DEAD_LINK = new Set(["auth/expired-action-code", "auth/invalid-action-code", "auth/user-disabled", "auth/user-not-found"]);

type View =
  | { kind: "loading" }
  | { kind: "reset"; email: string }
  | { kind: "done"; title: string; body: string; cta: string; href: string }
  | { kind: "dead"; title: string; body: string };

function Shell({ children }: { children: ReactNode }) {
  return (
    <div className="bg-circuit relative flex min-h-screen flex-col overflow-hidden">
      <CircuitLines side="left" />
      <CircuitLines side="right" />
      <main className="relative z-10 m-auto w-full max-w-sm px-6 py-12">
        <div className="mb-6 flex items-center justify-center gap-3">
          <img src="./brand/logo-mark.png" alt="" className="h-11 w-11" />
          <div className="leading-none">
            <p className="font-display text-2xl font-extrabold">Bit-Dev<span className="text-brand">.</span></p>
            <p className="mt-1 text-[10px] font-semibold tracking-[0.4em] muted">ENTERTAINMENT</p>
          </div>
        </div>
        <div className="card p-6 animate-fade-up">{children}</div>
      </main>
    </div>
  );
}

function Result({ ok, title, body, cta, href }: { ok: boolean; title: string; body: string; cta: string; href: string }) {
  return (
    <div className="text-center">
      <div className={`mx-auto mb-4 grid h-14 w-14 place-items-center rounded-full ${ok ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400" : "bg-amber-400/20 text-amber-700 dark:text-amber-300"}`}>
        <Icon name={ok ? "check" : "clock"} className="h-7 w-7" />
      </div>
      <h1 className="text-xl font-bold">{title}</h1>
      <p className="mt-2 text-sm muted">{body}</p>
      <a href={href} className="btn-primary mt-6 w-full py-3">{cta}</a>
    </div>
  );
}

export function AuthAction({ action }: { action: AuthActionLink }) {
  const [view, setView] = useState<View>({ kind: "loading" });
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [show, setShow] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [error, setError] = useState<string | null>(null);
  const { busy, run } = useBusy();

  useEffect(() => {
    const dead = (e: unknown, what: string): View => {
      const code = (e as { code?: string }).code;
      return DEAD_LINK.has(code ?? "")
        ? { kind: "dead", title: "This link has expired or was already used", body: `Links only work once and for a limited time. ${what}` }
        : { kind: "dead", title: "Something went wrong", body: authErrorMessage(code) };
    };
    if (action.mode === "resetPassword") {
      checkResetCode(action.code)
        .then((email) => setView({ kind: "reset", email }))
        .catch((e) => setView(dead(e, "Go back to sign in and press Forgot password to get a new one.")));
    } else if (action.mode === "verifyEmail") {
      verifyEmailCode(action.code)
        .then(() => setView({ kind: "done", title: "Email verified", body: "Thanks! Your email is confirmed. You can carry on to BD Entertainment.", cta: "Continue", href: siteUrl("#/") }))
        .catch((e) => setView(dead(e, "Sign in and we'll offer to send a fresh verification email.")));
    } else {
      setView({ kind: "dead", title: "This link can't be used here", body: "Open BD Entertainment and sign in as usual." });
    }
  }, [action.mode, action.code]);

  function save(e: FormEvent) {
    e.preventDefault();
    const found = fieldErrors("signup", { email: "x@y.co", password, confirm });
    setErrors(found);
    setError(null);
    if (Object.keys(found).length) return;
    void run("save", async () => {
      try {
        await setNewPassword(action.code, password);
        setView({ kind: "done", title: "Password changed", body: "You can now sign in with your new password.", cta: "Sign in", href: siteUrl("#/signin") });
      } catch (err) {
        const code = (err as { code?: string }).code;
        if (DEAD_LINK.has(code ?? "")) setView({ kind: "dead", title: "This link has expired or was already used", body: "Go back to sign in and press Forgot password to get a new one." });
        else setError(authErrorMessage(code));
      }
    });
  }

  const msg = (k: keyof FieldErrors) => errors[k] && <p id={`${k}-error`} className="mt-1 text-xs font-medium text-red-600 dark:text-red-400">{errors[k]}</p>;

  return (
    <Shell>
      {view.kind === "loading" && <div className="flex flex-col items-center gap-3 py-6 muted"><Spinner /><p className="text-sm">Checking your link…</p></div>}
      {view.kind === "done" && <Result ok {...view} />}
      {view.kind === "dead" && <Result ok={false} title={view.title} body={view.body} cta="Back to sign in" href={siteUrl("#/signin")} />}
      {view.kind === "reset" && (
        <form onSubmit={save} noValidate className="space-y-4">
          <div>
            <h1 className="text-xl font-bold">Choose a new password</h1>
            <p className="mt-1 text-sm muted">For <span className="font-semibold text-current">{view.email}</span></p>
          </div>
          <div>
            <label className="label" htmlFor="new-password">New password</label>
            <div className="relative">
              <input id="new-password" type={show ? "text" : "password"} autoComplete="new-password" maxLength={128} autoFocus
                className="input pr-11" value={password} placeholder="8+ characters, a letter and a number"
                aria-invalid={!!errors.password} aria-describedby={errors.password ? "password-error" : undefined}
                onChange={(e) => setPassword(e.target.value)} />
              <button type="button" onClick={() => setShow((v) => !v)} aria-label={show ? "Hide password" : "Show password"}
                className="absolute inset-y-0 right-0 grid w-11 place-items-center text-zinc-500 hover:text-brand">
                <Icon name={show ? "eye-off" : "eye"} className="h-5 w-5" />
              </button>
            </div>
            {msg("password")}
          </div>
          <div>
            <label className="label" htmlFor="confirm-password">Confirm password</label>
            <input id="confirm-password" type={show ? "text" : "password"} autoComplete="new-password" maxLength={128}
              className="input" value={confirm} placeholder="Type it again"
              aria-invalid={!!errors.confirm} aria-describedby={errors.confirm ? "confirm-error" : undefined}
              onChange={(e) => setConfirm(e.target.value)} />
            {msg("confirm")}
          </div>
          {error && <ErrorNote>{error}</ErrorNote>}
          <BusyButton type="submit" className="btn-primary w-full py-3" busy={busy === "save"}>{busy === "save" ? "Saving…" : "Save new password"}</BusyButton>
        </form>
      )}
    </Shell>
  );
}
