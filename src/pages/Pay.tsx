import { useState, type FormEvent } from "react";
import { useAuth } from "../auth/AuthProvider";
import { Icon } from "../components/Icon";
import { ImageUpload } from "../components/ImageUpload";
import { PaymentChip } from "../components/PaymentChip";
import { ErrorNote, Modal, PageHeader, Stat, toast } from "../components/ui";
import { api } from "../data/api";
import { formatMonth, formatPKR, monthKey } from "../lib/dates";
import { canSubmitPayment, paymentError } from "../lib/payments";
import type { QrCode } from "../types";
import { BusyButton, useBusy } from "../components/busy";
import { useLive } from "../data/useLive";

export function Pay() {
  const { user } = useAuth();
  const month = monthKey();
  const data = useLive(async () => {
    const [settings, mine, totals, expenses] = await Promise.all([api.getSettings(), api.listMyPayments(user!.uid), api.getMonth(month), api.listExpenses(month)]);
    return { settings, mine, totals, expenses };
  }, [user?.uid], [{ kind: "settings" }, { kind: "myPayments", uid: user?.uid ?? "" }, { kind: "months" }, { kind: "expenses" }]);
  const [shot, setShot] = useState<string | undefined>();
  const [err, setErr] = useState<string | null>(null);
  const { busy, run } = useBusy();
  const saving = busy !== null;
  const [zoom, setZoom] = useState<QrCode | null>(null);

  if (data.loading || !data.data) return <div className="space-y-4"><div className="skeleton h-10 w-60" /><div className="skeleton h-96" /></div>;
  const { settings, mine, totals, expenses } = data.data;
  const thisMonth = mine.find((p) => p.month === month && p.status !== "rejected");
  const allowed = canSubmitPayment(mine, month);

  async function submit(e: FormEvent) {
    e.preventDefault();
    const problem = paymentError(shot);
    if (problem) return setErr(problem);
    if (!user || !shot) return;
    setErr(null);
    await run("save", async () => {
    try {
      await api.submitPayment({ uid: user.uid, name: user.name, month, amount: settings.monthlyAmount, screenshotUrl: shot });
      toast.ok("Thanks! We'll confirm it soon 🙌");
      setShot(undefined);
      void data.reload();
    } catch {
      setErr("Couldn't submit. Please try again.");
    }
    });
  }

  return (
    <div>
      <PageHeader eyebrow={formatMonth(month)} title="Monthly contribution" />

      <div className="grid gap-6 lg:grid-cols-5">
        <div className="space-y-6 lg:col-span-3">
          {/* Status / amount */}
          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-brand to-brand-900 p-6 text-white shadow-xl shadow-brand/20 animate-fade-up">
            <img src="./brand/logo-white.png" alt="" className="absolute -right-8 -top-8 h-44 opacity-10 animate-float" />
            <p className="text-sm font-medium text-white/80">This month's amount</p>
            <p className="mt-1 font-display text-5xl font-extrabold">{formatPKR(settings.monthlyAmount)}</p>
            <div className="mt-4">
              {thisMonth ? (
                <span className="chip bg-white/20 text-white backdrop-blur"><Icon name={thisMonth.status === "confirmed" ? "check" : "clock"} className="h-3.5 w-3.5" />{thisMonth.status === "confirmed" ? "Paid & confirmed. Thank you!" : "Submitted, waiting for confirmation"}</span>
              ) : (
                <span className="chip bg-white text-brand">Not paid yet</span>
              )}
            </div>
          </div>

          {allowed && (
            <>
              <section className="card p-5 animate-fade-up" style={{ animationDelay: "0.05s" }}>
                <h2 className="flex items-center gap-2 font-bold"><span className="grid h-6 w-6 place-items-center rounded-full bg-brand text-xs text-white">1</span>Scan and pay {formatPKR(settings.monthlyAmount)}</h2>
                <div className="mt-4 grid grid-cols-2 gap-3">
                  {settings.qrCodes.map((q) => (
                    <button key={q.label} onClick={() => setZoom(q)} className="group rounded-2xl border border-black/5 bg-white p-3 text-center transition hover:-translate-y-1 hover:shadow-lg dark:border-white/10">
                      <img src={q.imageUrl} alt={`${q.label} QR code`} className="mx-auto aspect-[3/4] w-full object-contain" />
                      <span className="mt-2 block text-sm font-semibold text-ink">{q.label}</span>
                      <span className="text-xs text-zinc-500">Tap to enlarge</span>
                    </button>
                  ))}
                </div>
              </section>

              <form onSubmit={submit} className="card space-y-4 p-5 animate-fade-up" style={{ animationDelay: "0.1s" }} noValidate>
                <h2 className="flex items-center gap-2 font-bold"><span className="grid h-6 w-6 place-items-center rounded-full bg-brand text-xs text-white">2</span>Tell us you've paid</h2>
                <p className="text-sm muted">Attach the screenshot of your JazzCash or Easypaisa payment confirmation.</p>
                {shot ? (
                  <div className="flex items-center gap-4 rounded-2xl border border-black/5 p-3 animate-zoom-in dark:border-white/10">
                    <img src={shot} alt="Your payment screenshot" className="h-28 w-20 rounded-lg object-cover" />
                    <div className="space-y-2">
                      <p className="flex items-center gap-1.5 text-sm font-semibold text-emerald-600 dark:text-emerald-400"><Icon name="check" className="h-4 w-4" />Screenshot attached</p>
                      <ImageUpload subfolder="receipts" label="Change" onUploaded={(u) => { setShot(u); setErr(null); }} />
                    </div>
                  </div>
                ) : (
                  <ImageUpload subfolder="receipts" label="Upload payment screenshot" className="btn-ghost w-full border-dashed py-8" onUploaded={(u) => { setShot(u); setErr(null); }} />
                )}
                {err && <ErrorNote>{err}</ErrorNote>}
                <BusyButton className="btn-primary w-full py-3" busy={saving} disabled={!shot}>{saving ? "Submitting…" : "I've paid"}</BusyButton>
              </form>
            </>
          )}
        </div>

        <div className="space-y-6 lg:col-span-2">
          <section className="card p-5 animate-fade-up" style={{ animationDelay: "0.1s" }}>
            <h2 className="font-bold">Where the money goes</h2>
            <p className="text-xs muted">Team totals for {formatMonth(month)}. Individual amounts stay private.</p>
            <div className="mt-4 grid grid-cols-3 gap-3">
              <Stat label="In" value={formatPKR(totals.collected)} />
              <Stat label="Out" value={formatPKR(totals.spent)} />
              <Stat label="Left" value={formatPKR(totals.collected - totals.spent)} accent />
            </div>
            {expenses.length > 0 && (
              <ul className="mt-4 space-y-2 border-t border-black/5 pt-4 text-sm dark:border-white/5">
                {expenses.map((x) => <li key={x.id} className="flex justify-between gap-3"><span className="muted">{x.note}</span><span className="font-semibold">{formatPKR(x.amount)}</span></li>)}
              </ul>
            )}
          </section>

          <section className="card p-5 animate-fade-up" style={{ animationDelay: "0.15s" }}>
            <h2 className="font-bold">My history</h2>
            {mine.length === 0 ? <p className="mt-2 text-sm muted">No payments yet.</p> : (
              <ul className="mt-3 divide-y divide-black/5 dark:divide-white/5">
                {mine.map((p) => (
                  <li key={p.id} className="flex items-center justify-between py-2.5 text-sm">
                    <div><p className="font-semibold">{formatMonth(p.month)}</p><p className="text-xs muted">{formatPKR(p.amount)}</p></div>
                    <PaymentChip status={p.status} />
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>

      <Modal open={!!zoom} onClose={() => setZoom(null)} title={zoom?.label ?? ""}>
        {zoom && <img src={zoom.imageUrl} alt={`${zoom.label} QR code`} className="mx-auto max-h-[70vh] rounded-xl bg-white object-contain" />}
      </Modal>
    </div>
  );
}
