import { useAuth } from "../auth/AuthProvider";
import { ProfileForm } from "../components/ProfileForm";
import { PageHeader, toast, useAsync } from "../components/ui";
import { api } from "../data/api";
import { birthdayKey } from "../lib/birthdays";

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
            onSubmit={async (v) => {
              await api.updateProfile(user.uid, { name: v.name, ...(v.photoUrl ? { photoUrl: v.photoUrl } : {}), birthday: birthdayKey(v.dob) }, v.dob);
              await refresh();
              toast.ok("Profile saved");
            }}
          />
        )}
      </div>
    </div>
  );
}
