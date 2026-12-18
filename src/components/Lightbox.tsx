import { useEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import type { MediaItem } from "../types";
import { youtubeEmbed, youtubeId } from "../lib/youtube";
import { sized } from "../lib/cloudinary";
import { Icon } from "./Icon";

/** Swipes shorter than this (px) count as taps, not page turns. */
export const SWIPE_MIN = 50;

export function Lightbox({ items, index, onIndex, onClose }: { items: MediaItem[]; index: number; onIndex: (i: number) => void; onClose: () => void }) {
  const item = items[index];
  const many = items.length > 1;
  const go = (d: number) => onIndex((index + d + items.length) % items.length);
  const touchX = useRef<number | null>(null);

  useEffect(() => {
    const fn = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (many && e.key === "ArrowRight") go(1);
      if (many && e.key === "ArrowLeft") go(-1);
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
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur animate-fade-in"
      role="dialog" aria-modal="true" aria-label="Media viewer" onClick={onClose}
      onTouchStart={(e) => { touchX.current = e.touches[0]?.clientX ?? null; }}
      onTouchEnd={(e) => {
        const start = touchX.current;
        touchX.current = null;
        const end = e.changedTouches[0]?.clientX;
        if (!many || start == null || end == null || Math.abs(end - start) < SWIPE_MIN) return;
        go(end < start ? 1 : -1);
      }}
    >
      <div key={index} className="w-full max-w-5xl px-3 animate-zoom-in sm:px-20" onClick={(e) => e.stopPropagation()}>
        {yt ? (
          <div className="aspect-video w-full overflow-hidden rounded-xl"><iframe className="h-full w-full" src={youtubeEmbed(yt)} title="YouTube video" allow="autoplay; encrypted-media; picture-in-picture" allowFullScreen /></div>
        ) : (
          <img src={sized(item.url, 1800)} alt="" className="mx-auto max-h-[80vh] select-none rounded-xl object-contain" draggable={false} />
        )}
      </div>
      {/* Controls come after the photo and sit above it, so taps always reach them. */}
      <button className="absolute right-3 top-3 z-10 grid h-11 w-11 place-items-center rounded-full bg-black/50 text-white transition hover:bg-white/20" onClick={(e) => { e.stopPropagation(); onClose(); }} aria-label="Close"><Icon name="x" /></button>
      {many && (
        <>
          <button className="absolute left-2 top-1/2 z-10 grid h-12 w-12 -translate-y-1/2 place-items-center rounded-full bg-black/50 text-white transition hover:bg-white/20 active:scale-90 sm:left-6" onClick={(e) => { e.stopPropagation(); go(-1); }} aria-label="Previous"><Icon name="back" /></button>
          <button className="absolute right-2 top-1/2 z-10 grid h-12 w-12 -translate-y-1/2 place-items-center rounded-full bg-black/50 text-white transition hover:bg-white/20 active:scale-90 sm:right-6" onClick={(e) => { e.stopPropagation(); go(1); }} aria-label="Next"><Icon name="chevron" /></button>
          <p className="pointer-events-none absolute bottom-4 left-1/2 z-10 -translate-x-1/2 rounded-full bg-black/50 px-3 py-1 text-sm text-white/80">{index + 1} / {items.length}</p>
        </>
      )}
    </div>,
    document.body,
  );
}

/** Wraps a thumbnail so tapping it opens the photo full size. Without a URL it renders the child as-is. */
export function ZoomButton({ url, label = "View photo", className = "", children }: { url?: string; label?: string; className?: string; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  if (!url) return <>{children}</>;
  return (
    <>
      <button type="button" className={`cursor-zoom-in ${className}`} onClick={(e) => { e.stopPropagation(); setOpen(true); }} aria-label={label}>{children}</button>
      {open && <Lightbox items={[{ type: "image", url }]} index={0} onIndex={() => {}} onClose={() => setOpen(false)} />}
    </>
  );
}
