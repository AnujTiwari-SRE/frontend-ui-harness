// Vengeance UI pattern, re-implemented token-only (MIT, github.com/Ashutoshx11/VengeanceUI).
"use client";
import { useRef, useState, type PointerEvent, type ReactNode } from "react";
import { cn } from "../../../lib/utils";
export type TrailImage = { src: string; alt: string };
export type ImageTrailProps = { images?: TrailImage[]; children?: ReactNode; className?: string };
type Stamp = { id: number; x: number; y: number; rot: number; img: number };
/** Cursor-following image trail: images stamp in along the pointer path and fade out. */
export function ImageTrail({ images = [], children, className }: ImageTrailProps) {
  const [stamps, setStamps] = useState<Stamp[]>([]);
  const last = useRef({ x: -999, y: -999 });
  const counter = useRef(0);
  const move = (e: PointerEvent<HTMLDivElement>) => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const r = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - r.left, y = e.clientY - r.top;
    if (Math.hypot(x - last.current.x, y - last.current.y) < 70) return;
    last.current = { x, y };
    const id = counter.current++;
    setStamps((s) => [...s.slice(-7), { id, x, y, rot: (id % 5 - 2) * 5, img: id }]);
    setTimeout(() => setStamps((s) => s.filter((st) => st.id !== id)), 1100);
  };
  return (
    <div onPointerMove={move} className={cn("relative flex min-h-64 items-center justify-center overflow-hidden rounded-[var(--radius-card)] border border-border bg-surface p-6", className)}>
      <style>{`@keyframes v-trail{0%{opacity:0;transform:translate(-50%,-50%) scale(0.6) rotate(var(--v-rot))}18%{opacity:1;transform:translate(-50%,-50%) scale(1) rotate(var(--v-rot))}100%{opacity:0;transform:translate(-50%,-62%) scale(0.92) rotate(var(--v-rot))}}`}</style>
      {stamps.map((s) => {
        const img = images.length ? images[s.img % images.length] : null;
        return (
          <div key={s.id} aria-hidden className="pointer-events-none absolute h-28 w-36 overflow-hidden rounded-[var(--radius-media)] border-4 border-card bg-muted shadow-lg"
            style={{ left: s.x, top: s.y, ["--v-rot" as string]: `${s.rot}deg`, animation: "v-trail 1100ms ease-out forwards" }}>
            {img?.src ? <img src={img.src} alt="" className="h-full w-full object-cover" />
              : <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-primary-subtle to-accent text-xs font-semibold text-muted-foreground">{img?.alt ?? "Image"}</div>}
          </div>
        );
      })}
      <div className="relative text-center text-lg font-semibold text-foreground">{children ?? "Move your cursor here"}</div>
    </div>
  );
}
export default ImageTrail;
