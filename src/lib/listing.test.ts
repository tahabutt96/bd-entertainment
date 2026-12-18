import { describe, expect, it } from "vitest";
import { matchesQuery, paginate } from "./listing";

describe("matchesQuery", () => {
  const bilal = ["Bilal Ahmed", "bahmed@bitdevglobal.com"];
  it("matches part of a name or email, ignoring case and spaces", () => {
    expect(matchesQuery(bilal, "bilal")).toBe(true);
    expect(matchesQuery(bilal, "  AHMED ")).toBe(true);
    expect(matchesQuery(bilal, "bitdevglobal")).toBe(true);
  });
  it("needs every word to match somewhere", () => {
    expect(matchesQuery(bilal, "bilal bitdev")).toBe(true);
    expect(matchesQuery(bilal, "bilal sandline")).toBe(false);
  });
  it("an empty search matches everyone", () => {
    expect(matchesQuery(bilal, "")).toBe(true);
    expect(matchesQuery(bilal, "   ")).toBe(true);
  });
  it("skips missing fields", () => {
    expect(matchesQuery(["Zahid", undefined], "zahid")).toBe(true);
  });
});

describe("paginate", () => {
  const nine = Array.from({ length: 9 }, (_, i) => i + 1);
  it("cuts the list into pages and reports the range shown", () => {
    expect(paginate(nine, 1, 4)).toEqual({ items: [1, 2, 3, 4], page: 1, pages: 3, from: 1, to: 4, total: 9 });
    expect(paginate(nine, 3, 4)).toEqual({ items: [9], page: 3, pages: 3, from: 9, to: 9, total: 9 });
  });
  it("keeps the page in range when the list shrinks (e.g. after a search)", () => {
    expect(paginate(nine, 7, 4).page).toBe(3);
    expect(paginate(nine, 0, 4).page).toBe(1);
  });
  it("an empty list is one empty page", () => {
    expect(paginate([], 2, 10)).toEqual({ items: [], page: 1, pages: 1, from: 0, to: 0, total: 0 });
  });
});
