export type MemberStatus = "pending" | "approved" | "rejected";

export function isCompanyEmail(email: string | null | undefined, domain: string): boolean {
  if (!email) return false;
  return email.toLowerCase().endsWith("@" + domain.toLowerCase());
}

/** Shared/team accounts (like the admin account) don't need a date of birth. */
export function birthdayRequired(email: string | null | undefined, optionalFor: string[]): boolean {
  if (!email) return true;
  return !optionalFor.some((e) => e.toLowerCase() === email.toLowerCase());
}

export function initialStatus(email: string | null | undefined, domain: string): "approved" | "pending" {
  return isCompanyEmail(email, domain) ? "approved" : "pending";
}
