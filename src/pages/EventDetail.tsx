import { Link, useParams } from "react-router-dom";
import { useAuth } from "../auth/AuthProvider";
import { Countdown } from "../components/Countdown";
import { Gallery } from "../components/Gallery";
import { Icon } from "../components/Icon";
import { Avatar, Empty, toast } from "../components/ui";
import { api } from "../data/api";
import { fullSize, sized } from "../lib/cloudinary";
import { formatDate, formatTime } from "../lib/dates";
import type { RsvpStatus } from "../types";
import { BusyButton, useBusy } from "../components/busy";
import { ZoomButton } from "../components/Lightbox";
import { useLive } from "../data/useLive";

export function EventDetail() {
  const { id = "" } = useParams();
  const { user, isAdmin } = useAuth();
  const ev = useLive(() => api.getEvent(id), [id], [{ kind: "event", id }]);
  const rs = useLive(() => api.listRsvps(id), [id], [{ kind: "rsvps", eventId: id }]);
  const { busy, run } = useBusy();

  if (ev.loading) return <div className="space-y-4"><div className="skeleton h-72" /><div className="skeleton h-8 w-1/2" /></div>;
  const e = ev.data;
  if (!e) return <Empty title="Event not found"><Link to="/events" className="text-brand">Back to events</Link></Empty>;

  const upcoming = new Date(e.date).getTime() > Date.now();
  const going = (rs.data ?? []).filter((r) => r.status === "going");
  const mine = rs.data?.find((r) => r.uid === user?.uid)?.status;

  async function rsvp(status: RsvpStatus) {
    if (!user || status === mine) return;
    await run(status, async () => {
    const me = { uid: user.uid, name: user.name, photoUrl: user.photoUrl, status };
    rs.setData([...(rs.data ?? []).filter((r) => r.uid !== user.uid), me]);
    try {
      await api.setRsvp(id, me);
      toast.ok(status === "going" ? "You're in! 🎉" : "Got it, maybe next time");
    } catch {
      toast.err("Couldn't save your RSVP");
      void rs.reload();
    }
    });
  }

  return (
    <article>
      <Link to="/events" className="-ml-2 mb-2 inline-flex min-h-10 items-center gap-1 rounded-full px-2 text-sm font-semibold muted hover:text-brand"><Icon name="back" className="h-4 w-4" />Events</Link>
      <div className="relative overflow-hidden rounded-3xl bg-ink text-white animate-fade-up">
        {e.coverUrl && <img src={sized(e.coverUrl, 1600)} alt="" className="absolute inset-0 h-full w-full object-cover opacity-60" />}
        <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/50 to-transparent" />
        {e.coverUrl && (
          <ZoomButton url={e.coverUrl} label="View cover photo" className="absolute inset-0 z-10 flex items-start justify-end p-4">
            <span className="grid h-10 w-10 place-items-center rounded-full bg-black/40 text-white backdrop-blur transition hover:bg-black/60"><Icon name="expand" className="h-4 w-4" /></span>
          </ZoomButton>
        )}
        <div className="pointer-events-none relative z-10 flex min-h-[280px] flex-col justify-end p-6 sm:min-h-[360px] sm:p-10">
          <span className={`chip mb-3 w-fit ${upcoming ? "bg-brand text-white" : "bg-white/20 text-white backdrop-blur"}`}>{upcoming ? "Upcoming" : "Memories"}</span>
          <h1 className="text-3xl font-extrabold sm:text-5xl">{e.title}</h1>
          <p className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm text-white/85">
            <span className="flex items-center gap-1.5"><Icon name="clock" className="h-4 w-4" />{formatDate(e.date)} · {formatTime(e.date)}</span>
            <span className="flex items-center gap-1.5"><Icon name="pin" className="h-4 w-4" />{e.location}</span>
          </p>
          {upcoming && <div className="mt-5"><Countdown to={e.date} /></div>}
        </div>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          {e.description && <p className="whitespace-pre-line text-lg leading-relaxed animate-fade-up">{e.description}</p>}
          {e.media.length > 0 ? (
            <section>
              <h2 className="mb-3 text-xl font-bold">Photos & videos</h2>
              <Gallery items={e.media} />
            </section>
          ) : !upcoming && (
            <Empty icon="image" title="No photos yet">{isAdmin ? <Link to="/admin/events" className="text-brand">Add some in Admin</Link> : "Check back soon."}</Empty>
          )}
        </div>

        <aside className="space-y-4">
          {upcoming && (
            <div className="card p-5 animate-fade-up">
              <h2 className="font-bold">Are you coming?</h2>
              <div className="mt-3 grid grid-cols-2 gap-2">
                <BusyButton busy={busy === "going"} disabled={busy !== null} onClick={() => rsvp("going")} className={mine === "going" ? "btn-primary" : "btn-ghost"} aria-pressed={mine === "going"}>
                  {busy !== "going" && <Icon name="check" className={`h-4 w-4 ${mine === "going" ? "animate-pop" : ""}`} />}Going
                </BusyButton>
                <BusyButton busy={busy === "not_going"} disabled={busy !== null} onClick={() => rsvp("not_going")} className={mine === "not_going" ? "btn bg-ink text-white dark:bg-white dark:text-ink" : "btn-ghost"} aria-pressed={mine === "not_going"}>
                  Can't make it
                </BusyButton>
              </div>
            </div>
          )}
          <div className="card p-5 animate-fade-up" style={{ animationDelay: "0.1s" }}>
            <h2 className="font-bold">{upcoming ? "Who's going" : "Who came"} <span className="muted">· {going.length}</span></h2>
            {going.length === 0 ? (
              <p className="mt-2 text-sm muted">Be the first!</p>
            ) : (
              <ul className="mt-3 space-y-2.5 stagger">
                {going.map((r) => (
                  <li key={r.uid} className="flex items-center gap-3"><ZoomButton url={fullSize(r.photoUrl)} label={`View ${r.name}'s photo`} className="shrink-0 rounded-full"><Avatar name={r.name} url={r.photoUrl} size={32} /></ZoomButton><span className="text-sm font-medium">{r.name}</span></li>
                ))}
              </ul>
            )}
          </div>
        </aside>
      </div>
    </article>
  );
}
