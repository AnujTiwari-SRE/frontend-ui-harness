// Motion core pattern, re-implemented token-only (MIT, github.com/motiondivision/motion; Motion+ omitted).
"use client";
import { useId, useState } from "react";
import { cn } from "../../../lib/utils";
export type SharedLayoutTabsTab = { label: string; body: string };
export type SharedLayoutTabsProps = { heading: string; tabs: SharedLayoutTabsTab[]; className?: string };
/** Tab indicator slides between options. */
export function SharedLayoutTabs({ heading, tabs, className }: SharedLayoutTabsProps) {
  const [active, setActive] = useState(0); const base = useId();
  return (<section className={cn("bg-background px-4 py-16 sm:px-6 lg:px-8", className)} aria-label={heading}>
    <div className="mx-auto max-w-4xl"><h2 className="text-3xl font-semibold tracking-tight text-foreground">{heading}</h2>
    <div role="tablist" aria-label={heading} className="mt-8 inline-flex flex-wrap gap-1 rounded-full border border-border bg-card p-1">
    {tabs.map((t, i) => (<button key={t.label} role="tab" id={`${base}-t${i}`} aria-selected={active === i} aria-controls={`${base}-p${i}`}
      onClick={() => setActive(i)} className={cn("min-h-11 rounded-full px-4 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
      active === i ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-accent hover:text-foreground")}>{t.label}</button>))}</div>
    {tabs[active] ? <div role="tabpanel" id={`${base}-p${active}`} aria-labelledby={`${base}-t${active}`}
      className="mt-6 rounded-xl border border-border bg-card p-5 text-pretty text-muted-foreground">{tabs[active].body}</div> : null}
    </div></section>);
}
export default SharedLayoutTabs;
