import { addMonths, formatMonth, monthKey } from "../lib/dates";
import { Icon } from "./Icon";

export function MonthPicker({ value, onChange }: { value: string; onChange: (m: string) => void }) {
  const atNow = value >= monthKey();
  return (
    <div className="inline-flex items-center gap-1 rounded-xl bg-black/5 p-1 dark:bg-white/5">
      <button className="icon-btn h-10 w-10" onClick={() => onChange(addMonths(value, -1))} aria-label="Previous month"><Icon name="back" className="h-4 w-4" /></button>
      <span className="min-w-[130px] text-center text-sm font-semibold">{formatMonth(value)}</span>
      <button className="icon-btn h-10 w-10" onClick={() => onChange(addMonths(value, 1))} disabled={atNow} aria-label="Next month"><Icon name="chevron" className="h-4 w-4" /></button>
    </div>
  );
}
