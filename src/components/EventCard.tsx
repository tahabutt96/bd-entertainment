import { Link } from "react-router-dom";
import type { EventDoc } from "../types";
import { formatDate, formatTime } from "../lib/dates";
import { sized } from "../lib/cloudinary";
import { Icon } from "./Icon";

export function DateBadge({ iso }: { iso: string }) {
  const d = new Date(iso);
  return (
    <div className="grid w-14 shrink-0 place-items-center rounded-xl bg-white/95 py-1.5 text-center text-ink shadow-lg dark:bg-ink-800/95 dark:text-white">
      <span className="text-[10px] font-bold uppercase tracking-wider text-brand">{d.toLocaleDateString("en-GB", { month: "short", timeZone: "Asia/Karachi" })}</span>
      <span className="font-display text-xl font-bold leading-none">{d.toLocaleDateString("en-GB", { day: "numeric", timeZone: "Asia/Karachi" })}</span>
    </div>
  );
}

export function EventCard({ e, extra }: { e: EventDoc; extra?: React.ReactNode }) {
  const photos = e.media.filter((m) => m.type === "image").length;
  const videos = e.media.filter((m) => m.type === "youtube").length;
  return (
    <Link to={`/events/${e.id}`} className="card card-hover group block overflow-hidden">
      <div className="relative aspect-[16/10] overflow-hidden bg-ink-700">
        {e.coverUrl ? (
          <img src={sized(e.coverUrl, 800)} alt="" loading="lazy" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110" />
        ) : (
          <div className="grid h-full place-items-center bg-gradient-to-br from-brand to-brand-900"><img src="./brand/logo-white.png" alt="" className="h-16 opacity-40" /></div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent" />
        <div className="absolute left-3 top-3"><DateBadge iso={e.date} /></div>
        {(photos > 0 || videos > 0) && (
          <div className="absolute bottom-3 right-3 flex gap-1.5">
            {photos > 0 && <span className="chip bg-black/50 text-white backdrop-blur"><Icon name="image" className="h-3.5 w-3.5" />{photos}</span>}
            {videos > 0 && <span className="chip bg-black/50 text-white backdrop-blur"><Icon name="play" className="h-3.5 w-3.5" />{videos}</span>}
          </div>
        )}
      </div>
      <div className="p-4">
        <h3 className="text-lg font-bold transition group-hover:text-brand">{e.title}</h3>
        <p className="mt-1 flex items-center gap-1.5 text-sm muted"><Icon name="clock" className="h-4 w-4" />{formatDate(e.date, { weekday: "short", day: "numeric", month: "short" })} · {formatTime(e.date)}</p>
        <p className="mt-0.5 flex items-center gap-1.5 text-sm muted"><Icon name="pin" className="h-4 w-4" />{e.location}</p>
        {extra}
      </div>
    </Link>
  );
}
