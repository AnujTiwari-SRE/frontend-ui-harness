import { motion, useReducedMotion, useScroll, useSpring } from "motion/react";
import { cn } from "../../../lib/utils";

export type ScrollProgressBarProps = { showPercent?: boolean; className?: string };

export function ScrollProgressBar({ showPercent = false, className }: ScrollProgressBarProps) {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 120, damping: 28, mass: 0.4 });
  const reduce = useReducedMotion();
  return (
    <div className={cn("pointer-events-none fixed inset-x-0 top-0 z-50", className)}>
      <motion.div role="progressbar" aria-label="Reading progress" aria-valuemin={0} aria-valuemax={100}
        style={{ scaleX: reduce ? scrollYProgress : scaleX }} className="h-1 origin-left bg-primary" />
      {showPercent && (
        <motion.span aria-hidden className="absolute right-4 top-3 rounded-full border border-border bg-card/90 px-2.5 py-1 text-xs tabular-nums text-muted-foreground backdrop-blur-[var(--surface-blur)]">
          Scroll
        </motion.span>
      )}
    </div>
  );
}
export default ScrollProgressBar;
