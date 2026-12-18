import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../auth/AuthProvider";
import { Countdown } from "../components/Countdown";
import { EventCard } from "../components/EventCard";
import { Icon } from "../components/Icon";
import { Avatar, AvatarStack, Stat } from "../components/ui";
import { api } from "../data/api";
import { birthdaysInMonth } from "../lib/birthdays";
import { sized } from "../lib/cloudinary";
import { formatDate, formatMonth, formatPKR, formatTime, monthKey } from "../lib/dates";
import { splitEvents } from "../lib/events";
import { canSubmitPayment } from "../lib/payments";
import { useLive } from "../data/useLive";

export function Home() {
  const { user } = useAuth();
  const month = monthKey();
  const [nextId, setNextId] = useState<string | undefined>();
  const data = useLive(async () => {
    const [events, users, totals, mine] = await Promise.all([api.listEvents(), api.listUsers(), api.getMonth(month), api.listMyPayments(user!.uid)]);
    const { upcoming, past } = splitEvents(events);
    const next = upcoming[0];
    const going = next ? (await api.listRsvps(next.id)).filter((r) => r.status === "going") : [];
    return { upcoming, past, next, going, users, totals, mine };
  }, [user?.uid], [
    { kind: "events" }, { kind: "users" }, { kind: "months" }, { kind: "myPayments", uid: user?.uid ?? "" },
    ...(nextId ? [{ kind: "rsvps" as const, eventId: nextId }] : []),
  ]);
  const loadedNext = data.data?.next?.id;
  useEffect(() => setNextId(loadedNext), [loadedNext]);

  const first = user?.name.split(" ")[0] ?? "";
  const hour = Number(new Date().toLocaleString("en-GB", { hour: "numeric", hour12: false, timeZone: "Asia/Karachi" }));
  const greet = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";

  if (data.loading || !data.data) {
    return (
      <div className="space-y-6">
        <div className="skeleton h-10 w-72" />
        <div className="skeleton h-72" />
        <div className="grid gap-4 md:grid-cols-3"><div className="skeleton h-40" /><div className="skeleton h-40" /><div className="skeleton h-40" /></div>
      </div>
    );
  }
  const { next, going, upcoming, past, users, totals, mine } = data.data;
  const paid = mine.find((p) => p.month === month && p.status === "confirmed");
  const pending = !paid && !canSubmitPayment(mine, month);
  const bdays = birthdaysInMonth(users.filter((u) => u.status === "approved"), Number(month.slice(5)));
  const todayKey = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Karachi" }).slice(5);
  const balance = totals.collected - totals.spent;
  // Latest photos from past events, each photo once.
  const seen = new Set<string>();
  const memories = past
    .flatMap((e) => e.media.filter((m) => m.type === "image").map((m) => ({ ...m, e })))
    .filter((m) => !seen.has(m.url) && !!seen.add(m.url))
    .slice(0, 5);

  return (
    <div className="space-y-8">
      <section className="animate-fade-up">
        <p className="muted">{greet},</p>
        <h1 className="text-3xl font-bold sm:text-4xl">
          {first} <span className="inline-block origin-[70%_70%] animate-[pop_0.6s_ease_0.4s_both]">👋</span>
        </h1>
      </section>

      {/* Next event hero */}
      {next ? (
        <Link to={`/events/${next.id}`} className="group relative block overflow-hidden rounded-3xl bg-ink text-white shadow-2xl shadow-brand/10 animate-fade-up" style={{ animationDelay: "0.08s" }}>
          {next.coverUrl && <img src={sized(next.coverUrl, 1400)} alt="" className="absolute inset-0 h-full w-full object-cover opacity-50 transition-transform duration-[1.5s] group-hover:scale-105" />}
          <div className="absolute inset-0 bg-gradient-to-r from-ink via-ink/80 to-transparent" />
          <div className="relative flex flex-col gap-6 p-6 sm:p-10 md:flex-row md:items-end md:justify-between">
            <div className="max-w-lg">
              <span className="chip bg-brand text-white"><span className="h-1.5 w-1.5 animate-pulse rounded-full bg-white" />Next up</span>
              <h2 className="mt-3 text-3xl font-extrabold sm:text-5xl">{next.title}</h2>
              <p className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-white/80">
                <span className="flex items-center gap-1.5"><Icon name="clock" className="h-4 w-4" />{formatDate(next.date)} · {formatTime(next.date)}</span>
                <span className="flex items-center gap-1.5"><Icon name="pin" className="h-4 w-4" />{next.location}</span>
              </p>
              {going.length > 0 && (
                <div className="mt-4 flex items-center gap-3"><AvatarStack people={going} /><span className="text-sm text-white/80">{going.length} going</span></div>
              )}
            </div>
            <div className="space-y-3">
              <Countdown to={next.date} />
              <span className="btn bg-white text-ink group-hover:bg-brand group-hover:text-white">View & RSVP <Icon name="chevron" className="h-4 w-4 transition-transform group-hover:translate-x-1" /></span>
            </div>
          </div>
        </Link>
      ) : (
        <div className="card p-8 text-center muted">No upcoming events yet. Got an idea? <Link to="/ideas" className="inline-flex min-h-10 items-center px-1 font-semibold text-brand">Suggest one →</Link></div>
      )}

      <div className="grid gap-4 md:grid-cols-3 stagger">
        {/* Fund */}
        <div className="card p-5 md:col-span-2">
          <div className="flex items-center justify-between">
            <h2 className="font-bold">Team fund · {formatMonth(month)}</h2>
            <Link to="/pay" className="-my-2 inline-flex min-h-10 items-center px-2 text-sm font-semibold text-brand hover:underline">Details</Link>
          </div>
          <div className="mt-4 grid grid-cols-3 gap-4">
            <Stat label="Collected" value={formatPKR(totals.collected)} />
            <Stat label="Spent" value={formatPKR(totals.spent)} />
            <Stat label="Balance" value={formatPKR(balance)} accent />
          </div>
          <div className="mt-5 h-2 overflow-hidden rounded-full bg-black/5 dark:bg-white/10">
            <div className="h-full rounded-full bg-gradient-to-r from-brand to-orange-400 transition-all duration-1000" style={{ width: `${totals.collected ? Math.min(100, (totals.spent / totals.collected) * 100) : 0}%` }} />
          </div>
          <p className="mt-2 text-xs muted">{totals.collected ? Math.round((totals.spent / totals.collected) * 100) : 0}% of this month's collection spent on events</p>
        </div>

        {/* My status */}
        <div className={`card relative overflow-hidden p-5 ${paid ? "" : "ring-2 ring-brand/40"}`}>
          <h2 className="font-bold">Your {formatMonth(month).split(" ")[0]} contribution</h2>
          {paid ? (
            <div className="mt-4 flex items-center gap-3">
              <span className="grid h-12 w-12 place-items-center rounded-full bg-emerald-500 text-white animate-zoom-in"><Icon name="check" /></span>
              <div><p className="font-semibold">Paid, thank you!</p><p className="text-sm muted">{formatPKR(paid.amount)} confirmed</p></div>
            </div>
          ) : pending ? (
            <div className="mt-4 flex items-center gap-3">
              <span className="grid h-12 w-12 place-items-center rounded-full bg-amber-400 text-white"><Icon name="clock" /></span>
              <div><p className="font-semibold">Waiting for confirmation</p><p className="text-sm muted">An admin will confirm soon</p></div>
            </div>
          ) : (
            <>
              <p className="mt-3 text-sm muted">Scan a QR code and let us know. It takes a minute.</p>
              <Link to="/pay" className="btn-primary mt-4 w-full">Pay now <Icon name="chevron" className="h-4 w-4" /></Link>
            </>
          )}
        </div>
      </div>

      {/* Birthdays */}
      {bdays.length > 0 && (
        <section className="animate-fade-up">
          <h2 className="mb-3 flex items-center gap-2 text-xl font-bold"><Icon name="cake" className="h-5 w-5 text-brand" />Birthdays this month</h2>
          <div className="-mx-4 flex snap-x gap-3 overflow-x-auto px-4 pb-2 sm:mx-0 sm:px-0">
            {bdays.map((u) => {
              const isToday = u.birthday === todayKey;
              return (
                <div key={u.uid} className={`card flex min-w-[180px] snap-start items-center gap-3 p-3 ${isToday ? "bg-gradient-to-br from-brand to-orange-500 text-white" : ""}`}>
                  <Avatar name={u.name} url={u.photoUrl} size={44} />
                  <div>
                    <p className="text-sm font-semibold leading-tight">{u.name}</p>
                    <p className={`text-xs ${isToday ? "text-white/90" : "muted"}`}>{isToday ? "🎉 Today!" : new Date(`2000-${u.birthday}`).toLocaleDateString("en-GB", { day: "numeric", month: "short" })}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* More upcoming */}
      {upcoming.length > 1 && (
        <section>
          <div className="mb-3 flex items-end justify-between"><h2 className="text-xl font-bold">Also coming up</h2><Link to="/events" className="text-sm font-semibold text-brand">All events</Link></div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 stagger">{upcoming.slice(1, 4).map((e) => <EventCard key={e.id} e={e} />)}</div>
        </section>
      )}

      {/* Memories */}
      {memories.length > 0 && (
        <section>
          <div className="mb-3 flex items-end justify-between"><h2 className="text-xl font-bold">Recent memories</h2><Link to="/year" className="-mb-2 inline-flex min-h-10 items-center px-2 text-sm font-semibold text-brand">Our year</Link></div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 stagger">
            {memories.map((m, i) => (
              <Link key={i} to={`/events/${m.e.id}`} className={`group relative overflow-hidden rounded-2xl ${i === 0 ? "col-span-2 row-span-2 aspect-square sm:col-span-1 sm:row-span-2 sm:aspect-auto" : "aspect-square"}`}>
                <img src={sized(m.url, 700)} alt="" loading="lazy" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110" />
                <span className="absolute inset-x-0 bottom-0 translate-y-full bg-gradient-to-t from-black/80 p-3 text-sm font-semibold text-white transition-transform duration-300 group-hover:translate-y-0">{m.e.title}</span>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
