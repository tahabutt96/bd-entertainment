import { useState } from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../auth/AuthProvider";
import { Splash } from "../components/Splash";
import { ErrorNote } from "../components/ui";

/** Email/password sign-ups land here until they click the link in their inbox. */
export function Verify() {
  const { account, loading, signOut, resendVerification, checkVerified } = useAuth();
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  if (loading) return <Splash />;
  if (!account) return <Navigate to="/signin" replace />;
  if (account.verified) return <Navigate to="/" replace />;

  async function check() {
    setBusy(true);
    setError(null);
    setNote(null);
    try {
      if (!(await checkVerified())) setError("Not confirmed yet. Open the email we sent and click the link, then try again.");
    } catch {
      setError("Couldn't check right now. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  async function resend() {
    setBusy(true);
    setError(null);
    const err = await resendVerification();
    setBusy(false);
    if (err) setError(err);
    else setNote("Sent again. Check your inbox and spam folder.");
  }

  return (
    <div className="bg-circuit grid min-h-screen place-items-center px-4">
      <div className="card w-full max-w-md p-8 text-center animate-fade-up">
        <img src="./brand/logo-mark.png" alt="" className="mx-auto mb-5 h-16 w-16 animate-float" />
        <h1 className="text-2xl font-bold">Confirm your email</h1>
        <p className="mt-2 text-sm muted">
          We sent a link to <span className="font-semibold">{account.email}</span>. Click it, then come back here and press the button
          below. Can't find it? Check your spam folder.
        </p>
        {note && <p className="mt-4 text-sm text-emerald-600 dark:text-emerald-400">{note}</p>}
        {error && <div className="mt-4"><ErrorNote>{error}</ErrorNote></div>}
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button className="btn-primary" onClick={check} disabled={busy}>I've confirmed it</button>
          <button className="btn-ghost" onClick={resend} disabled={busy}>Send again</button>
          <button className="btn-ghost" onClick={signOut}>Sign out</button>
        </div>
      </div>
    </div>
  );
}
