import { useEffect, useRef, type ReactNode } from "react";
import { cn } from "../../../lib/utils";

export type LiquidRippleSurfaceProps = { children?: ReactNode; className?: string };

/** Canvas ripple field: pointer movement spawns expanding rings. Decorative, fine-pointer only. */
export function LiquidRippleSurface({ children, className }: LiquidRippleSurfaceProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const hostRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const canvas = canvasRef.current, host = hostRef.current;
    if (!canvas || !host) return;
    if (!window.matchMedia("(pointer: fine)").matches || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    let raf = 0, last = 0;
    const rings: { x: number; y: number; r: number; a: number }[] = [];
    const resize = () => { canvas.width = host.clientWidth; canvas.height = host.clientHeight; };
    resize();
    const ro = new ResizeObserver(resize); ro.observe(host);
    const color = getComputedStyle(host).getPropertyValue("--primary").trim();
    const tick = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.strokeStyle = color;
      for (let i = rings.length - 1; i >= 0; i--) {
        const ring = rings[i]; ring.r += 1.6; ring.a -= 0.012;
        if (ring.a <= 0) { rings.splice(i, 1); continue; }
        ctx.globalAlpha = ring.a; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.arc(ring.x, ring.y, ring.r, 0, Math.PI * 2); ctx.stroke();
        ctx.globalAlpha = ring.a * 0.5;
        ctx.beginPath(); ctx.arc(ring.x, ring.y, ring.r * 0.62, 0, Math.PI * 2); ctx.stroke();
      }
      ctx.globalAlpha = 1;
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    const onMove = (e: PointerEvent) => {
      const now = performance.now();
      if (now - last < 40) return; last = now;
      const rect = host.getBoundingClientRect();
      rings.push({ x: e.clientX - rect.left, y: e.clientY - rect.top, r: 2, a: 0.55 });
      if (rings.length > 42) rings.shift();
    };
    host.addEventListener("pointermove", onMove);
    return () => { cancelAnimationFrame(raf); ro.disconnect(); host.removeEventListener("pointermove", onMove); };
  }, []);
  return (
    <div ref={hostRef} className={cn("relative overflow-hidden rounded-[var(--radius-card)] border border-border bg-surface", className)}>
      <canvas ref={canvasRef} aria-hidden className="pointer-events-none absolute inset-0 h-full w-full" />
      <div className="relative">{children}</div>
    </div>
  );
}
export default LiquidRippleSurface;
