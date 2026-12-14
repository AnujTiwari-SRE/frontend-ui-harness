import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from "motion/react";
import { cn } from "../../../lib/utils";

export type WordRevealTextProps = { text: string; highlight?: string; variant?: "box" | "horizontal"; className?: string };

function Word({ word, index, total, progress, highlighted, variant, reduce }: { word: string; index: number; total: number; progress: MotionValue<number>; highlighted: boolean; variant: "box" | "horizontal"; reduce: boolean }) {
  const start = (index / total) * 0.85;
  const opacity = useTransform(progress, [start, start + 0.18], [reduce ? 1 : 0.14, 1]);
  const x = useTransform(progress, [start, start + 0.18], [reduce || variant === "box" ? 0 : 36, 0]);
  const skewX = useTransform(progress, [start, start + 0.18], [reduce || variant === "box" ? 0 : -10, 0]);
  return (
    <motion.span style={{ opacity, x, skewX }} className={cn("inline-block", highlighted && "rounded-[var(--radius-control)] bg-primary px-2 text-primary-foreground")}>
      {word}{"\u00A0"}
    </motion.span>
  );
}

export function WordRevealText({ text, highlight, variant = "box", className }: WordRevealTextProps) {
  const ref = useRef<HTMLParagraphElement>(null);
  const reduce = useReducedMotion() ?? false;
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 85%", "start 40%"] });
  const words = text.split(/\s+/).filter(Boolean);
  return (
    <p ref={ref} className={cn("text-3xl font-semibold leading-snug tracking-tight text-foreground sm:text-5xl", className)}>
      {words.map((word, i) => (
        <Word key={i} word={word} index={i} total={words.length} progress={scrollYProgress} variant={variant} reduce={reduce}
          highlighted={Boolean(highlight && word.replace(/[^\p{L}\p{N}]/gu, "").toLowerCase() === highlight.toLowerCase())} />
      ))}
    </p>
  );
}
export default WordRevealText;
