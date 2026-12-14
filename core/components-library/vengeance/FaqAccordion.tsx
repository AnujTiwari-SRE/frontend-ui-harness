// Vengeance UI pattern, re-implemented token-only (MIT, github.com/Ashutoshx11/VengeanceUI).
"use client";
import { useState, type ReactNode } from "react";
import { Plus } from "lucide-react";
import { cn } from "../../../lib/utils";
export type FaqItem = { question: string; answer: ReactNode };
export type FaqAccordionProps = { items?: FaqItem[]; allowMultiple?: boolean; className?: string };
const defaults: FaqItem[] = [
  { question: "How does billing work?", answer: "You are charged per seat each month, and you can change or cancel your plan at any time from settings." },
  { question: "Can I migrate my existing data?", answer: "Yes — importers cover the common formats, and our team will help with anything unusual." },
  { question: "What support do you offer?", answer: "Email support on every plan, with priority response times on higher tiers." },
];
/** Animated expanding FAQ list with proper button/region semantics. */
export function FaqAccordion({ items = defaults, allowMultiple = false, className }: FaqAccordionProps) {
  const [open, setOpen] = useState<Set<number>>(new Set([0]));
  const toggle = (i: number) => setOpen((prev) => {
    const next = allowMultiple ? new Set(prev) : new Set<number>();
    if (!prev.has(i)) next.add(i);
    return next;
  });
  return (
    <div className={cn("divide-y divide-border rounded-[var(--radius-card)] border border-border bg-card shadow-xs", className)}>
      {items.map((item, i) => {
        const isOpen = open.has(i);
        return (
          <div key={item.question}>
            <h3>
              <button type="button" onClick={() => toggle(i)} aria-expanded={isOpen} aria-controls={`faq-panel-${i}`} id={`faq-button-${i}`}
                className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-base font-medium text-foreground outline-none transition-colors hover:text-primary focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring">
                {item.question}
                <span aria-hidden className={cn("flex h-7 w-7 shrink-0 items-center justify-center rounded-full border transition-[transform,background-color,color] duration-300 motion-reduce:transition-none",
                  isOpen ? "rotate-45 border-primary-border bg-primary text-primary-foreground" : "border-border bg-card text-muted-foreground")}>
                  <Plus className="h-4 w-4" />
                </span>
              </button>
            </h3>
            <div id={`faq-panel-${i}`} role="region" aria-labelledby={`faq-button-${i}`}
              className={cn("grid transition-[grid-template-rows,opacity] duration-400 ease-out motion-reduce:transition-none",
                isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0")}>
              <div className="overflow-hidden">
                <div className="px-5 pb-5 text-sm leading-relaxed text-muted-foreground">{item.answer}</div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
export default FaqAccordion;
