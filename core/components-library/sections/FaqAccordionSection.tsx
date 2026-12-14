import { useId, useState, type ReactNode } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Plus } from "lucide-react";
import { cn } from "../../../lib/utils";
import { assumedBadge } from "./HeroSplitProof";

export type FaqItem = { question: string; answer: ReactNode };

export type FaqAccordionSectionProps = {
  heading: string;
  subcopy?: string;
  items: FaqItem[];
  /** Allow several answers open at once. Default: one at a time. */
  allowMultiple?: boolean;
  defaultOpenIndex?: number;
  headingId?: string;
  assumed?: boolean;
  className?: string;
};

/**
 * FAQ accordion: real buttons, aria-expanded/controls, animated height
 * via motion/react with a reduced-motion instant fallback. Answers stay
 * in the DOM order; keyboard use is plain Tab + Enter/Space.
 */
export function FaqAccordionSection({ heading, subcopy, items, allowMultiple = false, defaultOpenIndex, headingId, assumed = false, className }: FaqAccordionSectionProps) {
  const autoId = useId();
  const id = headingId ?? autoId;
  const reduce = useReducedMotion();
  const [open, setOpen] = useState<Set<number>>(() => new Set(defaultOpenIndex === undefined ? [] : [defaultOpenIndex]));
  const toggle = (i: number) => setOpen((prev) => {
    const next = allowMultiple ? new Set(prev) : new Set<number>();
    if (!prev.has(i)) next.add(i);
    return next;
  });
  return (
    <section aria-labelledby={id} data-assumed={assumed ? "faq-content" : undefined} className={cn("bg-background text-foreground", className)}>
      <div className="mx-auto w-full max-w-[var(--container-reading)] px-[var(--container-gutter)] py-[var(--space-section-lg)]">
        <h2 id={id} className="font-[family-name:var(--font-display)] text-[length:var(--text-h1)] font-bold tracking-tight">{heading}</h2>
        {subcopy ? <p className="pt-3 text-base leading-7 text-muted-foreground">{subcopy}</p> : null}
        {assumed ? <div className="pt-4">{assumedBadge}</div> : null}
        <div className="mt-8 divide-y divide-border border-y border-border">
          {items.map((item, i) => {
            const isOpen = open.has(i);
            const panelId = `${id}-panel-${i}`;
            const buttonId = `${id}-button-${i}`;
            return (
              <div key={item.question}>
                <h3>
                  <button id={buttonId} type="button" aria-expanded={isOpen} aria-controls={panelId} onClick={() => toggle(i)} className="flex w-full items-center justify-between gap-4 py-5 text-left text-base font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                    {item.question}
                    <Plus size={18} aria-hidden="true" className={cn("shrink-0 text-muted-foreground transition-transform duration-[var(--duration-normal)] motion-reduce:transition-none", isOpen && "rotate-45")} />
                  </button>
                </h3>
                <AnimatePresence initial={false}>
                  {isOpen ? (
                    <motion.div id={panelId} role="region" aria-labelledby={buttonId} initial={reduce ? false : { height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={reduce ? { opacity: 0 } : { height: 0, opacity: 0 }} transition={{ duration: reduce ? 0 : 0.25, ease: [0.2, 0, 0, 1] }} className="overflow-hidden">
                      <div className="pb-6 pr-10 text-base leading-7 text-muted-foreground">{item.answer}</div>
                    </motion.div>
                  ) : null}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
export default FaqAccordionSection;
