// Vengeance UI pattern, re-implemented token-only (MIT, github.com/Ashutoshx11/VengeanceUI).
"use client";
import { useRef, useState, type PointerEvent, type ReactNode } from "react";
import { cn } from "../../../lib/utils";
export type PixelTrailImage = { src: string; alt: string };
export type PixelatedImageTrailProps = { images?: PixelTrailImage[]; children?: ReactNode; className?: string };
type Stamp = { id: number; x: number; y: number; img: number };
/** Cursor trail where each stamped image resolves from coarse pixels to sharp, then fades. */
export function PixelatedImageTrail({ images = [], children, className }: PixelatedImageTrailProps) {
  const [stamps, setStamps] = useState<Stamp[]>([]);
  const last = useRef({ x: -999, y: -999 });
  const counter = useRef(0);
  const move = (e: PointerEvent<HTMLDivElement>) => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const r = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - r.left, y = e.clientY - r.top;
    if (Math.hypot(x - last.current.x, y - last.current.y) < 90) return;
    last.current = { x, y };
    const id = counter.current++;
    setStamps((s) => [...s.slice(-5), { id, x, y, img: id }]);
    setTimeout(() => setStamps((s) => s.filter((st) => st.id !== id)), 1400);
  };
  return (
    <div onPointerMove={move} className={cn("relative flex min-h-64 items-center justify-center overflow-hidden rounded-[var(--radius-card)] border border-border bg-surface p-6", className)}>
      <style>{`@keyframes v-pixel-in{0%{opacity:0;filter:blur(10px) contrast(1.4);transform:translate(-50%,-50%) scale(0.8)}30%{opacity:1;filter:blur(5px)}60%{filter:blur(0)}100%{opacity:0;transform:translate(-50%,-58%) scale(1)}}`}</style>
      {stamps.map((s) => {
        const img = images.length ? images[s.img % images.length] : null;
        return (
          <div key={s.id} aria-hidden className="pointer-events-none absolute h-32 w-32 overflow-hidden rounded-[var(--radius-media)] border border-border bg-muted shadow-lg [image-rendering:pixelated]"
            style={{ left: s.x, top: s.y, animation: "v-pixel-in 1400ms ease-out forwards" }}>
            {img?.src ? <img src={img.src} alt="" className="h-full w-full object-cover [image-rendering:pixelated]" />
              : <div className="grid h-full w-full grid-cols-4 grid-rows-4">
                  {Array.from({ length: 16 }, (_, i) => (
                    <span key={i} className={cn((i * 7 + s.id * 3) % 3 === 0 ? "bg-primary/70" : (i + s.id) % 3 === 1 ? "bg-accent" : "bg-primary-subtle")} />
                  ))}
                </div>}
          </div>
        );
      })}
      <div className="relative text-center text-lg font-semibold text-foreground">{children ?? "Move your cursor here"}</div>
    </div>
  );
}
export default PixelatedImageTrail;
