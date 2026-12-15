// Motion core pattern, re-implemented token-only (MIT, github.com/motiondivision/motion; Motion+ omitted).
"use client";
import { useId, useState } from "react";
import { cn } from "../../../lib/utils";
export type LayoutAccordionItem = { question: string; answer: string };
export type LayoutAccordionProps = { heading: string; items: LayoutAccordionItem[]; className?: string };
/** Height-animated accordion, reduced-motion safe. */
export function LayoutAccordion({ heading, items, className }: LayoutAccordionProps) {
  const [open, setOpen] = useState(0); const base = useId();
  return (<section className={cn("bg-surface px-4 py-16 sm:px-6 lg:px-8", className)} aria-label={heading}>
    <div className="mx-auto max-w-3xl"><h2 className="text-3xl font-semibold tracking-tight text-foreground">{heading}</h2>
    <div className="mt-8 divide-y divide-border rounded-xl border border-border bg-card">
    {items.map((it, i) => (<div key={it.question}>
      <h3><button type="button" id={`${base}-q${i}`} aria-expanded={open === i} aria-controls={`${base}-a${i}`}
        onClick={() => setOpen(open === i ? -1 : i)}
        className="flex min-h-14 w-full items-center justify-between gap-4 px-5 py-4 text-left font-medium text-foreground transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
        {it.question}<span aria-hidden className={cn("transition-transform duration-300 motion-reduce:transition-none", open === i && "rotate-45")}>+</span></button></h3>
      {open === i ? <div id={`${base}-a${i}`} role="region" aria-labelledby={`${base}-q${i}`} className="px-5 pb-5 text-pretty text-muted-foreground">{it.answer}</div> : null}
    </div>))}</div></div></section>);
}
export default LayoutAccordion;
