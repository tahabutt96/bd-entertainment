import { useMemo, useState } from "react";
import { Icon } from "./Icon";
import { matchesQuery, paginate, type Page } from "../lib/listing";

/** Search + page state for a list. Changing the search jumps back to page 1. */
export function useSearchPage<T>(list: T[], fields: (item: T) => (string | undefined)[], size = 10) {
  const [query, setQueryRaw] = useState("");
  const [pageNo, setPage] = useState(1);
  const filtered = useMemo(() => list.filter((x) => matchesQuery(fields(x), query)), [list, query]); // eslint-disable-line react-hooks/exhaustive-deps
  const page = paginate(filtered, pageNo, size);
  const setQuery = (q: string) => { setQueryRaw(q); setPage(1); };
  return { query, setQuery, page, setPage, matched: filtered.length };
}

export function SearchBox({ value, onChange, placeholder = "Search name or email" }: { value: string; onChange: (v: string) => void; placeholder?: string }) {
  return (
    <div className="relative">
      <Icon name="search" className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 muted" />
      <input
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        aria-label={placeholder}
        className="input h-11 w-full pl-9 pr-10 [&::-webkit-search-cancel-button]:hidden"
      />
      {value && (
        <button type="button" aria-label="Clear search" onClick={() => onChange("")} className="absolute right-1 top-1/2 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-full muted hover:bg-black/5 dark:hover:bg-white/10">
          <Icon name="x" className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}

export function Pager<T>({ page, onPage }: { page: Page<T>; onPage: (n: number) => void }) {
  if (page.pages <= 1) return null;
  const btn = "grid h-10 w-10 place-items-center rounded-full ring-1 ring-black/10 transition hover:bg-black/5 disabled:opacity-30 disabled:hover:bg-transparent dark:ring-white/15 dark:hover:bg-white/10";
  return (
    <nav className="mt-3 flex items-center justify-between gap-3" aria-label="Pages">
      <span className="text-sm muted">{page.from}–{page.to} of {page.total}</span>
      <div className="flex items-center gap-2">
        <button type="button" className={btn} aria-label="Previous page" disabled={page.page <= 1} onClick={() => onPage(page.page - 1)}><Icon name="back" className="h-4 w-4" /></button>
        <span className="min-w-[3.5rem] text-center text-sm font-semibold">{page.page} / {page.pages}</span>
        <button type="button" className={btn} aria-label="Next page" disabled={page.page >= page.pages} onClick={() => onPage(page.page + 1)}><Icon name="chevron" className="h-4 w-4" /></button>
      </div>
    </nav>
  );
}
