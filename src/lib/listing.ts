/** True when every word of the search appears in at least one of the fields (case-insensitive). */
export function matchesQuery(fields: (string | undefined)[], query: string): boolean {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (!words.length) return true;
  const hay = fields.filter(Boolean).join(" ").toLowerCase();
  return words.every((w) => hay.includes(w));
}

export interface Page<T> {
  items: T[];
  /** The page actually shown, 1-based, kept within range. */
  page: number;
  pages: number;
  /** 1-based positions of the first and last items shown (0 when empty). */
  from: number;
  to: number;
  total: number;
}

export function paginate<T>(list: T[], page: number, size: number): Page<T> {
  const total = list.length;
  const pages = Math.max(1, Math.ceil(total / size));
  const p = Math.min(Math.max(1, page), pages);
  const start = (p - 1) * size;
  const items = list.slice(start, start + size);
  return { items, page: p, pages, from: total ? start + 1 : 0, to: start + items.length, total };
}
