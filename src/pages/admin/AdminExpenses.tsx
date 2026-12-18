import { useState, type FormEvent } from "react";
import { Icon } from "../../components/Icon";
import { MonthPicker } from "../../components/MonthPicker";
import { Empty, ErrorNote, Stat, toast } from "../../components/ui";
import { api } from "../../data/api";
import { formatPKR, monthKey } from "../../lib/dates";
import { BusyButton, useBusy } from "../../components/busy";
import { useLive } from "../../data/useLive";
import { Pager, SearchBox } from "../../components/ListControls";
import { matchesQuery, paginate } from "../../lib/listing";

export function AdminExpenses() {
  const [month, setMonth] = useState(monthKey());
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const data = useLive(async () => {
    const [expenses, totals, events] = await Promise.all([api.listExpenses(month), api.getMonth(month), api.listEvents()]);
    return { expenses, totals, events };
  }, [month], [{ kind: "expenses" }, { kind: "months" }, { kind: "events" }]);
  const [amount, setAmount] = useState("");
  const [note, setNote] = useState("");
  const [eventId, setEventId] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const { busy, run } = useBusy();
  const saving = busy !== null;

  async function add(e: FormEvent) {
    e.preventDefault();
    const n = Number(amount);
    if (!Number.isFinite(n) || n <= 0) return setErr("Enter an amount in PKR.");
    if (!note.trim()) return setErr("What was it for?");
    setErr(null);
    await run("save", async () => {
    try {
      await api.addExpense({ month, amount: Math.round(n), note: note.trim(), ...(eventId ? { eventId } : {}) });
      setAmount("");
      setNote("");
      setEventId("");
      toast.ok("Expense added");
      await data.reload();
    } catch {
      setErr("Couldn't save. Try again.");
    }
    });
  }

  const d = data.data;
  const found = (d?.expenses ?? []).filter((x) => matchesQuery([x.note, d?.events.find((e) => e.id === x.eventId)?.title], query));
  const shown = paginate(found, page, 10);
  return (
    <div className="space-y-6">
      <MonthPicker value={month} onChange={setMonth} />
      {d && (
        <div className="card grid grid-cols-3 gap-4 p-5">
          <Stat label="Collected" value={formatPKR(d.totals.collected)} />
          <Stat label="Spent" value={formatPKR(d.totals.spent)} />
          <Stat label="Balance" value={formatPKR(d.totals.collected - d.totals.spent)} accent />
        </div>
      )}
      <form onSubmit={add} className="card grid gap-3 p-5 sm:grid-cols-[140px_1fr_200px_auto] sm:items-end" noValidate>
        <div><label className="label" htmlFor="amt">Amount (PKR)</label><input id="amt" className="input" inputMode="numeric" value={amount} onChange={(e) => setAmount(e.target.value.replace(/[^\d]/g, ""))} placeholder="6000" /></div>
        <div><label className="label" htmlFor="note">For</label><input id="note" className="input" value={note} onChange={(e) => setNote(e.target.value)} placeholder="Futsal ground booking" /></div>
        <div>
          <label className="label" htmlFor="ev">Event (optional)</label>
          <select id="ev" className="input" value={eventId} onChange={(e) => setEventId(e.target.value)}>
            <option value="">-</option>
            {d?.events.map((e) => <option key={e.id} value={e.id}>{e.title}</option>)}
          </select>
        </div>
        <BusyButton className="btn-primary" busy={busy === "save"} disabled={saving}>{busy !== "save" && <Icon name="plus" className="h-4 w-4" />}Add</BusyButton>
        {err && <div className="sm:col-span-4"><ErrorNote>{err}</ErrorNote></div>}
      </form>
      {d && d.expenses.length > 5 && <SearchBox value={query} onChange={(q) => { setQuery(q); setPage(1); }} placeholder="Search expenses" />}
      {!d ? <div className="skeleton h-40" /> : d.expenses.length === 0 ? <Empty icon="receipt" title="No expenses this month" /> : found.length === 0 ? <Empty icon="receipt" title={`No expense matches "${query}"`} /> : (
        <div>
        <ul className="card divide-y divide-black/5 dark:divide-white/5">
          {shown.items.map((x) => (
            <li key={x.id} className="flex items-center gap-3 px-4 py-3 animate-fade-in">
              <div className="flex-1"><p className="font-medium">{x.note}</p>{x.eventId && <p className="text-xs muted">{d.events.find((e) => e.id === x.eventId)?.title}</p>}</div>
              <span className="font-semibold">{formatPKR(x.amount)}</span>
              <BusyButton className="icon-btn text-red-500" aria-label="Delete expense" busy={busy === `del:${x.id}`} disabled={saving} onClick={() => run(`del:${x.id}`, async () => { try { await api.deleteExpense(x.id); toast.ok("Expense removed"); await data.reload(); } catch { toast.err("Couldn't delete. Try again."); } })}>{busy !== `del:${x.id}` && <Icon name="trash" className="h-4 w-4" />}</BusyButton>
            </li>
          ))}
        </ul>
        <Pager page={shown} onPage={setPage} />
        </div>
      )}
    </div>
  );
}
