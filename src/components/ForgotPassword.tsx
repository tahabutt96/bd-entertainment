import { useEffect, useState, type FormEvent } from "react";
import { useAuth } from "../auth/AuthProvider";
import { fieldErrors } from "../lib/email-auth";
import { BusyButton, useBusy } from "./busy";
import { Icon } from "./Icon";
import { ErrorNote, Modal } from "./ui";

/** Its own dialog: type your email, get a reset link, then a clear "check your inbox" screen. */
export function ForgotPassword({ open, initialEmail, onClose }: { open: boolean; initialEmail: string; onClose: () => void }) {
  const { resetPassword } = useAuth();
  const [email, setEmail] = useState(initialEmail);
  const [fieldError, setFieldError] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [sentTo, setSentTo] = useState<string | null>(null);
  const { busy, run } = useBusy();

  // Fresh state each time it opens.
  useEffect(() => {
    if (open) { setEmail(initialEmail); setFieldError(null); setError(null); setSentTo(null); }
  }, [open, initialEmail]);

  function submit(e?: FormEvent) {
    e?.preventDefault();
    const problem = fieldErrors("signin", { email, password: "x", confirm: "" }).email;
    setFieldError(problem ?? null);
    setError(null);
    if (problem) return;
    void run("send", async () => {
      const err = await resetPassword(email.trim());
      if (err) setError(err);
      else setSentTo(email.trim());
    });
  }

  return (
    <Modal open={open} onClose={onClose} title="Reset your password">
      {sentTo ? (
        <div className="text-center animate-fade-up">
          <div className="mx-auto mb-4 grid h-14 w-14 place-items-center rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
            <Icon name="check" className="h-7 w-7" />
          </div>
          <h3 className="text-lg font-bold">Check your inbox</h3>
          <p className="mt-2 text-sm muted">
            If <span className="font-semibold text-current">{sentTo}</span> has a password account, a reset link from
            {" "}<span className="font-semibold text-current">BD Entertainment</span> is on its way. It can take a minute.
          </p>
          <ul className="mt-4 space-y-1.5 rounded-xl bg-black/5 p-3 text-left text-sm dark:bg-white/5">
            <li>• Not there? Look in <b>Junk / Spam</b> and mark it <b>Not junk</b>.</li>
            <li>• Signed up with Google? You don't need a password, just use <b>Continue with Google</b>.</li>
          </ul>
          <div className="mt-5 flex gap-2">
            <button type="button" className="btn-ghost flex-1 border border-black/10 dark:border-white/10" onClick={() => setSentTo(null)}>Try another email</button>
            <button type="button" className="btn-primary flex-1" onClick={onClose}>Back to sign in</button>
          </div>
        </div>
      ) : (
        <form onSubmit={submit} noValidate className="space-y-4">
          <p className="text-sm muted">Enter the email you signed up with and we'll send you a link to choose a new password.</p>
          <div>
            <label className="label" htmlFor="reset-email">Email</label>
            <input
              id="reset-email" type="email" autoComplete="email" inputMode="email" maxLength={254} autoFocus
              className={"input" + (fieldError ? " border-red-500 focus:border-red-500 focus:ring-red-500/15" : "")}
              value={email} placeholder="you@bitdevglobal.com"
              aria-invalid={!!fieldError} aria-describedby={fieldError ? "reset-email-error" : undefined}
              onChange={(e) => setEmail(e.target.value)}
            />
            {fieldError && <p id="reset-email-error" className="mt-1 text-xs font-medium text-red-600 dark:text-red-400">{fieldError}</p>}
          </div>
          {error && <ErrorNote>{error}</ErrorNote>}
          <BusyButton type="submit" className="btn-primary w-full py-3" busy={busy === "send"}>
            {busy === "send" ? "Sending…" : "Send reset link"}
          </BusyButton>
        </form>
      )}
    </Modal>
  );
}
