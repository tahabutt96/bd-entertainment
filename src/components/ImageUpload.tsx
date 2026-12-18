import { useRef, useState } from "react";
import { uploadImage } from "../lib/cloudinary";
import { Icon } from "./Icon";
import { toast } from "./ui";

export function ImageUpload({
  onUploaded, subfolder, label = "Upload photo", multiple = false, className = "btn-ghost",
}: { onUploaded: (url: string) => void; subfolder: string; label?: string; multiple?: boolean; className?: string }) {
  const ref = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(0);

  async function handle(files: FileList | null) {
    if (!files?.length) return;
    const list = [...files];
    setBusy(list.length);
    for (const f of list) {
      try {
        onUploaded(await uploadImage(f, subfolder));
      } catch (e) {
        toast.err(`${f.name}: ${(e as Error).message}`);
      } finally {
        setBusy((b) => b - 1);
      }
    }
    if (ref.current) ref.current.value = "";
  }

  return (
    <>
      <input ref={ref} type="file" accept="image/jpeg,image/png,image/webp" multiple={multiple} hidden onChange={(e) => handle(e.target.files)} />
      <button type="button" className={className} onClick={() => ref.current?.click()} disabled={busy > 0}>
        {busy > 0 ? <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" /> : <Icon name="upload" className="h-4 w-4" />}
        {busy > 0 ? `Uploading${busy > 1 ? ` (${busy})` : ""}…` : label}
      </button>
    </>
  );
}
