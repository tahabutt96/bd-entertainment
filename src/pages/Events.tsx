import { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../auth/AuthProvider";
import { EventCard } from "../components/EventCard";
import { Icon } from "../components/Icon";
import { Empty, PageHeader } from "../components/ui";
import { api } from "../data/api";
import { splitEvents } from "../lib/events";
import { useLive } from "../data/useLive";

export function Events() {
  const { isAdmin } = useAuth();
  const [tab, setTab] = useState<"upcoming" | "past">("upcoming");
  const { data, loading } = useLive(async () => splitEvents(await api.listEvents()), [], [{ kind: "events" }]);
  const list = data?.[tab] ?? [];

  return (
    <div>
      <PageHeader eyebrow="What's on" title="Events">
        {isAdmin && <Link to="/admin/events" className="btn-primary"><Icon name="plus" className="h-4 w-4" />New event</Link>}
      </PageHeader>

      <div className="relative mb-6 inline-grid grid-cols-2 rounded-xl bg-black/5 p-1 dark:bg-white/5" role="tablist">
        <span className={`absolute inset-y-1 w-[calc(50%-4px)] rounded-lg bg-white shadow transition-transform duration-300 dark:bg-ink-700 ${tab === "past" ? "translate-x-[calc(100%+0px)]" : ""}`} style={{ left: 4 }} />
        {(["upcoming", "past"] as const).map((t) => (
          <button key={t} role="tab" aria-selected={tab === t} onClick={() => setTab(t)} className={`relative z-10 whitespace-nowrap px-3 py-2 text-sm font-semibold capitalize transition sm:px-6 ${tab === t ? "" : "muted"}`}>
            {t === "past" ? "Past & memories" : "Upcoming"}
            {data && <span className="ml-1.5 text-xs opacity-60">{data[t].length}</span>}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{[0, 1, 2].map((i) => <div key={i} className="skeleton aspect-[4/3]" />)}</div>
      ) : list.length === 0 ? (
        <Empty icon="calendar" title={tab === "upcoming" ? "Nothing planned yet" : "No past events yet"}>
          {tab === "upcoming" ? <>Have an idea? <Link className="inline-flex min-h-10 items-center px-1 font-semibold text-brand" to="/ideas">Suggest it</Link></> : "Photos from our events will show up here."}
        </Empty>
      ) : (
        <div key={tab} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 stagger">
          {list.map((e) => <EventCard key={e.id} e={e} />)}
        </div>
      )}
    </div>
  );
}
