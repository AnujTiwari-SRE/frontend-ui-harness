import { useRef, type ReactNode } from "react";
import { motion, useMotionValue, useReducedMotion, useScroll, useSpring } from "motion/react";
import { cn } from "../../../lib/utils";

export type ScrollStrokePathProps = { children?: ReactNode; className?: string };

/** A curved line whose stroke draws itself as the wrapped section scrolls. */
export function ScrollStrokePath({ children, className }: ScrollStrokePathProps) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 80%", "end 40%"] });
  const sprung = useSpring(scrollYProgress, { stiffness: 90, damping: 24 });
  const full = useMotionValue(1);
  const pathLength = reduce ? full : sprung;
  return (
    <div ref={ref} className={cn("relative", className)}>
      <svg data-illustration aria-hidden viewBox="0 0 100 600" preserveAspectRatio="none" className="pointer-events-none absolute left-1/2 top-0 h-full w-24 -translate-x-1/2">
        <path d="M50 0 C 95 120, 5 240, 50 360 C 95 470, 20 540, 50 600" fill="none" stroke="var(--border)" strokeWidth="2" />
        <motion.path d="M50 0 C 95 120, 5 240, 50 360 C 95 470, 20 540, 50 600" fill="none" stroke="var(--primary)" strokeWidth="2.5" strokeLinecap="round"
          style={{ pathLength }} />
      </svg>
      <div className="relative">{children}</div>
    </div>
  );
}
export default ScrollStrokePath;
