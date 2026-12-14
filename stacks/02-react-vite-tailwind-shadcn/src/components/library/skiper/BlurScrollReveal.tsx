import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from "motion/react";
import { cn } from "../../../lib/utils";

export type BlurScrollRevealProps = { lines: string[]; className?: string };

function Line({ text, index, total, progress, reduce }: { text: string; index: number; total: number; progress: MotionValue<number>; reduce: boolean }) {
  const start = (index / total) * 0.8;
  const opacity = useTransform(progress, [start, start + 0.25], [reduce ? 1 : 0.15, 1]);
  const scale = useTransform(progress, [start, start + 0.25], [reduce ? 1 : 0.94, 1]);
  const filter = useTransform(progress, [start, start + 0.25], [reduce ? "blur(0px)" : "blur(8px)", "blur(0px)"]);
  return <motion.p style={{ opacity, scale, filter }} className="origin-left text-4xl font-semibold tracking-tight text-foreground sm:text-6xl">{text}</motion.p>;
}

export function BlurScrollReveal({ lines, className }: BlurScrollRevealProps) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion() ?? false;
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 80%", "end 55%"] });
  return (
    <div ref={ref} className={cn("space-y-3 py-16", className)}>
      {lines.map((line, i) => <Line key={line} text={line} index={i} total={lines.length} progress={scrollYProgress} reduce={reduce} />)}
    </div>
  );
}
export default BlurScrollReveal;
