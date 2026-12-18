import { useAuth } from "../auth/AuthProvider";
import { ProfileForm } from "../components/ProfileForm";
import { PageHeader, toast, useAsync } from "../components/ui";
import { api } from "../data/api";
import { birthdayKey } from "../lib/birthdays";
import { birthdayRequired } from "../lib/auth-rules";
import { BIRTHDAY_OPTIONAL_EMAILS } from "../config";

export function Profile() {
  const { user, refresh } = useAuth();
  const dob = useAsync(() => api.getDob(user!.uid), [user?.uid]);
  if (!user) return null;
  return (
    <div className="mx-auto max-w-lg">
      <PageHeader eyebrow="Your account" title="My profile" />
      <div className="card p-6 animate-fade-up">
        {dob.loading ? (
          <div className="space-y-4"><div className="skeleton h-20 w-20 rounded-full" /><div className="skeleton h-10" /><div className="skeleton h-10" /></div>
        ) : (
          <ProfileForm
            email={user.email}
            initial={{ name: user.name, dob: dob.data ?? "", photoUrl: user.photoUrl }}
            submitLabel="Save changes"
            dobOptional={!birthdayRequired(user.email, BIRTHDAY_OPTIONAL_EMAILS)}
            onSubmit={async (v) => {
              await api.updateProfile(user.uid, { name: v.name, ...(v.photoUrl ? { photoUrl: v.photoUrl } : {}), ...(v.dob ? { birthday: birthdayKey(v.dob) } : {}) }, v.dob || null);
              await refresh();
              toast.ok("Profile saved");
            }}
          />
        )}
      </div>
    </div>
  );
}
