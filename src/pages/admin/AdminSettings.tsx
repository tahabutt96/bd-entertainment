import { useEffect, useState } from "react";
import { Icon } from "../../components/Icon";
import { ImageUpload } from "../../components/ImageUpload";
import { ErrorNote, toast, useAsync } from "../../components/ui";
import { api } from "../../data/api";
import type { SettingsDoc } from "../../types";
import { BusyButton, useBusy } from "../../components/busy";
import { ZoomButton } from "../../components/Lightbox";

export function AdminSettings() {
  const { data } = useAsync(() => api.getSettings());
  const [s, setS] = useState<SettingsDoc | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const { busy, run } = useBusy();
  const saving = busy !== null;
  useEffect(() => { if (data) setS(data); }, [data]);
  if (!s) return <div className="skeleton h-64" />;

  async function save() {
    if (!s) return;
    if (!Number.isInteger(s.monthlyAmount) || s.monthlyAmount <= 0) return setErr("Monthly amount must be a whole number above 0.");
    if (s.qrCodes.some((q) => !q.label.trim())) return setErr("Every QR code needs a label.");
    setErr(null);
    await run("save", async () => {
    try {
      await api.saveSettings({ ...s, qrCodes: s.qrCodes.map((q) => ({ ...q, label: q.label.trim() })) });
      toast.ok("Settings saved");
    } catch {
      setErr("Couldn't save. Try again.");
    }
    });
  }

  return (
    <div className="max-w-2xl space-y-6">
      <section className="card p-5">
        <label className="label" htmlFor="amt">Monthly contribution (PKR)</label>
        <input id="amt" className="input max-w-[200px]" inputMode="numeric" value={s.monthlyAmount || ""} onChange={(e) => setS({ ...s, monthlyAmount: Number(e.target.value.replace(/[^\d]/g, "")) })} />
        <p className="mt-1.5 text-xs muted">Applies to new payments. Past payments keep the amount they were made with.</p>
      </section>

      <section className="card p-5">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-bold">Payment QR codes</h2>
          <ImageUpload subfolder="qr" label="Add QR" onUploaded={(url) => setS((x) => x && { ...x, qrCodes: [...x.qrCodes, { label: "", imageUrl: url }] })} />
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          {s.qrCodes.map((q, i) => (
            <div key={i} className="flex gap-3 rounded-xl border border-black/5 p-3 dark:border-white/10 animate-zoom-in">
              <ZoomButton url={q.imageUrl} label={`View ${q.label || "QR"} code`} className="shrink-0 rounded-lg"><img src={q.imageUrl} alt="" className="h-24 w-20 rounded-lg bg-white object-contain" /></ZoomButton>
              <div className="flex-1 space-y-2">
                <input className="input" placeholder="Label, e.g. JazzCash" value={q.label} onChange={(e) => setS({ ...s, qrCodes: s.qrCodes.map((x, j) => (j === i ? { ...x, label: e.target.value } : x)) })} />
                <button className="btn-danger min-h-10 px-3 py-1.5 text-xs" onClick={() => setS({ ...s, qrCodes: s.qrCodes.filter((_, j) => j !== i) })}><Icon name="trash" className="h-3.5 w-3.5" />Remove</button>
              </div>
            </div>
          ))}
        </div>
      </section>
      {err && <ErrorNote>{err}</ErrorNote>}
      <BusyButton className="btn-primary" onClick={save} busy={saving}>{saving ? "Saving…" : "Save settings"}</BusyButton>
    </div>
  );
}
