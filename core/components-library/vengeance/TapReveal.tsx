// Vengeance UI pattern, re-implemented token-only (MIT, github.com/Ashutoshx11/VengeanceUI).
"use client";
import { useMemo, useState, type ReactNode } from "react";
import { MousePointerClick, RotateCcw } from "lucide-react";
import { cn } from "../../../lib/utils";
export type TapRevealProps = { children: ReactNode; hint?: string; cols?: number; rows?: number; className?: string };
/** Content hidden behind a shimmering pixel field that dissolves cell by cell from the tap point. */
export function TapReveal({ children, hint = "Tap to reveal", cols = 14, rows = 9, className }: TapRevealProps) {
  const [origin, setOrigin] = useState<{ c: number; r: number } | null>(null);
  const cells = useMemo(() => Array.from({ length: cols * rows }, (_, i) => ({ c: i % cols, r: Math.floor(i / cols) })), [cols, rows]);
  const revealed = origin !== null;
  return (
    <div className={cn("relative overflow-hidden rounded-[var(--radius-card)] border border-border bg-card shadow-sm", className)}>
      <div aria-hidden={!revealed} className={cn("p-6 transition-opacity duration-700", revealed ? "opacity-100" : "opacity-0")}>{children}</div>
      {!revealed || origin ? (
        <div aria-hidden className="pointer-events-none absolute inset-0 grid" style={{ gridTemplateColumns: `repeat(${cols},1fr)`, gridTemplateRows: `repeat(${rows},1fr)` }}>
          {cells.map((cell, i) => {
            const dist = origin ? Math.hypot(cell.c - origin.c, cell.r - origin.r) : 0;
            return <span key={i} className="bg-primary-subtle transition-[opacity,transform] duration-500 ease-out motion-reduce:transition-none"
              style={{ opacity: revealed ? 0 : 0.55 + ((cell.c * 7 + cell.r * 13) % 5) * 0.11, transform: revealed ? "scale(0.4)" : "scale(1)", transitionDelay: `${dist * 45}ms` }} />;
          })}
        </div>
      ) : null}
      {!revealed ? (
        <button type="button" aria-label={hint}
          onClick={(e) => {
            const r = e.currentTarget.getBoundingClientRect();
            setOrigin({ c: Math.floor(((e.clientX - r.left) / r.width) * cols), r: Math.floor(((e.clientY - r.top) / r.height) * rows) });
          }}
          className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-sm font-medium text-foreground outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring">
          <MousePointerClick aria-hidden className="h-6 w-6 animate-bounce text-primary motion-reduce:animate-none" />
          {hint}
        </button>
      ) : (
        <button type="button" onClick={() => setOrigin(null)} aria-label="Hide again"
          className="absolute right-3 top-3 rounded-full border border-border bg-card p-1.5 text-muted-foreground shadow-xs outline-none transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring">
          <RotateCcw aria-hidden className="h-3.5 w-3.5" />
        </button>
      )}
    </div>
  );
}
export default TapReveal;
