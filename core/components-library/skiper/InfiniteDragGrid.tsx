import { useRef, useState, type PointerEvent, type ReactNode } from "react";
import { cn } from "../../../lib/utils";

export type DragGridItem = { id: string; label: string; content?: ReactNode };
export type InfiniteDragGridProps = { items: DragGridItem[]; columns?: number; cellSize?: number; variant?: "grid" | "canvas"; className?: string };

/** Drag/wheel-pannable tile field that wraps seamlessly (tiles repeat 3x3). */
export function InfiniteDragGrid({ items, columns = 4, cellSize = 144, variant = "grid", className }: InfiniteDragGridProps) {
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const drag = useRef<{ px: number; py: number; ox: number; oy: number } | null>(null);
  const rows = Math.max(1, Math.ceil(items.length / columns));
  const tileW = columns * cellSize, tileH = rows * cellSize;
  const wrap = (v: number, size: number) => ((v % size) + size) % size - size;
  const onDown = (e: PointerEvent<HTMLDivElement>) => { drag.current = { px: e.clientX, py: e.clientY, ox: offset.x, oy: offset.y }; e.currentTarget.setPointerCapture(e.pointerId); };
  const onMove = (e: PointerEvent<HTMLDivElement>) => { if (drag.current) setOffset({ x: drag.current.ox + e.clientX - drag.current.px, y: drag.current.oy + e.clientY - drag.current.py }); };
  const end = () => { drag.current = null; };
  return (
    <div role="application" aria-label="Draggable tile grid. Use arrow keys to pan." tabIndex={0}
      onPointerDown={onDown} onPointerMove={onMove} onPointerUp={end} onPointerCancel={end}
      onWheel={(e) => setOffset((o) => ({ x: o.x - e.deltaX, y: o.y - e.deltaY }))}
      onKeyDown={(e) => { const step = 48; if (e.key.startsWith("Arrow")) { e.preventDefault(); setOffset((o) => ({ x: o.x + (e.key === "ArrowLeft" ? step : e.key === "ArrowRight" ? -step : 0), y: o.y + (e.key === "ArrowUp" ? step : e.key === "ArrowDown" ? -step : 0) })); } }}
      className={cn("relative h-96 cursor-grab touch-none select-none overflow-hidden rounded-[var(--radius-card)] border border-border bg-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:cursor-grabbing", className)}>
      <div aria-hidden className="absolute left-0 top-0" style={{ transform: `translate(${wrap(offset.x, tileW)}px, ${wrap(offset.y, tileH)}px)` }}>
        {[0, 1, 2].map((ry) => [0, 1, 2].map((rx) => (
          <div key={`${rx}-${ry}`} className="absolute grid" style={{ left: rx * tileW, top: ry * tileH, gridTemplateColumns: `repeat(${columns}, ${cellSize}px)` }}>
            {items.map((item) => (
              <div key={item.id} className="flex items-center justify-center p-2" style={{ width: cellSize, height: cellSize }}>
                <div className={cn("flex h-full w-full flex-col items-center justify-center gap-2 rounded-[var(--radius-card)] border border-border bg-card p-4 text-center text-sm text-foreground", variant === "canvas" && "rotate-1")} style={{ boxShadow: "var(--shadow-sm)" }}>
                  {item.content}<span className="min-w-0 truncate font-medium">{item.label}</span>
                </div>
              </div>
            ))}
          </div>
        )))}
      </div>
      <span className="pointer-events-none absolute bottom-3 left-3 rounded-full bg-card/90 px-3 py-1 text-xs text-muted-foreground">Drag, scroll, or use arrow keys</span>
    </div>
  );
}
export default InfiniteDragGrid;
