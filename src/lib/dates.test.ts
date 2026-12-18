import { monthKey, formatMonth } from "./dates";

describe("monthKey", () => {
  it("uses Karachi time at the month boundary", () => {
    // 2026-11-30 19:30 UTC is 2026-12-01 00:30 in Karachi (UTC+5)
    expect(monthKey(new Date("2026-11-30T19:30:00Z"))).toBe("2026-12");
  });
  it("returns the month for a mid-month date", () => {
    expect(monthKey(new Date("2026-12-15T10:00:00Z"))).toBe("2026-12");
  });
});

describe("formatMonth", () => {
  it("renders a readable month", () => {
    expect(formatMonth("2026-12")).toBe("December 2026");
  });
});
