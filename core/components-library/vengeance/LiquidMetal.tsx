// Vengeance UI pattern, re-implemented token-only (MIT, github.com/Ashutoshx11/VengeanceUI).
"use client";
import { useEffect, useRef, type ReactNode } from "react";
import { cn } from "../../../lib/utils";
export type LiquidMetalProps = { children?: ReactNode; className?: string; speed?: number };
/** Metallic fluid surface (CSS re-implementation of the shader): drifting specular bands over token metal. */
export function LiquidMetal({ children, className, speed = 9 }: LiquidMetalProps) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0; const start = performance.now();
    const tick = (t: number) => {
      const s = ((t - start) / 1000) * (10 / Math.max(speed, 1));
      el.style.backgroundPosition = `${50 + Math.sin(s) * 45}% ${50 + Math.cos(s * 0.8) * 45}%, ${50 + Math.cos(s * 0.6) * 50}% 50%`;
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [speed]);
  return (
    <div ref={ref} className={cn("relative flex min-h-40 items-center justify-center overflow-hidden rounded-[var(--radius-card)] border border-border-strong text-foreground shadow-md", className)}
      style={{ backgroundImage: "radial-gradient(ellipse 90% 60% at 30% 20%, var(--background) 0%, transparent 55%), linear-gradient(115deg, var(--muted) 0%, var(--border-strong) 28%, var(--background) 48%, var(--muted-foreground) 68%, var(--muted) 100%)", backgroundSize: "180% 180%, 220% 220%" }}>
      {children ? <div className="relative px-6 py-8 text-center font-semibold">{children}</div> : null}
    </div>
  );
}
export default LiquidMetal;
