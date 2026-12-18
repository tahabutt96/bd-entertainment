import { useState } from "react";
import { BusyButton, useBusy } from "../../components/busy";
import { useAuth } from "../../auth/AuthProvider";
import { Icon } from "../../components/Icon";
import { MonthPicker } from "../../components/MonthPicker";
import { PaymentChip } from "../../components/PaymentChip";
import { Avatar, Empty, Modal, Stat, toast } from "../../components/ui";
import { api } from "../../data/api";
import { formatPKR, monthKey } from "../../lib/dates";
import { unpaidMembers } from "../../lib/payments";
import type { PaymentDoc, PaymentStatus } from "../../types";
import { ZoomButton } from "../../components/Lightbox";
import { fullSize } from "../../lib/cloudinary";
import { useLive } from "../../data/useLive";
import { Pager, SearchBox } from "../../components/ListControls";
import { matchesQuery, paginate } from "../../lib/listing";

const PAGE = 8;

export function AdminPayments() {
  const { user } = useAuth();
  const [month, setMonth] = useState(monthKey());
  const [shot, setShot] = useState<string | null>(null);
  const { busy, run } = useBusy();
  const data = useLive(async () => {
    const [payments, users, totals] = await Promise.all([api.listPaymentsForMonth(month), api.listUsers(), api.getMonth(month)]);
    return { payments, users, totals };
  }, [month], [{ kind: "payments" }, { kind: "users" }, { kind: "months" }]);

  async function review(p: PaymentDoc, status: PaymentStatus) {
    await run(`${status}:${p.id}`, async () => {
    try {
      await api.reviewPayment(p.id, status, user!.uid);
      toast.ok(status === "confirmed" ? `${p.name.split(" ")[0]}'s payment confirmed` : "Marked as rejected");
      await data.reload();
    } catch {
      toast.err("Couldn't update. Try again.");
    }
    });
  }

  const d = data.data;
  const pending = d?.payments.filter((p) => p.status === "pending") ?? [];
  const confirmed = d?.payments.filter((p) => p.status === "confirmed") ?? [];
  const unpaid = d ? unpaidMembers(d.users, d.payments, month) : [];
  const approved = d?.users.filter((u) => u.status === "approved").length ?? 0;
  const [query, setQueryRaw] = useState("");
  const [unpaidPage, setUnpaidPage] = useState(1);
  const [donePage, setDonePage] = useState(1);
  const setQuery = (q: string) => { setQueryRaw(q); setUnpaidPage(1); setDonePage(1); };
  const emailOf = (uid: string) => d?.users.find((u) => u.uid === uid)?.email;
  const hit = (p: PaymentDoc) => matchesQuery([p.name, emailOf(p.uid)], query);
  const pendingShown = pending.filter(hit);
  const unpaidShown = paginate(unpaid.filter((u) => matchesQuery([u.name, u.email], query)), unpaidPage, PAGE);
  const done = paginate((d?.payments ?? []).filter((p) => p.status !== "pending" && hit(p)), donePage, PAGE);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <MonthPicker value={month} onChange={setMonth} />
        {d && <p className="text-sm muted">{confirmed.length} of {approved} members paid</p>}
      </div>
      {d && <SearchBox value={query} onChange={setQuery} />}

      {!d ? <div className="skeleton h-64" /> : (
        <>
          <div className="card grid grid-cols-3 gap-4 p-5 stagger">
            <Stat label="Collected" value={formatPKR(d.totals.collected)} />
            <Stat label="Spent" value={formatPKR(d.totals.spent)} />
            <Stat label="Balance" value={formatPKR(d.totals.collected - d.totals.spent)} accent />
          </div>

          <section>
            <h2 className="mb-2 flex items-center gap-2 font-bold">To confirm {pending.length > 0 && <span className="chip bg-amber-400/20 text-amber-700 dark:text-amber-300">{pending.length}</span>}</h2>
            {pendingShown.length === 0 ? <Empty icon="check" title={query && pending.length ? `No pending payment matches "${query}"` : "All caught up"} /> : (
              <ul className="space-y-2 stagger">
                {pendingShown.map((p) => (
                  <li key={p.id} className="card flex flex-wrap items-center gap-3 p-3">
                    <div className="flex min-w-0 flex-1 items-center gap-3">
                      <Avatar name={p.name} size={36} />
                      <div className="min-w-0">
                        <p className="truncate font-semibold">{p.name}</p>
                        <p className="text-xs muted">{formatPKR(p.amount)} · {new Date(p.createdAt).toLocaleDateString("en-GB", { day: "numeric", month: "short" })}</p>
                      </div>
                    </div>
                    <button className="group relative h-14 w-11 shrink-0 overflow-hidden rounded-lg ring-1 ring-black/10 dark:ring-white/10" onClick={() => setShot(p.screenshotUrl)} aria-label={`View ${p.name}'s payment screenshot`}><img src={p.screenshotUrl} alt="" className="h-full w-full object-cover transition group-hover:scale-110" /></button>
                    <div className="flex gap-2">
                      <BusyButton className="btn-danger px-3 py-1.5" busy={busy === `rejected:${p.id}`} disabled={busy !== null} onClick={() => review(p, "rejected")}>Reject</BusyButton>
                      <BusyButton className="btn-primary px-3 py-1.5" busy={busy === `confirmed:${p.id}`} disabled={busy !== null} onClick={() => review(p, "confirmed")}>{busy !== `confirmed:${p.id}` && <Icon name="check" className="h-4 w-4" />}Confirm</BusyButton>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 [&>*]:min-w-0">
            <section>
              <h2 className="mb-2 font-bold">Not paid yet <span className="muted">· {unpaid.length}</span></h2>
              <div className="card divide-y divide-black/5 dark:divide-white/5">
                {unpaid.length === 0 ? <p className="p-4 text-sm muted">Everyone has paid 🎉</p> : unpaidShown.total === 0 ? <p className="p-4 text-sm muted">No match.</p> : unpaidShown.items.map((u) => (
                  <div key={u.uid} className="flex items-center gap-3 px-4 py-2.5"><ZoomButton url={fullSize(u.photoUrl)} label={`View ${u.name}'s photo`} className="shrink-0 rounded-full"><Avatar name={u.name} url={u.photoUrl} size={30} /></ZoomButton><span className="text-sm">{u.name}</span></div>
                ))}
              </div>
              <Pager page={unpaidShown} onPage={setUnpaidPage} />
            </section>
            <section>
              <h2 className="mb-2 font-bold">Confirmed & rejected</h2>
              <div className="card divide-y divide-black/5 dark:divide-white/5">
                {done.total === 0 ? <p className="p-4 text-sm muted">{query ? "No match." : "Nothing yet."}</p> :
                  done.items.map((p) => (
                    <div key={p.id} className="flex items-center gap-3 px-4 py-2.5 text-sm">
                      <span className="min-w-0 flex-1 truncate">{p.name}</span>
                      <button className="inline-flex min-h-10 items-center px-1 text-xs muted underline-offset-2 hover:underline" onClick={() => setShot(p.screenshotUrl)}>Screenshot</button>
                      <PaymentChip status={p.status} />
                      <BusyButton className="inline-flex min-h-10 items-center gap-1 px-1 text-xs font-semibold text-brand hover:underline" busy={busy?.endsWith(`:${p.id}`) ?? false} disabled={busy !== null} onClick={() => review(p, p.status === "confirmed" ? "rejected" : "confirmed")}>
                        {p.status === "confirmed" ? "Undo" : "Confirm"}
                      </BusyButton>
                    </div>
                  ))}
              </div>
              <Pager page={done} onPage={setDonePage} />
            </section>
          </div>
        </>
      )}
      <Modal open={!!shot} onClose={() => setShot(null)} title="Payment receipt">
        {shot && <img src={shot} alt="Receipt" className="mx-auto max-h-[70vh] rounded-xl" />}
      </Modal>
    </div>
  );
}
