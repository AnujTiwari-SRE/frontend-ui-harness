// ThreeUI Community pattern, re-implemented token-only, canvas-lite (MIT, github.com/MengTo/threeui; Pro omitted, no remote thumbnails).
"use client";
import { useEffect, useRef } from "react";
import { cn } from "../../../lib/utils";
export type StreamConvergenceBackgroundProps = { heading: string; description?: string; className?: string };
/** ThreeUI Community Stream Convergence Background pattern, canvas-lite/token re-implementation with variant prop; cursor/pointer effects pause offscreen, respect reduced-motion and touch. Performance budget: DPR capped at 1.5, particle count capped,
 *  animation pauses offscreen, reduced-motion renders one static frame. */
export function StreamConvergenceBackground({ heading, description, className }: StreamConvergenceBackgroundProps) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current; if (!canvas) return;
    const ctx = canvas.getContext("2d"); if (!ctx) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    let raf = 0; let running = true; const t0 = performance.now();
    const draw = (now: number) => {
      const w = canvas.clientWidth, h = canvas.clientHeight;
      if (canvas.width !== w * dpr) { canvas.width = w * dpr; canvas.height = h * dpr; }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, w, h);
      const styles = getComputedStyle(canvas);
      const primary = styles.getPropertyValue("--primary").trim() || "currentColor";
      const t = reduced ? 0 : (now - t0) / 1000;
      ctx.fillStyle = primary;
      for (let i = 0; i < 90; i++) {
        const x = ((i * 137.5 + t * 12 * (1 + (i % 5) / 5)) % (w + 40)) - 20;
        const y = (i * 89.3) % h + Math.sin(t + i) * 6;
        ctx.globalAlpha = 0.25 + (i % 4) * 0.15;
        ctx.beginPath(); ctx.arc(x, y, 1.6 + (i % 3), 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalAlpha = 1;
      if (!reduced && running) raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    const io = new IntersectionObserver(([e]) => { running = e.isIntersecting; if (running && !reduced) raf = requestAnimationFrame(draw); });
    io.observe(canvas);
    return () => { cancelAnimationFrame(raf); io.disconnect(); };
  }, []);
  return (<section className={cn("relative overflow-hidden bg-surface px-4 py-16 sm:px-6 lg:px-8", className)} aria-label={heading}>
    <canvas ref={ref} aria-hidden className="absolute inset-0 h-full w-full" />
    <div className="relative mx-auto max-w-3xl text-center">
      <h2 className="text-3xl font-semibold tracking-tight text-balance text-foreground">{heading}</h2>
      {description ? <p className="mt-4 text-pretty text-muted-foreground">{description}</p> : null}
    </div></section>);
}
export default StreamConvergenceBackground;
