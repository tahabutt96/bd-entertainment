import { useState, type FormEvent } from "react";
import { Avatar, ErrorNote } from "./ui";
import { ImageUpload } from "./ImageUpload";
import { BusyButton, useBusy } from "./busy";
import { ZoomButton } from "./Lightbox";
import { fullSize } from "../lib/cloudinary";

export interface ProfileValues {
  name: string;
  dob: string;
  photoUrl?: string;
}

const today = () => new Date().toISOString().slice(0, 10);

export function validateProfile(v: ProfileValues, opts: { dobOptional?: boolean } = {}): string | null {
  if (v.name.trim().length < 2) return "Please enter your full name.";
  if (opts.dobOptional && !v.dob) return null;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(v.dob)) return "Please enter your date of birth.";
  const year = Number(v.dob.slice(0, 4));
  if (v.dob > today() || year < 1940) return "That date of birth doesn't look right.";
  return null;
}

export function ProfileForm({
  initial, email, submitLabel, onSubmit, dobOptional = false,
}: { initial: ProfileValues; email: string; submitLabel: string; onSubmit: (v: ProfileValues) => Promise<void>; dobOptional?: boolean }) {
  const [v, setV] = useState(initial);
  const [err, setErr] = useState<string | null>(null);
  const { busy, run } = useBusy();
  const saving = busy !== null;

  async function submit(e: FormEvent) {
    e.preventDefault();
    const problem = validateProfile(v, { dobOptional });
    setErr(problem);
    if (problem) return;
    await run("save", async () => {
    try {
      await onSubmit({ ...v, name: v.name.trim() });
    } catch {
      setErr("Couldn't save. Please try again.");
    }
    });
  }

  return (
    <form onSubmit={submit} className="space-y-5" noValidate>
      <div className="flex items-center gap-4">
        <div className="relative">
          <ZoomButton url={fullSize(v.photoUrl)} label="View your photo" className="rounded-full"><Avatar name={v.name || "?"} url={v.photoUrl} size={84} /></ZoomButton>
        </div>
        <div className="space-y-1">
          <ImageUpload subfolder="profiles" label={v.photoUrl ? "Change photo" : "Add a photo"} onUploaded={(url) => setV((x) => ({ ...x, photoUrl: url }))} />
          <p className="text-xs muted">Optional · JPG, PNG or WebP, up to 5 MB</p>
        </div>
      </div>
      <div>
        <label className="label" htmlFor="name">Full name</label>
        <input id="name" className="input" value={v.name} onChange={(e) => setV({ ...v, name: e.target.value })} autoComplete="name" required />
      </div>
      <div>
        <label className="label" htmlFor="email">Email</label>
        <input id="email" className="input opacity-70" value={email} disabled />
      </div>
      <div>
        <label className="label" htmlFor="dob">Date of birth{dobOptional && <span className="ml-1 normal-case tracking-normal">(optional for this account)</span>}</label>
        <input id="dob" type="date" className="input" value={v.dob} max={today()} onChange={(e) => setV({ ...v, dob: e.target.value })} required={!dobOptional} />
        <p className="mt-1.5 text-xs muted">Teammates only see the day and month, so we can celebrate you 🎂</p>
      </div>
      {err && <ErrorNote>{err}</ErrorNote>}
      <BusyButton className="btn-primary w-full py-3" busy={saving}>{saving ? "Saving…" : submitLabel}</BusyButton>
    </form>
  );
}
