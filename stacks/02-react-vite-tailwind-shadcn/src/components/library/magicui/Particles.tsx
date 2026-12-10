import { useEffect, useRef } from "react";
import { cn } from "../../../lib/utils";
export type ParticlesProps = { className?: string; quantity?: number; connectLines?: boolean; size?: number };
export function Particles({ className, quantity = 60, connectLines = false, size = 2 }: ParticlesProps) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current; if (!canvas) return;
    const ctx = canvas.getContext("2d"); if (!ctx) return;
    const parent = canvas.parentElement; if (!parent) return;
    const colour = getComputedStyle(document.documentElement).getPropertyValue("--foreground").trim() || "currentColor";
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let w = 0, h = 0, raf = 0, visible = true;
    type P = { x: number; y: number; vx: number; vy: number };
    let pts: P[] = [];
    const resize = () => { const r = parent.getBoundingClientRect(); w = r.width; h = r.height; canvas.width = w * dpr; canvas.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); pts = Array.from({ length: quantity }, () => ({ x: Math.random() * w, y: Math.random() * h, vx: (Math.random() - 0.5) * 0.35, vy: (Math.random() - 0.5) * 0.35 })); };
    resize();
    const draw = () => {
      ctx.clearRect(0, 0, w, h); ctx.fillStyle = colour; ctx.strokeStyle = colour;
      for (const p of pts) { ctx.globalAlpha = 0.5; ctx.beginPath(); ctx.arc(p.x, p.y, size / 2, 0, Math.PI * 2); ctx.fill(); }
      if (connectLines) { ctx.globalAlpha = 0.14; for (let i = 0; i < pts.length; i++) for (let j = i + 1; j < pts.length; j++) { const a = pts[i], b = pts[j]; if (!a || !b) continue; const d = Math.hypot(a.x - b.x, a.y - b.y); if (d < 110) { ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); } } }
      ctx.globalAlpha = 1;
    };
    const loop = () => { for (const p of pts) { p.x += p.vx; p.y += p.vy; if (p.x < 0 || p.x > w) p.vx *= -1; if (p.y < 0 || p.y > h) p.vy *= -1; } draw(); if (visible && !reduced) raf = requestAnimationFrame(loop); };
    draw(); if (!reduced) raf = requestAnimationFrame(loop);
    const io = new IntersectionObserver((e) => { visible = e[0]?.isIntersecting ?? true; }, { threshold: 0.05 }); io.observe(canvas);
    const ro = new ResizeObserver(resize); ro.observe(parent);
    return () => { cancelAnimationFrame(raf); io.disconnect(); ro.disconnect(); };
  }, [quantity, connectLines, size]);
  return <canvas ref={ref} className={cn("pointer-events-none absolute inset-0 h-full w-full", className)} aria-hidden="true" />;
}
export default Particles;
