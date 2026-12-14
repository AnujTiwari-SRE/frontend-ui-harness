import { useEffect, useRef, type ReactNode } from "react";
import { cn } from "../../../lib/utils";

export type DrawingCursorCanvasProps = { children?: ReactNode; strokeWidth?: number; fade?: boolean; className?: string };

/** Pointer leaves a fading ink trail on a canvas behind the content. Fine-pointer, motion-safe only. */
export function DrawingCursorCanvas({ children, strokeWidth = 2, fade = true, className }: DrawingCursorCanvasProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const host = hostRef.current, canvas = canvasRef.current;
    if (!host || !canvas) return;
    if (!window.matchMedia("(pointer: fine)").matches || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const resize = () => { canvas.width = host.clientWidth; canvas.height = host.clientHeight; };
    resize();
    const ro = new ResizeObserver(resize); ro.observe(host);
    const color = getComputedStyle(host).getPropertyValue("--primary").trim();
    let last: { x: number; y: number } | null = null;
    let raf = 0;
    const fadeTick = () => {
      if (fade) {
        ctx.globalCompositeOperation = "destination-out";
        ctx.globalAlpha = 0.045;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.globalAlpha = 1;
        ctx.globalCompositeOperation = "source-over";
      }
      raf = requestAnimationFrame(fadeTick);
    };
    raf = requestAnimationFrame(fadeTick);
    const onMove = (e: PointerEvent) => {
      const rect = host.getBoundingClientRect();
      const point = { x: e.clientX - rect.left, y: e.clientY - rect.top };
      if (last) {
        ctx.strokeStyle = color;
        ctx.lineWidth = strokeWidth;
        ctx.lineCap = "round";
        ctx.beginPath(); ctx.moveTo(last.x, last.y); ctx.lineTo(point.x, point.y); ctx.stroke();
      }
      last = point;
    };
    const onLeave = () => { last = null; };
    host.addEventListener("pointermove", onMove);
    host.addEventListener("pointerleave", onLeave);
    return () => { cancelAnimationFrame(raf); ro.disconnect(); host.removeEventListener("pointermove", onMove); host.removeEventListener("pointerleave", onLeave); };
  }, [strokeWidth, fade]);
  return (
    <div ref={hostRef} className={cn("relative overflow-hidden rounded-[var(--radius-card)] border border-border bg-surface", className)}>
      <canvas ref={canvasRef} aria-hidden className="pointer-events-none absolute inset-0 h-full w-full" />
      <div className="relative">{children}</div>
    </div>
  );
}
export default DrawingCursorCanvas;
