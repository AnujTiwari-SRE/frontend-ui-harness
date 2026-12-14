// Vengeance UI pattern, re-implemented token-only (MIT, github.com/Ashutoshx11/VengeanceUI).
"use client";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { cn } from "../../../lib/utils";
export type ScrollDissolveRevealProps = { src?: string; alt?: string; children?: ReactNode; cols?: number; rows?: number; className?: string };
/** Image dissolves in cell by cell as it scrolls through the viewport
    (DOM-grid re-implementation of the upstream React Three Fiber shader). */
export function ScrollDissolveReveal({ src, alt = "Revealed image", children, cols = 16, rows = 10, className }: ScrollDissolveRevealProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [progress, setProgress] = useState(0);
  const order = useMemo(() => {
    const cells = Array.from({ length: cols * rows }, (_, i) => i);
    return cells.sort((a, b) => ((a * 2654435761) % 97) - ((b * 2654435761) % 97));
  }, [cols, rows]);
  const rank = useMemo(() => { const r = new Array(cols * rows); order.forEach((cell, i) => { r[cell] = i / (cols * rows); }); return r; }, [order, cols, rows]);
  useEffect(() => {
    const el = ref.current; if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { setProgress(1); return; }
    const onScroll = () => {
      const r = el.getBoundingClientRect();
      const p = 1 - Math.min(Math.max((r.top - window.innerHeight * 0.15) / (window.innerHeight * 0.75), 0), 1);
      setProgress(p);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  return (
    <div ref={ref} className={cn("relative h-80 overflow-hidden rounded-[var(--radius-card)] border border-border bg-surface shadow-md", className)}>
      {src ? <img src={src} alt={alt} className="absolute inset-0 h-full w-full object-cover" />
        : <div role="img" aria-label={alt} className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-primary-subtle via-accent to-muted text-xl font-semibold text-foreground">{children ?? alt}</div>}
      <div aria-hidden className="absolute inset-0 grid" style={{ gridTemplateColumns: `repeat(${cols},1fr)`, gridTemplateRows: `repeat(${rows},1fr)` }}>
        {rank.map((threshold, i) => (
          <span key={i} className="bg-background transition-opacity duration-300 motion-reduce:transition-none"
            style={{ opacity: progress > threshold ? 0 : 1 }} />
        ))}
      </div>
    </div>
  );
}
export default ScrollDissolveReveal;
