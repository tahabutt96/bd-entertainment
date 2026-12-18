/** "YYYY-MM-DD" -> "MM-DD" */
export function birthdayKey(dob: string): string {
  return dob.slice(5, 10);
}

/** Users whose birthday ("MM-DD") falls in the 1-based month, sorted by day. */
export function birthdaysInMonth<T extends { birthday?: string }>(users: T[], month: number): T[] {
  const mm = String(month).padStart(2, "0");
  return users
    .filter((u) => u.birthday?.startsWith(mm + "-"))
    .sort((a, b) => a.birthday!.localeCompare(b.birthday!));
}
