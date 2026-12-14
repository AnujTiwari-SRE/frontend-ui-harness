import { useEffect, useMemo, useState } from "react";
import { useReducedMotion } from "motion/react";
import { cn } from "../../../lib/utils";

export type PixelRevealPreloaderProps = { label?: string; columns?: number; rows?: number; durationMs?: number; variant?: "pixel" | "box"; onComplete?: () => void; className?: string };

export function PixelRevealPreloader({ label = "Loading", columns = 12, rows = 8, durationMs = 1500, variant = "pixel", onComplete, className }: PixelRevealPreloaderProps) {
  const [phase, setPhase] = useState<"in" | "out" | "done">("in");
  const reduce = useReducedMotion();
  const order = useMemo(() => {
    const cells = Array.from({ length: columns * rows }, (_, i) => i);
    let seed = 42;
    for (let i = cells.length - 1; i > 0; i--) { seed = (seed * 1103515245 + 12345) % 2147483648; const j = seed % (i + 1); [cells[i], cells[j]] = [cells[j], cells[i]]; }
    const rank = new Array(cells.length).fill(0);
    cells.forEach((cell, r) => { rank[cell] = r / cells.length; });
    return rank;
  }, [columns, rows]);
  useEffect(() => {
    const t1 = window.setTimeout(() => setPhase("out"), reduce ? 150 : durationMs * 0.55);
    const t2 = window.setTimeout(() => { setPhase("done"); onComplete?.(); }, reduce ? 300 : durationMs);
    return () => { window.clearTimeout(t1); window.clearTimeout(t2); };
  }, [durationMs, onComplete, reduce]);
  if (phase === "done") return null;
  return (
    <div role="status" aria-label={label} className={cn("absolute inset-0 z-40 overflow-hidden rounded-[inherit]", className)}>
      <div aria-hidden className="grid h-full w-full" style={{ gridTemplateColumns: `repeat(${columns}, 1fr)`, gridTemplateRows: `repeat(${rows}, 1fr)` }}>
        {order.map((rank, i) => (
          <span key={i} className={cn("bg-foreground transition-opacity duration-300 motion-reduce:transition-none", variant === "box" && "m-0.5 rounded-sm bg-primary")}
            style={{ opacity: phase === "out" ? 0 : 1, transitionDelay: reduce ? "0ms" : `${rank * durationMs * 0.4}ms` }} />
        ))}
      </div>
      <span className={cn("absolute inset-0 flex items-center justify-center text-xl font-semibold transition-opacity duration-300", phase === "out" ? "opacity-0" : "text-background")}>{label}</span>
    </div>
  );
}
export default PixelRevealPreloader;
