import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { cn } from "../../../lib/utils";

export type WordCyclePreloaderProps = { words?: string[]; intervalMs?: number; onComplete?: () => void; className?: string };

export function WordCyclePreloader({ words = ["Hello", "Bonjour", "Hola", "Namaste", "Welcome"], intervalMs = 420, onComplete, className }: WordCyclePreloaderProps) {
  const [index, setIndex] = useState(0);
  const [done, setDone] = useState(false);
  const reduce = useReducedMotion();
  useEffect(() => {
    if (reduce) { const t = window.setTimeout(() => { setDone(true); onComplete?.(); }, 300); return () => window.clearTimeout(t); }
    if (index >= words.length) { const t = window.setTimeout(() => { setDone(true); onComplete?.(); }, 250); return () => window.clearTimeout(t); }
    const t = window.setTimeout(() => setIndex((i) => i + 1), index === 0 ? intervalMs * 1.6 : intervalMs);
    return () => window.clearTimeout(t);
  }, [index, words.length, intervalMs, onComplete, reduce]);
  return (
    <AnimatePresence>
      {!done && (
        <motion.div role="status" aria-label="Loading" exit={{ y: "-100%" }} transition={{ duration: reduce ? 0 : 0.6, ease: [0.76, 0, 0.24, 1] }}
          className={cn("absolute inset-0 z-40 flex items-center justify-center overflow-hidden rounded-[inherit] bg-foreground text-background", className)}>
          <AnimatePresence mode="wait" initial={false}>
            <motion.span key={index} initial={{ y: 24, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -24, opacity: 0 }} transition={{ duration: 0.22 }} className="text-4xl font-semibold tracking-tight">
              {words[Math.min(index, words.length - 1)]}
            </motion.span>
          </AnimatePresence>
          <span aria-hidden className="absolute bottom-0 left-0 h-1 w-full origin-left bg-primary transition-transform duration-300 motion-reduce:transition-none" style={{ transform: `scaleX(${Math.min(1, index / words.length)})` }} />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
export default WordCyclePreloader;
