import { useEffect, useRef } from "react";
import { cn } from "../../../lib/utils";

export type GlobeMarker = { lat: number; lng: number; label?: string };
export type InteractiveGlobeProps = { markers?: GlobeMarker[]; className?: string; size?: number };

export function InteractiveGlobe({ markers = [], className, size = 320 }: InteractiveGlobeProps) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current; if (!canvas) return;
    const ctx = canvas.getContext("2d"); if (!ctx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = size * dpr; canvas.height = size * dpr; ctx.scale(dpr, dpr);
    const colour = getComputedStyle(document.documentElement).getPropertyValue("--primary").trim() || "currentColor";
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let rot = 0.4, tilt = 0.35, raf = 0, visible = true, dragging = false, lastX = 0;
    const project = (lat: number, lng: number) => {
      const la = (lat * Math.PI) / 180, lo = ((lng * Math.PI) / 180) + rot;
      const x3 = Math.cos(la) * Math.sin(lo), y3 = Math.sin(la), z3 = Math.cos(la) * Math.cos(lo);
      const y2 = y3 * Math.cos(tilt) - z3 * Math.sin(tilt), z2 = y3 * Math.sin(tilt) + z3 * Math.cos(tilt);
      const R = size * 0.42, cx = size / 2, cy = size / 2;
      return { x: cx + x3 * R, y: cy - y2 * R, z: z2 };
    };
    const draw = () => {
      ctx.clearRect(0, 0, size, size); ctx.fillStyle = colour; ctx.strokeStyle = colour;
      ctx.globalAlpha = 0.25; ctx.beginPath(); ctx.arc(size / 2, size / 2, size * 0.42, 0, Math.PI * 2); ctx.stroke();
      ctx.globalAlpha = 0.7;
      for (let lat = -75; lat <= 75; lat += 15) for (let lng = -180; lng < 180; lng += 10) {
        const p = project(lat, lng); if (p.z < 0) continue;
        ctx.globalAlpha = 0.25 + p.z * 0.55; ctx.beginPath(); ctx.arc(p.x, p.y, 1.4, 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalAlpha = 1;
      for (const m of markers) { const p = project(m.lat, m.lng); if (p.z < 0) continue; ctx.beginPath(); ctx.arc(p.x, p.y, 3.5, 0, Math.PI * 2); ctx.fill(); }
      ctx.globalAlpha = 1;
    };
    const loop = () => { if (visible && !dragging && !reduced) rot += 0.0035; draw(); raf = requestAnimationFrame(loop); };
    draw(); if (!reduced) raf = requestAnimationFrame(loop);
    const io = new IntersectionObserver((e) => { visible = e[0]?.isIntersecting ?? true; }, { threshold: 0.1 }); io.observe(canvas);
    const down = (e: PointerEvent) => { dragging = true; lastX = e.clientX; canvas.setPointerCapture(e.pointerId); };
    const move = (e: PointerEvent) => { if (!dragging) return; rot += (e.clientX - lastX) * 0.008; lastX = e.clientX; if (reduced) draw(); };
    const up = () => { dragging = false; };
    canvas.addEventListener("pointerdown", down); canvas.addEventListener("pointermove", move); canvas.addEventListener("pointerup", up);
    return () => { cancelAnimationFrame(raf); io.disconnect(); canvas.removeEventListener("pointerdown", down); canvas.removeEventListener("pointermove", move); canvas.removeEventListener("pointerup", up); };
  }, [markers, size]);
  return <canvas ref={ref} className={cn("touch-none rounded-full", className)} style={{ width: size, height: size }} role="img" aria-label="Interactive globe" />;
}
export default InteractiveGlobe;
