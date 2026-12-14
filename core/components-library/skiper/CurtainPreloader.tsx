import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { cn } from "../../../lib/utils";

export type CurtainPreloaderProps = { label?: string; variant?: "brand" | "stairs" | "double-stairs"; durationMs?: number; onComplete?: () => void; className?: string };

/** Full-cover loading curtain that exits as staggered columns. Render inside a relative parent. */
export function CurtainPreloader({ label = "Loading", variant = "stairs", durationMs = 1600, onComplete, className }: CurtainPreloaderProps) {
  const [done, setDone] = useState(false);
  const reduce = useReducedMotion();
  useEffect(() => {
    const t = window.setTimeout(() => { setDone(true); onComplete?.(); }, reduce ? 200 : durationMs);
    return () => window.clearTimeout(t);
  }, [durationMs, onComplete, reduce]);
  const columns = variant === "brand" ? 1 : 6;
  return (
    <AnimatePresence>
      {!done && (
        <div role="status" aria-label={label} className={cn("absolute inset-0 z-40 flex overflow-hidden rounded-[inherit]", className)}>
          {Array.from({ length: columns }).map((_, i) => (
            <motion.div key={i} aria-hidden className="h-full flex-1 bg-foreground"
              initial={{ y: 0 }} exit={{ y: variant === "double-stairs" && i % 2 ? "100%" : "-100%" }}
              transition={{ duration: reduce ? 0 : 0.55, delay: reduce ? 0 : i * 0.07, ease: [0.76, 0, 0.24, 1] }} />
          ))}
          <motion.span exit={{ opacity: 0 }} className="absolute inset-0 flex items-center justify-center text-2xl font-semibold tracking-tight text-background">
            {label}<span aria-hidden className="motion-safe:animate-pulse">…</span>
          </motion.span>
        </div>
      )}
    </AnimatePresence>
  );
}
export default CurtainPreloader;
