// Vengeance UI pattern, re-implemented token-only (MIT, github.com/Ashutoshx11/VengeanceUI).
"use client";
import { useRef, useState, type PointerEvent } from "react";
import { cn } from "../../../lib/utils";
export type GalleryImage = { src?: string; alt: string };
export type CircularGalleryProps = { images?: GalleryImage[]; className?: string };
const defaults: GalleryImage[] = ["Harbour", "Forest", "Desert", "Summit", "Meadow", "Coast", "Canyon", "Lake"].map((n) => ({ alt: n }));
/** 3D ring of images: drag to spin with inertia, parallax tilt, centre preview of the front image. */
export function CircularGallery({ images = defaults, className }: CircularGalleryProps) {
  const [angle, setAngle] = useState(0);
  const [tilt, setTilt] = useState(0);
  const drag = useRef<{ x: number; angle: number; velocity: number; lastT: number } | null>(null);
  const raf = useRef(0);
  const n = images.length;
  const front = ((Math.round(-angle / (360 / n)) % n) + n) % n;
  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!drag.current) {
      const r = e.currentTarget.getBoundingClientRect();
      setTilt(((e.clientY - r.top) / r.height - 0.5) * -10);
      return;
    }
    const now = performance.now();
    const next = drag.current.angle + (e.clientX - drag.current.x) * 0.4;
    drag.current.velocity = (next - angle) / Math.max(now - drag.current.lastT, 1);
    drag.current.lastT = now;
    setAngle(next);
  };
  const release = () => {
    if (!drag.current) return;
    let velocity = drag.current.velocity * 16;
    drag.current = null;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const glide = () => {
      velocity *= 0.94;
      if (Math.abs(velocity) < 0.05) return;
      setAngle((a) => a + velocity);
      raf.current = requestAnimationFrame(glide);
    };
    raf.current = requestAnimationFrame(glide);
  };
  return (
    <div className={cn("overflow-hidden rounded-[var(--radius-card)] border border-border bg-surface p-5", className)}>
      <div tabIndex={0} role="region" aria-label={`Circular gallery, showing ${images[front]?.alt}. Drag or use arrow keys.`}
        onPointerDown={(e) => { cancelAnimationFrame(raf.current); drag.current = { x: e.clientX, angle, velocity: 0, lastT: performance.now() }; e.currentTarget.setPointerCapture(e.pointerId); }}
        onPointerMove={onMove} onPointerUp={release} onPointerLeave={() => setTilt(0)}
        onKeyDown={(e) => { if (e.key === "ArrowLeft") setAngle((a) => a - 360 / n); if (e.key === "ArrowRight") setAngle((a) => a + 360 / n); }}
        className="flex h-72 cursor-grab touch-none flex-col items-center justify-center outline-none [perspective:1200px] focus-visible:ring-2 focus-visible:ring-ring active:cursor-grabbing">
        <div aria-hidden className="relative h-36 w-28 [transform-style:preserve-3d] transition-transform duration-200 ease-out motion-reduce:transition-none"
          style={{ transform: `rotateX(${tilt}deg) translateZ(-260px) rotateY(${angle}deg)` }}>
          {images.map((img, i) => (
            <figure key={i} className={cn("absolute inset-0 overflow-hidden rounded-[var(--radius-media)] border bg-card shadow-lg [backface-visibility:hidden] transition-colors",
              i === front ? "border-primary-border" : "border-border")}
              style={{ transform: `rotateY(${(360 / n) * i}deg) translateZ(260px)` }}>
              {img.src ? <img src={img.src} alt={img.alt} className="h-full w-full object-cover" />
                : <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-primary-subtle to-accent text-sm font-semibold text-foreground">{img.alt}</div>}
            </figure>
          ))}
        </div>
      </div>
      <p aria-live="polite" className="text-center text-sm font-medium text-foreground">{images[front]?.alt}</p>
    </div>
  );
}
export default CircularGallery;
