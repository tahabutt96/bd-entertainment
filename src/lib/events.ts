import type { EventDoc } from "../types";

export function splitEvents(events: EventDoc[], now: Date = new Date()) {
  const t = now.getTime();
  const upcoming = events.filter((e) => new Date(e.date).getTime() >= t).sort((a, b) => a.date.localeCompare(b.date));
  const past = events.filter((e) => new Date(e.date).getTime() < t).sort((a, b) => b.date.localeCompare(a.date));
  return { upcoming, past };
}
