import { useEffect, useRef } from "react";
import { cn } from "../../../lib/utils";
export type FlickeringGridProps = { className?: string; squareSize?: number; gap?: number; maxOpacity?: number };
export function FlickeringGrid({ className, squareSize = 4, gap = 5, maxOpacity = 0.45 }: FlickeringGridProps) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current; if (!canvas) return;
    const ctx = canvas.getContext("2d"); if (!ctx) return;
    const parent = canvas.parentElement; if (!parent) return;
    const colour = getComputedStyle(document.documentElement).getPropertyValue("--primary").trim() || "currentColor";
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0, visible = true, last = 0;
    const resize = () => { const r = parent.getBoundingClientRect(); canvas.width = Math.floor(r.width); canvas.height = Math.floor(r.height); };
    resize();
    const step = squareSize + gap;
    const draw = (t: number) => {
      if (t - last < 90) { raf = requestAnimationFrame(draw); return; }
      last = t; ctx.clearRect(0, 0, canvas.width, canvas.height); ctx.fillStyle = colour;
      for (let x = 0; x < canvas.width; x += step) for (let y = 0; y < canvas.height; y += step) { ctx.globalAlpha = Math.random() * maxOpacity; ctx.fillRect(x, y, squareSize, squareSize); }
      ctx.globalAlpha = 1;
      if (visible && !reduced) raf = requestAnimationFrame(draw);
    };
    if (reduced) { ctx.fillStyle = colour; ctx.globalAlpha = 0.25; for (let x = 0; x < canvas.width; x += step) for (let y = 0; y < canvas.height; y += step) ctx.fillRect(x, y, squareSize, squareSize); ctx.globalAlpha = 1; }
    else raf = requestAnimationFrame(draw);
    const io = new IntersectionObserver((e) => { visible = e[0]?.isIntersecting ?? true; }, { threshold: 0.05 }); io.observe(canvas);
    const ro = new ResizeObserver(resize); ro.observe(parent);
    return () => { cancelAnimationFrame(raf); io.disconnect(); ro.disconnect(); };
  }, [squareSize, gap, maxOpacity]);
  return <canvas ref={ref} className={cn("pointer-events-none absolute inset-0 h-full w-full", className)} aria-hidden="true" />;
}
export default FlickeringGrid;
