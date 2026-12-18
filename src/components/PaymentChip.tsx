import type { PaymentStatus } from "../types";

const styles: Record<PaymentStatus, string> = {
  confirmed: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300",
  pending: "bg-amber-400/20 text-amber-700 dark:text-amber-300",
  rejected: "bg-red-500/15 text-red-700 dark:text-red-300",
};
const text: Record<PaymentStatus, string> = { confirmed: "Confirmed", pending: "Pending", rejected: "Rejected" };

export function PaymentChip({ status }: { status: PaymentStatus }) {
  return <span className={`chip ${styles[status]}`}>{text[status]}</span>;
}
