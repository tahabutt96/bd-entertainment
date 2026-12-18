import { useState, type FormEvent } from "react";
import { useAuth } from "../../auth/AuthProvider";
import { Icon } from "../../components/Icon";
import { ImageUpload } from "../../components/ImageUpload";
import { Empty, ErrorNote, Modal, toast } from "../../components/ui";
import { api, type NewEvent } from "../../data/api";
import { sized } from "../../lib/cloudinary";
import { formatDate } from "../../lib/dates";
import { splitEvents } from "../../lib/events";
import { youtubeId, youtubeThumb } from "../../lib/youtube";
import type { EventDoc } from "../../types";
import { BusyButton, useBusy } from "../../components/busy";
import { ZoomButton } from "../../components/Lightbox";
import { useLive } from "../../data/useLive";
import { Pager, SearchBox } from "../../components/ListControls";
import { matchesQuery, paginate } from "../../lib/listing";

const blank: NewEvent = { title: "", description: "", date: "", location: "", coverUrl: undefined, media: [] };

/** ISO -> value for <input type="datetime-local"> in local time */
const toLocalInput = (iso: string) => {
  if (!iso) return "";
  const d = new Date(iso);
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
};

export function validateEvent(e: NewEvent): string | null {
  if (e.title.trim().length < 3) return "Give the event a title.";
  if (!e.date || Number.isNaN(new Date(e.date).getTime())) return "Pick a date and time.";
  if (!e.location.trim()) return "Where is it happening?";
  return null;
}

