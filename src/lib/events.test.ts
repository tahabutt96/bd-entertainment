import { splitEvents } from "./events";
import type { EventDoc } from "../types";

const ev = (id: string, date: string): EventDoc => ({
  id, title: id, description: "", date, location: "", media: [], createdBy: "a", createdAt: 0,
});

describe("splitEvents", () => {
  it("splits by now, upcoming soonest first and past newest first", () => {
    const now = new Date("2026-12-18T12:00:00Z");
    const { upcoming, past } = splitEvents(
      [ev("old", "2026-10-01T10:00:00Z"), ev("later", "2027-01-05T10:00:00Z"), ev("tonight", "2026-12-18T15:00:00Z"), ev("yesterday", "2026-12-17T15:00:00Z")],
      now,
    );
    expect(upcoming.map((e) => e.id)).toEqual(["tonight", "later"]);
    expect(past.map((e) => e.id)).toEqual(["yesterday", "old"]);
  });
});
