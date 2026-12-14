import { useRef, type ReactNode } from "react";
import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from "motion/react";
import { cn } from "../../../lib/utils";

export type StackCard = { title: string; body?: string; content?: ReactNode };
export type StickyCardStackProps = { cards: StackCard[]; variant?: "scale" | "rotate"; className?: string };

function Card({ card, index, total, progress, variant, reduce }: { card: StackCard; index: number; total: number; progress: MotionValue<number>; variant: "scale" | "rotate"; reduce: boolean }) {
  const targetScale = 1 - (total - 1 - index) * 0.045;
  const scale = useTransform(progress, [index / total, 1], [1, targetScale]);
  const rotate = useTransform(progress, [index / total, 1], [0, variant === "rotate" ? (index % 2 ? 2.5 : -2.5) : 0]);
  return (
    <div className="sticky top-16 flex min-h-[70dvh] items-start justify-center">
      <motion.article style={reduce ? undefined : { scale, rotate, top: index * 14 }} className="relative w-full max-w-2xl rounded-[var(--radius-card)] border border-border bg-card p-5 sm:p-8" >
        <div style={{ boxShadow: "var(--shadow-lg)" }} className="absolute inset-0 -z-10 rounded-[inherit]" aria-hidden />
        <p className="text-xs font-medium uppercase tracking-widest text-muted-foreground">{String(index + 1).padStart(2, "0")} / {String(total).padStart(2, "0")}</p>
        <h3 className="mt-2 text-2xl font-semibold tracking-tight text-foreground">{card.title}</h3>
        {card.body && <p className="mt-2 text-sm leading-6 text-muted-foreground">{card.body}</p>}
        {card.content && <div className="mt-5">{card.content}</div>}
      </motion.article>
    </div>
  );
}

export function StickyCardStack({ cards, variant = "scale", className }: StickyCardStackProps) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion() ?? false;
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  return (
    <div ref={ref} className={cn("relative", className)}>
      {cards.map((card, i) => <Card key={card.title} card={card} index={i} total={cards.length} progress={scrollYProgress} variant={variant} reduce={reduce} />)}
    </div>
  );
}
export default StickyCardStack;