function EventForm({ initial, onDone }: { initial: EventDoc | null; onDone: () => void }) {
  const { user } = useAuth();
  const [e, setE] = useState<NewEvent>(initial ? { title: initial.title, description: initial.description, date: initial.date, location: initial.location, coverUrl: initial.coverUrl, media: initial.media } : blank);
  const [yt, setYt] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const { busy, run } = useBusy();
  const saving = busy !== null;

  const addYoutube = () => {
    if (!youtubeId(yt)) return setErr("Not a YouTube link");
    setErr(null);
    setE((x) => ({ ...x, media: [...x.media, { type: "youtube", url: yt.trim() }] }));
    setYt("");
  };

  async function submit(ev: FormEvent) {
    ev.preventDefault();
    const problem = validateEvent(e);
    setErr(problem);
    if (problem || !user) return;
    const clean: NewEvent = { ...e, title: e.title.trim(), location: e.location.trim(), description: e.description.trim() };
    if (!clean.coverUrl) delete clean.coverUrl;
    await run("save", async () => {
    try {
      if (initial) await api.updateEvent(initial.id, clean);
      else await api.createEvent(clean, user.uid);
      toast.ok(initial ? "Event updated" : "Event created 🎉");
      onDone();
    } catch {
      setErr("Couldn't save. Please try again.");
    }
    });
  }

  return (
    <form onSubmit={submit} className="space-y-4" noValidate>
      <div>
        <label className="label" htmlFor="t">Title</label>
        <input id="t" className="input" value={e.title} onChange={(x) => setE({ ...e, title: x.target.value })} placeholder="Friday Futsal Night" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="d">Date & time</label>
          <input id="d" type="datetime-local" className="input" value={toLocalInput(e.date)} onChange={(x) => setE({ ...e, date: x.target.value ? new Date(x.target.value).toISOString() : "" })} />
        </div>
        <div>
          <label className="label" htmlFor="l">Location</label>
          <input id="l" className="input" value={e.location} onChange={(x) => setE({ ...e, location: x.target.value })} placeholder="Kokan Ground, PECHS" />
        </div>
      </div>
      <div>
        <label className="label" htmlFor="desc">Description</label>
        <textarea id="desc" rows={3} className="input" value={e.description} onChange={(x) => setE({ ...e, description: x.target.value })} placeholder="What to bring, dress code, plan for the day…" />
      </div>

      <div>
        <span className="label">Cover photo</span>
        <div className="flex items-center gap-3">
          {e.coverUrl && <ZoomButton url={e.coverUrl} label="View cover photo" className="shrink-0 rounded-lg"><img src={sized(e.coverUrl, 300)} alt="" className="h-16 w-24 rounded-lg object-cover" /></ZoomButton>}
          <ImageUpload subfolder="events" label={e.coverUrl ? "Change cover" : "Upload cover"} onUploaded={(url) => setE((x) => ({ ...x, coverUrl: url }))} />
          {e.coverUrl && <button type="button" className="btn-danger" onClick={() => setE({ ...e, coverUrl: undefined })}>Remove</button>}
        </div>
      </div>

      <div>
        <span className="label">Gallery · photos & YouTube videos</span>
        <div className="flex flex-wrap gap-2">
          <ImageUpload subfolder="events" multiple label="Add photos" onUploaded={(url) => setE((x) => ({ ...x, media: [...x.media, { type: "image", url }], coverUrl: x.coverUrl ?? url }))} />
        </div>
        <div className="mt-2 flex gap-2">
          <input className="input" value={yt} onChange={(x) => setYt(x.target.value)} placeholder="Paste a YouTube link" onKeyDown={(x) => x.key === "Enter" && (x.preventDefault(), addYoutube())} />
          <button type="button" className="btn-ghost shrink-0" onClick={addYoutube}><Icon name="plus" className="h-4 w-4" />Add</button>
        </div>
        {e.media.length > 0 && (
          <div className="mt-3 grid grid-cols-4 gap-2 sm:grid-cols-6">
            {e.media.map((m, i) => {
              const id = m.type === "youtube" ? youtubeId(m.url) : null;
              return (
                <div key={i} className="group relative aspect-square overflow-hidden rounded-lg animate-zoom-in">
                  <img src={id ? youtubeThumb(id) : sized(m.url, 200)} alt="" className="h-full w-full object-cover" />
                  {id && <span className="absolute left-1 top-1 rounded bg-brand px-1 text-[10px] font-bold text-white">YT</span>}
                  <button type="button" onClick={() => setE({ ...e, media: e.media.filter((_, j) => j !== i) })} className="absolute right-1 top-1 grid h-6 w-6 place-items-center rounded-full bg-black/70 text-white opacity-100 transition sm:opacity-0 sm:group-hover:opacity-100" aria-label="Remove">
                    <Icon name="x" className="h-3.5 w-3.5" />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {err && <ErrorNote>{err}</ErrorNote>}
      <BusyButton className="btn-primary w-full py-3" busy={saving}>{saving ? "Saving…" : initial ? "Save changes" : "Create event"}</BusyButton>
    </form>
  );
}

export function AdminEvents() {
  const { data, loading, reload } = useLive(() => api.listEvents(), [], [{ kind: "events" }]);
  const [editing, setEditing] = useState<EventDoc | null | "new">(null);
  const [confirmDel, setConfirmDel] = useState<EventDoc | null>(null);
  const del = useBusy();
  const [query, setQuery] = useState("");
  const [pastPage, setPastPage] = useState(1);
  const { upcoming, past } = splitEvents((data ?? []).filter((e) => matchesQuery([e.title, e.location], query)));
  const pastShown = paginate(past, pastPage, 8);

  const Row = ({ e }: { e: EventDoc }) => (
    <li className="card flex items-center gap-3 p-3">
      {e.coverUrl ? <ZoomButton url={e.coverUrl} label={`View ${e.title} cover`} className="shrink-0 rounded-lg"><img src={sized(e.coverUrl, 200)} alt="" className="h-14 w-20 rounded-lg object-cover" /></ZoomButton> : <div className="h-14 w-20 shrink-0 rounded-lg bg-brand/10" />}
      <div className="min-w-0 flex-1">
        <p className="truncate font-semibold">{e.title}</p>
        <p className="text-xs muted">{formatDate(e.date)} · {e.media.length} media</p>
      </div>
      <button className="icon-btn" onClick={() => setEditing(e)} aria-label={`Edit ${e.title}`}><Icon name="edit" className="h-4 w-4" /></button>
      <button className="icon-btn text-red-500" onClick={() => setConfirmDel(e)} aria-label={`Delete ${e.title}`}><Icon name="trash" className="h-4 w-4" /></button>
    </li>
  );

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <p className="muted">Create events, then add photos and videos after they happen.</p>
        <button className="btn-primary" onClick={() => setEditing("new")}><Icon name="plus" className="h-4 w-4" />New event</button>
      </div>
      {(data?.length ?? 0) > 5 && <div className="mb-4"><SearchBox value={query} onChange={(q) => { setQuery(q); setPastPage(1); }} placeholder="Search events" /></div>}
      {loading ? <div className="skeleton h-40" /> : !data?.length ? <Empty icon="calendar" title="No events yet" /> : upcoming.length + past.length === 0 ? <Empty icon="calendar" title={`No event matches "${query}"`} /> : (
        <div className="space-y-6">
          {upcoming.length > 0 && (
            <section>
              <h2 className="mb-2 text-sm font-bold uppercase tracking-wider muted">Upcoming</h2>
              <ul className="space-y-2 stagger">{upcoming.map((e) => <Row key={e.id} e={e} />)}</ul>
            </section>
          )}
          {past.length > 0 && (
            <section>
              <h2 className="mb-2 text-sm font-bold uppercase tracking-wider muted">Past</h2>
              <ul className="space-y-2 stagger">{pastShown.items.map((e) => <Row key={e.id} e={e} />)}</ul>
              <Pager page={pastShown} onPage={setPastPage} />
            </section>
          )}
        </div>
      )}

      <Modal open={editing !== null} onClose={() => setEditing(null)} title={editing === "new" ? "New event" : "Edit event"} wide>
        {editing !== null && <EventForm initial={editing === "new" ? null : editing} onDone={() => { setEditing(null); void reload(); }} />}
      </Modal>
      <Modal open={!!confirmDel} onClose={() => setConfirmDel(null)} title="Delete event?">
        <p className="muted">"{confirmDel?.title}" and its gallery links will be removed from the site. Photos stay in Cloudinary.</p>
        <div className="mt-5 flex justify-end gap-2">
          <button className="btn-ghost" onClick={() => setConfirmDel(null)}>Cancel</button>
          <BusyButton className="btn bg-red-600 text-white hover:bg-red-700" busy={del.busy !== null} onClick={() => del.run("delete", async () => {
            try {
              await api.deleteEvent(confirmDel!.id);
              setConfirmDel(null);
              toast.ok("Event deleted");
              void reload();
            } catch {
              toast.err("Couldn't delete. Try again.");
            }
          })}>{del.busy ? "Deleting…" : "Delete"}</BusyButton>
        </div>
      </Modal>
    </div>
  );
}
