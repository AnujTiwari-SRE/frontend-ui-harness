// Smooth UI pattern, re-implemented token-only (MIT, github.com/educlopez/smoothui).
"use client";
import { useRef, useState, type PointerEvent } from "react";
import { cn } from "../../../lib/utils";
export type PixelBrushCanvasProps = {
  heading: string;
  description?: string;
  label?: string;
  onClear?: () => void;
  className?: string;
};
/** Pixel brush drawing canvas with clear control. */
export function PixelBrushCanvas({ heading, description, label = "Draw with the pixel brush", onClear, className }: PixelBrushCanvasProps) {
  const ref = useRef<HTMLCanvasElement>(null); const drawing = useRef(false); const [hasInk, setHasInk] = useState(false);
  const pos = (e: PointerEvent<HTMLCanvasElement>) => { const r = e.currentTarget.getBoundingClientRect();
    return { x: (e.clientX - r.left) * (e.currentTarget.width / r.width), y: (e.clientY - r.top) * (e.currentTarget.height / r.height) }; };
  const start = (e: PointerEvent<HTMLCanvasElement>) => { drawing.current = true; const c = ref.current?.getContext("2d"); if (!c) return;
    const p = pos(e); c.beginPath(); c.moveTo(p.x, p.y); };
  const move = (e: PointerEvent<HTMLCanvasElement>) => { if (!drawing.current) return; const c = ref.current?.getContext("2d"); if (!c) return;
    const p = pos(e); c.lineWidth = 2; c.lineCap = "round"; c.strokeStyle = getComputedStyle(e.currentTarget).color; c.lineTo(p.x, p.y); c.stroke(); setHasInk(true); };
  const clear = () => { const el = ref.current; el?.getContext("2d")?.clearRect(0, 0, el.width, el.height); setHasInk(false); onClear?.(); };
  return (<div className={cn("rounded-xl border border-border bg-card p-5", className)} aria-label={heading}>
    <h2 className="text-lg font-semibold text-foreground">{heading}</h2>
    {description ? <p className="mt-1 text-sm text-muted-foreground">{description}</p> : null}
    <canvas ref={ref} width={720} height={280} role="img" aria-label={label}
      onPointerDown={start} onPointerMove={move} onPointerUp={() => { drawing.current = false; }} onPointerLeave={() => { drawing.current = false; }}
      className="mt-4 h-56 w-full touch-none rounded-xl border border-border bg-surface text-foreground" />
    <div className="mt-3 flex items-center gap-3">
      <button type="button" onClick={clear} disabled={!hasInk} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-border bg-card px-4 py-2 text-sm font-medium text-foreground transition-colors motion-reduce:transition-none hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-40">Clear</button>
      <p aria-live="polite" className="text-sm text-muted-foreground">{hasInk ? "Drawing captured" : label}</p>
    </div>
  </div>);
}
export default PixelBrushCanvas;
