import { useState } from "react";
import { Link } from "react-router-dom";
import { Icon } from "../components/Icon";
import { Empty, PageHeader } from "../components/ui";
import { api } from "../data/api";
import { sized } from "../lib/cloudinary";
import { formatDate, formatPKR } from "../lib/dates";
import { splitEvents } from "../lib/events";
import { useLive } from "../data/useLive";

export function YearInReview() {
  const thisYear = Number(new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Karachi" }).slice(0, 4));
  const [year, setYear] = useState(thisYear);
  const { data, loading } = useLive(async () => {
    const { past } = splitEvents(await api.listEvents());
    const events = past.filter((e) => e.date.startsWith(String(year)) || new Date(e.date).getFullYear() === year).reverse();
    const counts = await Promise.all(events.map(async (e) => (await api.listRsvps(e.id)).filter((r) => r.status === "going").length));
    const months = await api.listMonths(year);
    return { events, counts, months };
  }, [year], [{ kind: "events" }, { kind: "months" }]);

  const stats = data && {
    events: data.events.length,
    photos: data.events.reduce((n, e) => n + e.media.filter((m) => m.type === "image").length, 0),
    videos: data.events.reduce((n, e) => n + e.media.filter((m) => m.type === "youtube").length, 0),
    smiles: data.counts.reduce((a, b) => a + b, 0),
    spent: Object.values(data.months).reduce((n, m) => n + m.spent, 0),
  };

  return (
    <div>
      <PageHeader eyebrow="Looking back" title={`Our ${year}`}>
        <div className="flex gap-1">
          <button className="icon-btn" onClick={() => setYear(year - 1)} aria-label="Previous year"><Icon name="back" /></button>
          <button className="icon-btn" onClick={() => setYear(year + 1)} disabled={year >= thisYear} aria-label="Next year"><Icon name="chevron" /></button>
        </div>
      </PageHeader>

      {loading || !stats ? <div className="skeleton h-40" /> : (
        <>
          <div className="mb-10 grid grid-cols-2 gap-3 sm:grid-cols-5 stagger">
            {[
              ["Events", stats.events, "calendar"],
              ["Photos", stats.photos, "image"],
              ["Videos", stats.videos, "play"],
              ["Attendances", stats.smiles, "users"],
              ["Spent on fun", formatPKR(stats.spent), "wallet"],
            ].map(([label, value, icon]) => (
              <div key={label as string} className="card p-4 text-center last:col-span-2 sm:last:col-span-1">
                <span className="mx-auto mb-2 grid h-10 w-10 place-items-center rounded-xl bg-brand/10 text-brand"><Icon name={icon as string} /></span>
                <p className="font-display text-2xl font-extrabold text-shimmer sm:text-3xl">{value}</p>
                <p className="text-xs font-semibold uppercase tracking-wider muted">{label}</p>
              </div>
            ))}
          </div>

          {data.events.length === 0 ? <Empty icon="star" title={`No events recorded for ${year}`} /> : (
            <ol className="relative space-y-8 border-l-2 border-brand/30 pl-6 sm:pl-10">
              {data.events.map((e, i) => {
                const photos = e.media.filter((m) => m.type === "image").slice(0, 4);
                return (
                  <li key={e.id} className="relative animate-fade-up" style={{ animationDelay: `${i * 0.08}s` }}>
                    <span className="absolute -left-[33px] top-1 grid h-4 w-4 place-items-center rounded-full bg-brand ring-4 ring-paper dark:ring-ink sm:-left-[49px]" />
                    <p className="eyebrow">{formatDate(e.date, { month: "long" })}</p>
                    <Link to={`/events/${e.id}`} className="group mt-1 block">
                      <h3 className="text-xl font-bold group-hover:text-brand">{e.title}</h3>
                      <p className="text-sm muted">{data.counts[i]} people · {e.location}</p>
                      {photos.length > 0 && (
                        <div className="mt-3 grid grid-cols-4 gap-2">
                          {photos.map((m, j) => <img key={j} src={sized(m.url, 400)} alt="" loading="lazy" className="aspect-square w-full rounded-xl object-cover transition duration-500 group-hover:scale-[1.03]" />)}
                        </div>
                      )}
                    </Link>
                  </li>
                );
              })}
            </ol>
          )}
        </>
      )}
    </div>
  );
}
