export type MemberStatus = "pending" | "approved" | "rejected";

export function isCompanyEmail(email: string | null | undefined, domain: string): boolean {
  if (!email) return false;
  return email.toLowerCase().endsWith("@" + domain.toLowerCase());
}

export function initialStatus(email: string | null | undefined, domain: string): "approved" | "pending" {
  return isCompanyEmail(email, domain) ? "approved" : "pending";
}
