import { useRef, useState, type PointerEvent } from "react";
import { cn } from "../../../lib/utils";

export type GooeyBlobFieldProps = { blobs?: number; className?: string };

/** Draggable blobs that visually merge via a blur+contrast filter stack. */
export function GooeyBlobField({ blobs = 4, className }: GooeyBlobFieldProps) {
  const [positions, setPositions] = useState(() => Array.from({ length: blobs }, (_, i) => ({ x: 90 + i * 85, y: 110 + (i % 2) * 60, r: 44 + (i % 3) * 14 })));
  const dragIndex = useRef<number | null>(null);
  const hostRef = useRef<HTMLDivElement>(null);
  const move = (e: PointerEvent) => {
    if (dragIndex.current === null || !hostRef.current) return;
    const rect = hostRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left, y = e.clientY - rect.top;
    setPositions((ps) => ps.map((p, i) => (i === dragIndex.current ? { ...p, x, y } : p)));
  };
  const nudge = (index: number, dx: number, dy: number) =>
    setPositions((ps) => ps.map((p, i) => (i === index ? { ...p, x: p.x + dx, y: p.y + dy } : p)));
  return (
    <div ref={hostRef} onPointerMove={move} onPointerUp={() => { dragIndex.current = null; }}
      className={cn("relative h-72 touch-none select-none overflow-hidden rounded-[var(--radius-card)] border border-border bg-background", className)}>
      <div aria-hidden className="absolute inset-0" style={{ filter: "blur(14px) contrast(22)" }}>
        <div className="absolute inset-0 bg-background" />
        {positions.map((p, i) => (
          <span key={i} className="absolute rounded-full bg-primary" style={{ width: p.r * 2, height: p.r * 2, left: p.x - p.r, top: p.y - p.r }} />
        ))}
      </div>
      {positions.map((p, i) => (
        <button key={i} type="button" aria-label={`Blob ${i + 1}. Drag or use arrow keys.`}
          onPointerDown={(e) => { dragIndex.current = i; e.currentTarget.setPointerCapture(e.pointerId); }}
          onKeyDown={(e) => {
            const step = e.shiftKey ? 24 : 8;
            if (e.key.startsWith("Arrow")) { e.preventDefault(); nudge(i, e.key === "ArrowLeft" ? -step : e.key === "ArrowRight" ? step : 0, e.key === "ArrowUp" ? -step : e.key === "ArrowDown" ? step : 0); }
          }}
          className="absolute cursor-grab rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:cursor-grabbing"
          style={{ width: p.r * 2, height: p.r * 2, left: p.x - p.r, top: p.y - p.r }} />
      ))}
      <span className="pointer-events-none absolute bottom-3 left-3 text-xs text-muted-foreground">Drag the blobs together</span>
    </div>
  );
}
export default GooeyBlobField;
