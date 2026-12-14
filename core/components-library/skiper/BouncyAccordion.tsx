import { useState, type ReactNode } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ChevronDown, type LucideIcon } from "lucide-react";
import { cn } from "../../../lib/utils";

export type AccordionItem = { title: string; body: ReactNode; icon?: LucideIcon };
export type BouncyAccordionProps = { items: AccordionItem[]; allowMultiple?: boolean; className?: string };

export function BouncyAccordion({ items, allowMultiple = false, className }: BouncyAccordionProps) {
  const [open, setOpen] = useState<number[]>([0]);
  const reduce = useReducedMotion();
  const toggle = (i: number) => setOpen((current) =>
    current.includes(i) ? current.filter((n) => n !== i) : allowMultiple ? [...current, i] : [i]);
  return (
    <div className={cn("space-y-3", className)}>
      {items.map((item, i) => {
        const isOpen = open.includes(i);
        const Icon = item.icon;
        return (
          <motion.div key={item.title} layout transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 320, damping: 26 }}
            className="overflow-hidden rounded-[var(--radius-card)] border border-border bg-card" style={{ boxShadow: "var(--shadow-sm)" }}>
            <button type="button" aria-expanded={isOpen} onClick={() => toggle(i)}
              className="flex w-full items-center gap-3 px-5 py-4 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
              {Icon && (
                <span aria-hidden className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[var(--radius-control)] border border-border bg-surface text-primary backdrop-blur-[var(--surface-blur)]">
                  <Icon className="h-5 w-5" />
                </span>
              )}
              <span className="min-w-0 flex-1 truncate font-medium text-foreground">{item.title}</span>
              <ChevronDown aria-hidden className={cn("h-4 w-4 shrink-0 text-muted-foreground transition-transform duration-300 motion-reduce:transition-none", isOpen && "rotate-180")} />
            </button>
            <AnimatePresence initial={false}>
              {isOpen && (
                <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }}
                  transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 300, damping: 30 }} className="overflow-hidden">
                  <div className="px-5 pb-5 text-sm leading-6 text-muted-foreground">{item.body}</div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        );
      })}
    </div>
  );
}
export default BouncyAccordion;
