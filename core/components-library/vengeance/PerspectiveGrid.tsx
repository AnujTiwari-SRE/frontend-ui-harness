// Vengeance UI pattern, re-implemented token-only (MIT, github.com/Ashutoshx11/VengeanceUI).
"use client";
import { useRef, useState, type PointerEvent, type ReactNode } from "react";
import { cn } from "../../../lib/utils";
export type PerspectiveGridProps = { children?: ReactNode; className?: string };
/** 3D perspective matrix floor that tilts toward the pointer. */
export function PerspectiveGrid({ children, className }: PerspectiveGridProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [tilt, setTilt] = useState({ x: 62, y: 0 });
  const move = (e: PointerEvent) => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const r = ref.current?.getBoundingClientRect();
    if (!r) return;
    const px = (e.clientX - r.left) / r.width - 0.5;
    const py = (e.clientY - r.top) / r.height - 0.5;
    setTilt({ x: 62 - py * 14, y: px * 16 });
  };
  return (
    <div ref={ref} onPointerMove={move} onPointerLeave={() => setTilt({ x: 62, y: 0 })}
      className={cn("relative overflow-hidden rounded-[var(--radius-card)] border border-border bg-foreground", className)}>
      <style>{`@keyframes v-grid-scroll{from{background-position:0 0}to{background-position:0 44px}} @media (prefers-reduced-motion: reduce){.v-grid-floor{animation:none!important}}`}</style>
      <div aria-hidden className="absolute inset-0 flex items-end justify-center [perspective:520px]">
        <div className="v-grid-floor h-[130%] w-[220%] origin-bottom transition-transform duration-300 ease-out motion-reduce:transition-none"
          style={{
            transform: `rotateX(${tilt.x}deg) rotateZ(${tilt.y * 0.35}deg) translateY(18%)`,
            backgroundImage: "linear-gradient(to right, color-mix(in oklch, var(--primary) 55%, transparent) 1.5px, transparent 1.5px), linear-gradient(to bottom, color-mix(in oklch, var(--primary) 55%, transparent) 1.5px, transparent 1.5px)",
            backgroundSize: "44px 44px",
            maskImage: "linear-gradient(to top, var(--foreground) 30%, transparent 88%)",
            animation: "v-grid-scroll 1.6s linear infinite",
          }} />
      </div>
      <div aria-hidden className="absolute inset-x-0 top-0 h-1/2 bg-gradient-to-b from-foreground via-foreground/60 to-transparent" />
      <div className="relative flex min-h-72 items-center justify-center p-6 text-center text-background">{children}</div>
    </div>
  );
}
export default PerspectiveGrid;
