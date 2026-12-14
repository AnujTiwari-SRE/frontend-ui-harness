// Vengeance UI pattern, re-implemented token-only (MIT, github.com/Ashutoshx11/VengeanceUI).
"use client";
import { useEffect, useRef, type ReactNode } from "react";
import { cn } from "../../../lib/utils";
export type InteractiveParticlesProps = { text?: string; children?: ReactNode; density?: number; className?: string };
type Particle = { x: number; y: number; hx: number; hy: number; vx: number; vy: number };
/** Particles sampled from rendered text that scatter around the cursor and spring home (canvas 2D). */
export function InteractiveParticles({ text = "PARTICLES", children, density = 3, className }: InteractiveParticlesProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let particles: Particle[] = [];
    let raf = 0;
    const pointer = { x: -9999, y: -9999 };
    const primary = getComputedStyle(canvas).getPropertyValue("--primary").trim() || "currentColor";
    const build = () => {
      const rect = canvas.getBoundingClientRect();
      canvas.width = rect.width * dpr; canvas.height = rect.height * dpr;
      const off = document.createElement("canvas");
      off.width = rect.width; off.height = rect.height;
      const octx = off.getContext("2d");
      if (!octx) return;
      octx.font = `700 ${Math.min(rect.width / Math.max(text.length, 1) * 1.5, 92)}px system-ui, sans-serif`;
      octx.textAlign = "center"; octx.textBaseline = "middle";
      octx.fillText(text, rect.width / 2, rect.height / 2);
      const data = octx.getImageData(0, 0, off.width, off.height).data;
      particles = [];
      const gap = Math.max(2, density);
      for (let y = 0; y < off.height; y += gap) {
        for (let x = 0; x < off.width; x += gap) {
          if (data[(y * off.width + x) * 4 + 3] > 128) particles.push({ x, y, hx: x, hy: y, vx: 0, vy: 0 });
        }
      }
    };
    const draw = () => {
      const rect = canvas.getBoundingClientRect();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, rect.width, rect.height);
      ctx.fillStyle = primary;
      for (const p of particles) {
        if (!reduced) {
          const dx = p.x - pointer.x, dy = p.y - pointer.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 70 && dist > 0.01) { const f = (70 - dist) / 70 * 2.4; p.vx += (dx / dist) * f; p.vy += (dy / dist) * f; }
          p.vx += (p.hx - p.x) * 0.045; p.vy += (p.hy - p.y) * 0.045;
          p.vx *= 0.86; p.vy *= 0.86; p.x += p.vx; p.y += p.vy;
        }
        ctx.beginPath(); ctx.arc(p.x, p.y, 1.5, 0, Math.PI * 2); ctx.fill();
      }
      if (!reduced) raf = requestAnimationFrame(draw);
    };
    build(); draw();
    const onMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      pointer.x = e.clientX - rect.left; pointer.y = e.clientY - rect.top;
    };
    const onLeave = () => { pointer.x = -9999; pointer.y = -9999; };
    const onResize = () => { build(); if (reduced) draw(); };
    canvas.addEventListener("pointermove", onMove);
    canvas.addEventListener("pointerleave", onLeave);
    window.addEventListener("resize", onResize);
    return () => { cancelAnimationFrame(raf); canvas.removeEventListener("pointermove", onMove); canvas.removeEventListener("pointerleave", onLeave); window.removeEventListener("resize", onResize); };
  }, [text, density]);
  return (
    <div className={cn("relative overflow-hidden rounded-[var(--radius-card)] border border-border bg-surface", className)}>
      <canvas ref={canvasRef} role="img" aria-label={text} className="block h-56 w-full touch-none" />
      {children ? <div className="relative border-t border-border p-4 text-center text-sm text-muted-foreground">{children}</div> : null}
    </div>
  );
}
export default InteractiveParticles;
