import type { PaymentDoc, PaymentStatus, UserDoc } from "../types";

const counts = (s: PaymentStatus) => s === "pending" || s === "confirmed";

export function canSubmitPayment(existing: PaymentDoc[], month: string): boolean {
  return !existing.some((p) => p.month === month && counts(p.status));
}

export function paymentTotalDelta(from: PaymentStatus, to: PaymentStatus, amount: number): number {
  if (from !== "confirmed" && to === "confirmed") return amount;
  if (from === "confirmed" && to !== "confirmed") return -amount;
  return 0;
}

export function unpaidMembers(users: UserDoc[], payments: PaymentDoc[], month: string): UserDoc[] {
  const covered = new Set(payments.filter((p) => p.month === month && counts(p.status)).map((p) => p.uid));
  return users.filter((u) => u.status === "approved" && !covered.has(u.uid));
}

/** Validation for the "I've paid" form: a payment screenshot is required. */
export function paymentError(screenshotUrl: string | undefined): string | null {
  return screenshotUrl ? null : "Please attach a screenshot of your payment.";
}
