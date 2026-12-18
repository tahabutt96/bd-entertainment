import { Navigate } from "react-router-dom";
import { useAuth } from "../auth/AuthProvider";
import { Splash } from "../components/Splash";

export function Pending() {
  const { account, user, loading, signOut, refresh } = useAuth();
  if (loading) return <Splash />;
  if (!account) return <Navigate to="/signin" replace />;
  if (!account.verified) return <Navigate to="/verify" replace />;
  if (!user) return <Navigate to="/welcome" replace />;
  if (user.status === "approved") return <Navigate to="/" replace />;
  const rejected = user.status === "rejected";

  return (
    <div className="bg-circuit grid min-h-screen place-items-center px-4">
      <div className="card w-full max-w-md p-8 text-center animate-fade-up">
        <img src="./brand/logo-mark.png" alt="" className={`mx-auto mb-5 h-16 w-16 ${rejected ? "grayscale" : "animate-float"}`} />
        <h1 className="text-2xl font-bold">{rejected ? "Request declined" : "Waiting for approval"}</h1>
        <p className="mt-2 text-sm muted">
          {rejected
            ? "An admin didn't approve this account. If you think that's a mistake, speak to the BD Entertainment team."
            : `Thanks, ${user.name.split(" ")[0]}! Because you signed in with ${user.email}, an admin needs to confirm you're on the team. Check back soon.`}
        </p>
        <div className="mt-6 flex justify-center gap-2">
          {!rejected && <button className="btn-primary" onClick={refresh}>Check again</button>}
          <button className="btn-ghost" onClick={signOut}>Sign out</button>
        </div>
      </div>
    </div>
  );
}
