import { useEffect } from "react";
import { createPortal } from "react-dom";
import type { MediaItem } from "../types";
import { youtubeEmbed, youtubeId } from "../lib/youtube";
import { sized } from "../lib/cloudinary";
import { Icon } from "./Icon";

export function Lightbox({ items, index, onIndex, onClose }: { items: MediaItem[]; index: number; onIndex: (i: number) => void; onClose: () => void }) {
  const item = items[index];
  const go = (d: number) => onIndex((index + d + items.length) % items.length);
  useEffect(() => {
    const fn = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
    };
    document.addEventListener("keydown", fn);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", fn);
      document.body.style.overflow = "";
    };
  });
  if (!item) return null;
  const yt = item.type === "youtube" ? youtubeId(item.url) : null;

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur animate-fade-in" role="dialog" aria-modal="true" aria-label="Media viewer" onClick={onClose}>
      <button className="icon-btn absolute right-3 top-3 text-white hover:bg-white/10" onClick={onClose} aria-label="Close"><Icon name="x" /></button>
      {items.length > 1 && (
        <>
          <button className="icon-btn absolute left-2 top-1/2 -translate-y-1/2 text-white hover:bg-white/10 sm:left-6" onClick={(e) => { e.stopPropagation(); go(-1); }} aria-label="Previous"><Icon name="back" /></button>
          <button className="icon-btn absolute right-2 top-1/2 -translate-y-1/2 text-white hover:bg-white/10 sm:right-6" onClick={(e) => { e.stopPropagation(); go(1); }} aria-label="Next"><Icon name="chevron" /></button>
        </>
      )}
      <div key={index} className="w-full max-w-5xl px-12 animate-zoom-in sm:px-20" onClick={(e) => e.stopPropagation()}>
        {yt ? (
          <div className="aspect-video w-full overflow-hidden rounded-xl"><iframe className="h-full w-full" src={youtubeEmbed(yt)} title="YouTube video" allow="autoplay; encrypted-media; picture-in-picture" allowFullScreen /></div>
        ) : (
          <img src={sized(item.url, 1800)} alt="" className="mx-auto max-h-[85vh] rounded-xl object-contain" />
        )}
      </div>
      <p className="absolute bottom-4 left-1/2 -translate-x-1/2 text-sm text-white/70">{index + 1} / {items.length}</p>
    </div>,
    document.body,
  );
}
