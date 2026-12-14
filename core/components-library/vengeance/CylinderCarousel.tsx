// Vengeance UI pattern, re-implemented token-only (MIT, github.com/Ashutoshx11/VengeanceUI).
"use client";
import { useEffect, useRef, useState, type PointerEvent } from "react";
import { cn } from "../../../lib/utils";
export type CylinderSlide = { src?: string; alt: string };
export type CylinderCarouselProps = { slides?: CylinderSlide[]; autoRotate?: boolean; className?: string };
const defaults: CylinderSlide[] = ["One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight"].map((n) => ({ alt: n }));
/** Infinite CSS-3D cylinder carousel: drag to spin, optional slow auto-rotation. */
export function CylinderCarousel({ slides = defaults, autoRotate = true, className }: CylinderCarouselProps) {
  const [angle, setAngle] = useState(0);
  const drag = useRef<{ x: number; angle: number } | null>(null);
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    if (!autoRotate || paused || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0; let last = performance.now();
    const tick = (t: number) => { setAngle((a) => a + (t - last) * 0.012); last = t; raf = requestAnimationFrame(tick); };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [autoRotate, paused]);
  const n = slides.length, radius = Math.max(190, n * 34);
  const onMove = (e: PointerEvent) => { if (drag.current) setAngle(drag.current.angle + (e.clientX - drag.current.x) * 0.35); };
  return (
    <div className={cn("overflow-hidden rounded-[var(--radius-card)] border border-border bg-surface p-5", className)}>
      <div tabIndex={0} role="region" aria-label="Cylinder carousel. Drag or use arrow keys to spin."
        onPointerDown={(e) => { drag.current = { x: e.clientX, angle }; setPaused(true); e.currentTarget.setPointerCapture(e.pointerId); }}
        onPointerMove={onMove} onPointerUp={() => { drag.current = null; setPaused(false); }}
        onKeyDown={(e) => { if (e.key === "ArrowLeft") setAngle((a) => a - 360 / n); if (e.key === "ArrowRight") setAngle((a) => a + 360 / n); }}
        className="flex h-60 cursor-grab touch-none items-center justify-center outline-none [perspective:1100px] focus-visible:ring-2 focus-visible:ring-ring active:cursor-grabbing">
        <div aria-hidden className="relative h-40 w-32 [transform-style:preserve-3d]" style={{ transform: `translateZ(${-radius}px) rotateY(${angle}deg)` }}>
          {slides.map((s, i) => (
            <figure key={i} className="absolute inset-0 overflow-hidden rounded-[var(--radius-media)] border border-border bg-card shadow-md [backface-visibility:hidden]"
              style={{ transform: `rotateY(${(360 / n) * i}deg) translateZ(${radius}px)` }}>
              {s.src ? <img src={s.src} alt={s.alt} className="h-full w-full object-cover" />
                : <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-primary-subtle to-accent font-semibold text-foreground">{s.alt}</div>}
            </figure>
          ))}
        </div>
      </div>
      <p className="text-center text-xs text-muted-foreground">Drag to spin</p>
    </div>
  );
}
export default CylinderCarousel;
