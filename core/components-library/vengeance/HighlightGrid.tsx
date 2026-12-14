// Vengeance UI pattern, re-implemented token-only (MIT, github.com/Ashutoshx11/VengeanceUI).
"use client";
import { useRef, useState, type ReactNode } from "react";
import { cn } from "../../../lib/utils";
export type HighlightCell = { title: string; body?: ReactNode; icon?: ReactNode };
export type HighlightGridProps = { cells?: HighlightCell[]; className?: string };
const defaults: HighlightCell[] = ["Fast", "Secure", "Flexible", "Observable", "Accessible", "Affordable"].map((t) => ({
  title: t, body: `What ${t.toLowerCase()} means in practice, in one line.`,
}));
/** Grid where a soft highlight glides behind the hovered/focused cell. */
export function HighlightGrid({ cells = defaults, className }: HighlightGridProps) {
  const gridRef = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState<{ x: number; y: number; w: number; h: number } | null>(null);
  const moveTo = (el: HTMLElement) => {
    const grid = gridRef.current; if (!grid) return;
    const g = grid.getBoundingClientRect(), r = el.getBoundingClientRect();
    setBox({ x: r.left - g.left, y: r.top - g.top, w: r.width, h: r.height });
  };
  return (
    <div ref={gridRef} onPointerLeave={() => setBox(null)}
      className={cn("relative grid gap-2 rounded-[var(--radius-card)] border border-border bg-surface p-2 sm:grid-cols-2 lg:grid-cols-3", className)}>
      <div aria-hidden className="pointer-events-none absolute rounded-[var(--radius-media)] bg-primary-subtle ring-1 ring-primary-border transition-[transform,width,height,opacity] duration-300 ease-out motion-reduce:transition-none"
        style={{ width: box?.w ?? 0, height: box?.h ?? 0, transform: `translate(${box?.x ?? 0}px, ${box?.y ?? 0}px)`, opacity: box ? 1 : 0, left: 0, top: 0 }} />
      {cells.map((cell) => (
        <article key={cell.title} tabIndex={0}
          onPointerEnter={(e) => moveTo(e.currentTarget)} onFocus={(e) => moveTo(e.currentTarget)}
          className="relative rounded-[var(--radius-media)] p-5 outline-none focus-visible:ring-2 focus-visible:ring-ring">
          {cell.icon ? <div aria-hidden className="mb-3 text-primary">{cell.icon}</div> : null}
          <h3 className="text-base font-semibold text-foreground">{cell.title}</h3>
          {cell.body ? <div className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{cell.body}</div> : null}
        </article>
      ))}
    </div>
  );
}
export default HighlightGrid;
