import { useState } from "react";
import type { MediaItem } from "../types";
import { youtubeId, youtubeThumb } from "../lib/youtube";
import { sized } from "../lib/cloudinary";
import { Icon } from "./Icon";
import { Lightbox } from "./Lightbox";

export function Gallery({ items }: { items: MediaItem[] }) {
  const [open, setOpen] = useState<number | null>(null);
  const valid = items.filter((m) => m.type === "image" || youtubeId(m.url));
  return (
    <>
      <div className="columns-2 gap-3 sm:columns-3 [&>*]:mb-3 stagger">
        {valid.map((m, i) => {
          const yt = m.type === "youtube" ? youtubeId(m.url) : null;
          return (
            <button key={i} onClick={() => setOpen(i)} className="group relative block w-full break-inside-avoid overflow-hidden rounded-2xl bg-black/5" aria-label={yt ? "Play video" : "Open photo"}>
              <img src={yt ? youtubeThumb(yt) : sized(m.url, 700)} alt="" loading="lazy" className={`w-full object-cover transition-transform duration-700 group-hover:scale-105 ${yt ? "aspect-video" : ""}`} />
              <span className="absolute inset-0 bg-black/0 transition group-hover:bg-black/20" />
              {yt && (
                <span className="absolute inset-0 grid place-items-center">
                  <span className="grid h-14 w-14 place-items-center rounded-full bg-brand text-white shadow-xl transition-transform group-hover:scale-110"><Icon name="play" className="h-6 w-6 translate-x-0.5" /></span>
                </span>
              )}
            </button>
          );
        })}
      </div>
      {open !== null && <Lightbox items={valid} index={open} onIndex={setOpen} onClose={() => setOpen(null)} />}
    </>
  );
}
