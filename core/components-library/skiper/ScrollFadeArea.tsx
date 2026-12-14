import { useEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "../../../lib/utils";

export type ScrollFadeAreaProps = { children: ReactNode; label?: string; className?: string };

/** Scrollable region whose top/bottom edges fade based on scroll position. */
export function ScrollFadeArea({ children, label = "Scrollable content", className }: ScrollFadeAreaProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [edges, setEdges] = useState({ top: false, bottom: true });
  const update = () => {
    const el = ref.current;
    if (!el) return;
    setEdges({ top: el.scrollTop > 4, bottom: el.scrollTop + el.clientHeight < el.scrollHeight - 4 });
  };
  useEffect(() => { update(); }, []);
  const mask = `linear-gradient(to bottom, ${edges.top ? "transparent" : "var(--foreground)"}, var(--foreground) 40px, var(--foreground) calc(100% - 40px), ${edges.bottom ? "transparent" : "var(--foreground)"})`;
  return (
    <div ref={ref} onScroll={update} tabIndex={0} role="region" aria-label={label}
      className={cn("max-h-80 overflow-y-auto rounded-[var(--radius-card)] border border-border bg-card p-5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring", className)}
      style={{ maskImage: mask, WebkitMaskImage: mask }}>
      {children}
    </div>
  );
}
export default ScrollFadeArea;
