import { Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthProvider";
import { ProfileForm } from "../components/ProfileForm";
import { Splash } from "../components/Splash";
import { BIRTHDAY_OPTIONAL_EMAILS, COMPANY_DOMAIN } from "../config";
import { api } from "../data/api";
import { birthdayRequired, initialStatus } from "../lib/auth-rules";
import { birthdayKey } from "../lib/birthdays";

export function Welcome() {
  const { account, user, loading, refresh } = useAuth();
  const nav = useNavigate();
  if (loading) return <Splash />;
  if (!account) return <Navigate to="/signin" replace />;
  if (!account.verified) return <Navigate to="/verify" replace />;
  if (user) return <Navigate to="/" replace />;

  return (
    <div className="bg-circuit grid min-h-screen place-items-center px-4 py-10">
      <div className="card w-full max-w-md p-6 animate-fade-up sm:p-8">
        <img src="./brand/logo-mark.png" alt="" className="mb-4 h-12 w-12" />
        <p className="eyebrow">Welcome aboard</p>
        <h1 className="mt-1 text-2xl font-bold">Set up your profile</h1>
        <p className="mb-6 mt-1 text-sm muted">This takes 20 seconds, and you only do it once.</p>
        <ProfileForm
          email={account.email ?? ""}
          initial={{ name: account.name, dob: "", photoUrl: account.photoUrl }}
          submitLabel="Join BD Entertainment"
          dobOptional={!birthdayRequired(account.email, BIRTHDAY_OPTIONAL_EMAILS)}
          onSubmit={async (v) => {
            await api.createUser(
              {
                uid: account.uid,
                name: v.name,
                email: account.email ?? "",
                ...(v.photoUrl ? { photoUrl: v.photoUrl } : {}),
                ...(v.dob ? { birthday: birthdayKey(v.dob) } : {}),
                role: "member",
                status: initialStatus(account.email, COMPANY_DOMAIN),
                createdAt: Date.now(),
              },
              v.dob || null,
            );
            await refresh();
            nav("/", { replace: true });
          }}
        />
      </div>
    </div>
  );
}
