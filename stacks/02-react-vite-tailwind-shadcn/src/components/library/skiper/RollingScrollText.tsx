import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from "motion/react";
import { cn } from "../../../lib/utils";

export type RollingScrollTextProps = { text: string; variant?: "roll" | "marquee-lines"; className?: string };

function Letter({ char, index, total, progress, reduce }: { char: string; index: number; total: number; progress: MotionValue<number>; reduce: boolean }) {
  const start = index / total;
  const y = useTransform(progress, [start, Math.min(1, start + 0.35)], [reduce ? 0 : 60, 0]);
  const opacity = useTransform(progress, [start, Math.min(1, start + 0.3)], [reduce ? 1 : 0.12, 1]);
  const rotateX = useTransform(progress, [start, Math.min(1, start + 0.35)], [reduce ? 0 : 70, 0]);
  return <motion.span aria-hidden style={{ y, opacity, rotateX }} className="inline-block origin-bottom">{char === " " ? "\u00A0" : char}</motion.span>;
}

export function RollingScrollText({ text, variant = "roll", className }: RollingScrollTextProps) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion() ?? false;
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 85%", "start 35%"] });
  const letters = Array.from(text);
  if (variant === "marquee-lines") {
    return (
      <div className={cn("overflow-hidden", className)} aria-label={text}>
        <style>{`@keyframes roll-lines { from { transform: translateX(0); } to { transform: translateX(-50%); } } @media (prefers-reduced-motion: reduce) { .roll-lines-track { animation: none !important; } }`}</style>
        {[0, 1, 2].map((row) => (
          <div key={row} aria-hidden className="roll-lines-track flex w-max whitespace-nowrap text-5xl font-semibold uppercase tracking-tight text-foreground"
            style={{ animation: `roll-lines ${18 + row * 6}s linear infinite ${row % 2 ? "reverse" : "normal"}`, opacity: 1 - row * 0.28 }}>
            <span className="pr-8">{`${text} · ${text} · `}</span><span className="pr-8">{`${text} · ${text} · `}</span>
          </div>
        ))}
      </div>
    );
  }
  return (
    <div ref={ref} className={cn("[perspective:600px]", className)}>
      <p className="sr-only">{text}</p>
      <p aria-hidden className="text-5xl font-semibold uppercase leading-none tracking-tight text-foreground sm:text-7xl">
        {letters.map((char, i) => <Letter key={i} char={char} index={i} total={letters.length} progress={scrollYProgress} reduce={reduce} />)}
      </p>
    </div>
  );
}
export default RollingScrollText;
