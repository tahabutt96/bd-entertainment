import { stripUndefined, paymentId, eventUpdate } from "./firestore-shape";

describe("stripUndefined", () => {
  it("drops undefined fields Firestore would reject", () => {
    expect(stripUndefined({ uid: "u", photoUrl: undefined, status: "going" })).toEqual({ uid: "u", status: "going" });
  });
});

describe("paymentId", () => {
  it("is one document per member per month", () => {
    expect(paymentId("abc", "2026-12")).toBe("abc_2026-12");
  });
});

describe("eventUpdate", () => {
  const base = { title: "T", description: "", date: "2026-12-11T16:00:00.000Z", location: "L", media: [] };
  it("clears the cover when it was removed", () => {
    const DEL = Symbol("delete");
    expect(eventUpdate(base, DEL).coverUrl).toBe(DEL);
  });
  it("keeps a cover that is set", () => {
    expect(eventUpdate({ ...base, coverUrl: "https://x/c.jpg" }, "DEL").coverUrl).toBe("https://x/c.jpg");
  });
});
