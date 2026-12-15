// ThreeUI Community pattern, re-implemented token-only, canvas-lite (MIT, github.com/MengTo/threeui; Pro omitted, no remote thumbnails).
"use client";
import { useEffect, useRef } from "react";
import { cn } from "../../../lib/utils";
export type EmeraldHorizonBackgroundProps = { heading: string; description?: string; className?: string };
/** ThreeUI Community Emerald Horizon Background pattern, canvas-lite/token re-implementation. Canvas-lite "horizon" draw mode (v20.4 refinement): token colours only,
 *  DPR capped at 1.5, area-scaled particle cap, single-rAF loop that pauses
 *  offscreen and when the tab is hidden, delta-time clock (no jump on resume),
 *  reduced-motion renders one static frame, canvas never intercepts clicks. */
export function EmeraldHorizonBackground({ heading, description, className }: EmeraldHorizonBackgroundProps) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current; if (!canvas) return;
    const ctx = canvas.getContext("2d"); if (!ctx) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const rnd = (i: number, s = 0) => { const x = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return x - Math.floor(x); };
    let raf = 0, running = false, visible = true, last = 0, t = 0;
    let cols: string[] = [], primary = "currentColor", foreground = "currentColor";
    const readTokens = () => {
      const st = getComputedStyle(canvas);
      const get = (v: string) => st.getPropertyValue(v).trim();
      primary = get("--primary") || "currentColor";
      foreground = get("--foreground") || primary;
      cols = [primary, get("--chart-1") || primary, get("--chart-2") || primary,
              get("--chart-3") || primary, get("--chart-4") || primary].filter(Boolean);
    };
    readTokens();
    const draw = (now: number) => {
      raf = 0;
      const w = canvas.clientWidth, h = canvas.clientHeight;
      if (!w || !h) { if (running) raf = requestAnimationFrame(draw); return; }
      const pw = Math.round(w * dpr), ph = Math.round(h * dpr);
      if (canvas.width !== pw || canvas.height !== ph) { canvas.width = pw; canvas.height = ph; }
      if (last) t += Math.min(0.05, (now - last) / 1000); // clamped delta: pause-safe
      last = now;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, w, h);
      const n = Math.max(24, Math.min(90, Math.round((w * h) / 9000))); // area-scaled cap

      const cx = w / 2, hy = h * 0.62;
      const glow = ctx.createRadialGradient(cx, hy, 0, cx, hy, Math.max(w, h) * 0.55);
      glow.addColorStop(0, "color-mix(in oklch, " + primary + " 42%, transparent)");
      glow.addColorStop(1, "color-mix(in oklch, " + primary + " 0%, transparent)");
      ctx.fillStyle = glow; ctx.globalAlpha = 1; ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = primary; ctx.globalAlpha = 0.85; // sun disc, slow breathing
      ctx.beginPath(); ctx.arc(cx, hy - h * 0.1 + Math.sin(t * 0.5) * 4, Math.min(w, h) * 0.09, 0, Math.PI * 2); ctx.fill();
      for (let layer = 0; layer < 4; layer++) { // ridged silhouettes, nearer = darker
        ctx.fillStyle = cols[layer % cols.length]; ctx.globalAlpha = 0.16 + layer * 0.17;
        ctx.beginPath(); ctx.moveTo(0, h);
        for (let x = 0; x <= w; x += 14) {
          const y = hy + layer * h * 0.07 + Math.sin(x * 0.006 + layer * 2.1 + t * 0.12) * (10 + layer * 5)
            + Math.sin(x * 0.02 + layer) * 4;
          ctx.lineTo(x, y);
        }
        ctx.lineTo(w, h); ctx.closePath(); ctx.fill();
      }
      ctx.globalAlpha = 1;
      if (running && !reduced) raf = requestAnimationFrame(draw);
    };
    const start = () => { if (!running && visible && !document.hidden) { running = true; last = 0; if (!raf) raf = requestAnimationFrame(draw); } };
    const stop = () => { running = false; cancelAnimationFrame(raf); raf = 0; };
    if (reduced) { raf = requestAnimationFrame(draw); }
    else {
      const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) { readTokens(); start(); } else stop(); });
      io.observe(canvas);
      const onVis = () => { if (document.hidden) stop(); else { readTokens(); start(); } };
      document.addEventListener("visibilitychange", onVis);
      start();
      return () => { stop(); io.disconnect(); document.removeEventListener("visibilitychange", onVis); };
    }
    return () => cancelAnimationFrame(raf);
  }, []);
  return (<section className={cn("relative flex min-h-[22rem] items-center overflow-hidden bg-surface px-4 py-16 sm:px-6 lg:px-8", className)} aria-label={heading}>
    <canvas ref={ref} aria-hidden className="pointer-events-none absolute inset-0 h-full w-full" />
    <div className="relative mx-auto max-w-3xl text-center">
      <h2 className="text-3xl font-semibold tracking-tight text-balance text-foreground">{heading}</h2>
      {description ? <p className="mt-4 text-pretty text-muted-foreground">{description}</p> : null}
    </div></section>);
}
export default EmeraldHorizonBackground;
