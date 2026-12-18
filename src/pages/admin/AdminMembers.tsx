import { useAuth } from "../../auth/AuthProvider";
import { Avatar, Empty, toast } from "../../components/ui";
import { api } from "../../data/api";
import { BusyButton, useBusy } from "../../components/busy";
import type { UserDoc } from "../../types";
import { ZoomButton } from "../../components/Lightbox";
import { fullSize } from "../../lib/cloudinary";
import { useLive } from "../../data/useLive";

export function AdminMembers() {
  const { user: me } = useAuth();
  const { data, reload, loading } = useLive(() => api.listUsers(), [], [{ kind: "users" }]);
  const pending = data?.filter((u) => u.status === "pending") ?? [];
  const members = data?.filter((u) => u.status === "approved") ?? [];
  const rejected = data?.filter((u) => u.status === "rejected") ?? [];

  const { busy, run } = useBusy();

  // One action at a time: repeat clicks are ignored until the change is saved.
  function act(key: string, fn: () => Promise<void>, msg: string) {
    return run(key, async () => {
      try {
        await fn();
        toast.ok(msg);
        await reload();
      } catch {
        toast.err("Couldn't update. Try again.");
      }
    }).catch(() => {});
  }
  const btn = (key: string) => ({ busy: busy === key, disabled: busy !== null });

  const Row = ({ u, children }: { u: UserDoc; children: React.ReactNode }) => (
    <li className="flex flex-wrap items-center gap-3 px-4 py-3">
      <ZoomButton url={fullSize(u.photoUrl)} label={`View ${u.name}'s photo`} className="shrink-0 rounded-full"><Avatar name={u.name} url={u.photoUrl} size={36} /></ZoomButton>
      <div className="min-w-0 flex-1">
        <p className="truncate font-semibold">{u.name} {u.role === "admin" && <span className="chip ml-1 bg-brand/10 text-brand">Admin</span>}</p>
        <p className="truncate text-xs muted">{u.email}</p>
      </div>
      <div className="flex gap-2">{children}</div>
    </li>
  );

  if (loading && !data) return <div className="skeleton h-64" />;
  return (
    <div className="space-y-6">
      <section>
        <h2 className="mb-2 flex items-center gap-2 font-bold">Waiting for approval {pending.length > 0 && <span className="chip bg-amber-400/20 text-amber-700 dark:text-amber-300">{pending.length}</span>}</h2>
        {pending.length === 0 ? <Empty icon="users" title="No one waiting" /> : (
          <ul className="card divide-y divide-black/5 dark:divide-white/5 ring-2 ring-amber-400/40">
            {pending.map((u) => (
              <Row key={u.uid} u={u}>
                <BusyButton {...btn(`decline:${u.uid}`)} className="btn-danger px-3 py-1.5" onClick={() => act(`decline:${u.uid}`, () => api.setStatus(u.uid, "rejected"), "Request declined")}>Decline</BusyButton>
                <BusyButton {...btn(`approve:${u.uid}`)} className="btn-primary px-3 py-1.5" onClick={() => act(`approve:${u.uid}`, () => api.setStatus(u.uid, "approved"), `${u.name.split(" ")[0]} approved`)}>Approve</BusyButton>
              </Row>
            ))}
          </ul>
        )}
      </section>
      <section>
        <h2 className="mb-2 font-bold">Members <span className="muted">· {members.length}</span></h2>
        <ul className="card divide-y divide-black/5 dark:divide-white/5">
          {members.map((u) => (
            <Row key={u.uid} u={u}>
              {u.uid !== me?.uid && (u.role === "admin"
                ? <BusyButton {...btn(`demote:${u.uid}`)} className="btn-ghost px-3 py-1.5 text-xs" onClick={() => act(`demote:${u.uid}`, () => api.setRole(u.uid, "member"), "Admin removed")}>Remove admin</BusyButton>
                : <BusyButton {...btn(`promote:${u.uid}`)} className="btn-ghost px-3 py-1.5 text-xs" onClick={() => act(`promote:${u.uid}`, () => api.setRole(u.uid, "admin"), `${u.name.split(" ")[0]} is now an admin`)}>Make admin</BusyButton>)}
              {u.uid !== me?.uid && <BusyButton {...btn(`remove:${u.uid}`)} className="btn-danger px-3 py-1.5 text-xs" onClick={() => act(`remove:${u.uid}`, async () => { await api.setStatus(u.uid, "rejected"); if (u.role === "admin") await api.setRole(u.uid, "member"); }, "Access removed")}>Remove</BusyButton>}
            </Row>
          ))}
        </ul>
      </section>
      {rejected.length > 0 && (
        <section>
          <h2 className="mb-2 font-bold muted">Declined / removed</h2>
          <ul className="card divide-y divide-black/5 opacity-80 dark:divide-white/5">
            {rejected.map((u) => (
              <Row key={u.uid} u={u}><BusyButton {...btn(`restore:${u.uid}`)} className="btn-ghost px-3 py-1.5 text-xs" onClick={() => act(`restore:${u.uid}`, () => api.setStatus(u.uid, "approved"), "Access restored")}>Restore</BusyButton></Row>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
