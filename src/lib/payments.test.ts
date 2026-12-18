import { canSubmitPayment, paymentError, paymentTotalDelta, unpaidMembers } from "./payments";
import type { PaymentDoc, UserDoc } from "../types";

const pay = (p: Partial<PaymentDoc>): PaymentDoc => ({
  id: "p", uid: "u1", name: "A", month: "2026-12", amount: 200, screenshotUrl: "https://x/r.png", status: "pending", createdAt: 0, ...p,
});
const user = (uid: string, status: UserDoc["status"] = "approved"): UserDoc => ({
  uid, name: uid, email: `${uid}@x`, role: "member", status, createdAt: 0,
});

describe("canSubmitPayment", () => {
  it("blocks a second submission while one is pending", () => {
    expect(canSubmitPayment([pay({ status: "pending" })], "2026-12")).toBe(false);
  });
  it("blocks once the month is confirmed", () => {
    expect(canSubmitPayment([pay({ status: "confirmed" })], "2026-12")).toBe(false);
  });
  it("allows a retry after a rejection", () => {
    expect(canSubmitPayment([pay({ status: "rejected" })], "2026-12")).toBe(true);
  });
  it("ignores other months", () => {
    expect(canSubmitPayment([pay({ month: "2026-11", status: "confirmed" })], "2026-12")).toBe(true);
  });
});

describe("paymentTotalDelta", () => {
  it("adds when confirming", () => expect(paymentTotalDelta("pending", "confirmed", 200)).toBe(200));
  it("subtracts when un-confirming", () => expect(paymentTotalDelta("confirmed", "rejected", 200)).toBe(-200));
  it("does nothing between unconfirmed states", () => expect(paymentTotalDelta("pending", "rejected", 200)).toBe(0));
  it("does not double count a repeat confirm", () => expect(paymentTotalDelta("confirmed", "confirmed", 200)).toBe(0));
});

describe("unpaidMembers", () => {
  it("lists approved members with nothing confirmed or pending this month", () => {
    const users = [user("paid"), user("waiting"), user("rejected"), user("none"), user("newbie", "pending")];
    const payments = [
      pay({ uid: "paid", status: "confirmed" }),
      pay({ uid: "waiting", status: "pending" }),
      pay({ uid: "rejected", status: "rejected" }),
      pay({ uid: "none", month: "2026-11", status: "confirmed" }),
    ];
    expect(unpaidMembers(users, payments, "2026-12").map((u) => u.uid)).toEqual(["rejected", "none"]);
  });
});

describe("paymentError", () => {
  it("requires a payment screenshot", () => {
    expect(paymentError(undefined)).toBe("Please attach a screenshot of your payment.");
    expect(paymentError("")).toBe("Please attach a screenshot of your payment.");
  });
  it("accepts a submission with a screenshot", () => {
    expect(paymentError("https://res.cloudinary.com/x/receipt.png")).toBeNull();
  });
});
