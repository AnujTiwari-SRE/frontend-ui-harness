// Vengeance UI pattern, re-implemented token-only (MIT, github.com/Ashutoshx11/VengeanceUI).
"use client";
import { useEffect, useRef, useState, type PointerEvent, type ReactNode } from "react";
import { cn } from "../../../lib/utils";
export type WaveGridBackgroundProps = { children?: ReactNode; cols?: number; rows?: number; className?: string };
/** Interactive 3D grid of cubes rippling with cursor-driven waves (CSS-3D transforms). */
export function WaveGridBackground({ children, cols = 14, rows = 8, className }: WaveGridBackgroundProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [pointer, setPointer] = useState<{ c: number; r: number } | null>(null);
  const [time, setTime] = useState(0);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0; const start = performance.now();
    const tick = (t: number) => { setTime((t - start) / 1000); raf = requestAnimationFrame(tick); };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);
  const move = (e: PointerEvent) => {
    const r = ref.current?.getBoundingClientRect();
    if (r) setPointer({ c: ((e.clientX - r.left) / r.width) * cols, r: ((e.clientY - r.top) / r.height) * rows });
  };
  return (
    <div ref={ref} onPointerMove={move} onPointerLeave={() => setPointer(null)}
      className={cn("relative overflow-hidden rounded-[var(--radius-card)] border border-border bg-foreground", className)}>
      <div aria-hidden className="grid gap-1.5 p-6 [perspective:800px]"
        style={{ gridTemplateColumns: `repeat(${cols},1fr)` }}>
        {Array.from({ length: cols * rows }, (_, i) => {
          const c = i % cols, r = Math.floor(i / cols);
          const wave = Math.sin(time * 1.6 + (c + r) * 0.55) * 0.5 + 0.5;
          const dist = pointer ? Math.hypot(c - pointer.c, r - pointer.r) : 99;
          const lift = Math.max(0, 1 - dist / 4.5);
          const energy = Math.min(1, wave * 0.45 + lift);
          return (
            <span key={i} className="aspect-square rounded-[3px] transition-[background-color] duration-200"
              style={{
                backgroundColor: `color-mix(in oklch, var(--primary) ${Math.round(energy * 90)}%, var(--foreground))`,
                transform: `translateZ(${energy * 26}px) scale(${0.82 + energy * 0.3})`,
                opacity: 0.35 + energy * 0.65,
              }} />
          );
        })}
      </div>
      {children ? (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center p-6 text-center">
          <div className="pointer-events-auto text-background">{children}</div>
        </div>
      ) : null}
    </div>
  );
}
export default WaveGridBackground;
