import { motion, useReducedMotion } from "motion/react";
import { ArrowUpRight } from "lucide-react";
import { cn } from "../../../lib/utils";

export type RevealCard = { title: string; body: string; href?: string };
export type ScrollRevealCardGridProps = { cards: RevealCard[]; className?: string };

export function ScrollRevealCardGrid({ cards, className }: ScrollRevealCardGridProps) {
  const reduce = useReducedMotion();
  return (
    <div className={cn("grid gap-4 sm:grid-cols-2 lg:grid-cols-3", className)}>
      {cards.map((card, i) => (
        <motion.article key={card.title}
          initial={{ opacity: 0, y: reduce ? 0 : 36, scale: reduce ? 1 : 0.97 }}
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: reduce ? 0 : 0.5, delay: reduce ? 0 : (i % 3) * 0.1, ease: [0.22, 1, 0.36, 1] }}
          className="group rounded-[var(--radius-card)] border border-border bg-card p-5 transition-[border-color] duration-300 hover:border-primary/50"
          style={{ boxShadow: "var(--shadow-sm)" }}>
          <span aria-hidden className="text-sm font-semibold tabular-nums text-primary">{String(i + 1).padStart(2, "0")}</span>
          <h3 className="mt-3 text-xl font-semibold tracking-tight text-foreground">{card.title}</h3>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">{card.body}</p>
          {card.href && (
            <a href={card.href} className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
              Learn more<ArrowUpRight aria-hidden className="h-4 w-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 motion-reduce:transition-none" />
            </a>
          )}
        </motion.article>
      ))}
    </div>
  );
}
export default ScrollRevealCardGrid;
