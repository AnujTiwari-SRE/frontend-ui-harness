// Vengeance UI pattern, re-implemented token-only (MIT, github.com/Ashutoshx11/VengeanceUI).
"use client";
import { useEffect, useRef, type ReactNode } from "react";
import { cn } from "../../../lib/utils";
export type TwistingRibbonProps = { children?: ReactNode; segments?: number; className?: string };
/** 3D waving ribbon built from twisting segments (CSS-3D re-implementation of the WebGL original). */
export function TwistingRibbon({ children, segments = 42, className }: TwistingRibbonProps) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0; const start = performance.now();
    const tick = (t: number) => {
      const time = (t - start) / 1000;
      const kids = el.children;
      for (let i = 0; i < kids.length; i++) {
        const p = i / Math.max(kids.length - 1, 1);
        const twist = Math.sin(time * 1.4 + p * Math.PI * 3.2) * 72;
        const y = Math.sin(time * 1.1 + p * Math.PI * 2.4) * 34;
        (kids[i] as HTMLElement).style.transform = `translateY(${y}px) rotateX(${twist}deg)`;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [segments]);
  return (
    <div className={cn("relative overflow-hidden rounded-[var(--radius-card)] border border-border bg-foreground", className)}>
      <div ref={ref} aria-hidden className="flex h-64 items-center justify-center px-4 [perspective:700px]">
        {Array.from({ length: segments }, (_, i) => {
          const p = i / Math.max(segments - 1, 1);
          return (
            <span key={i} className="h-28 flex-1 [transform-style:preserve-3d]"
              style={{ background: `linear-gradient(180deg, color-mix(in oklch, var(--primary) ${Math.round(45 + p * 55)}%, var(--accent)), var(--primary))`,
                opacity: 0.55 + Math.sin(p * Math.PI) * 0.45 }} />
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
export default TwistingRibbon;
