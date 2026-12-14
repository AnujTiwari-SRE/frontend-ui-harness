// Vengeance UI pattern, re-implemented token-only (MIT, github.com/Ashutoshx11/VengeanceUI).
"use client";
import { useState, type ReactNode } from "react";
import { Plus } from "lucide-react";
import { cn } from "../../../lib/utils";
export type BentoPanel = { title: string; summary: string; detail: ReactNode };
export type ExpandableBentoGridProps = { panels?: BentoPanel[]; className?: string };
const defaults: BentoPanel[] = [
  { title: "Overview", summary: "The whole picture at a glance.", detail: "Expand any panel to read the full story without leaving the grid." },
  { title: "Performance", summary: "Fast where it matters.", detail: "Budgets are enforced per route, so regressions surface in review, not in production." },
  { title: "Security", summary: "Safe by default.", detail: "Scoped secrets, audit trails and least-privilege access on every surface." },
  { title: "Support", summary: "Humans when you need them.", detail: "Real engineers answer, with the full context of your workspace attached." },
];
/** Bento grid where the selected panel expands to span the row. */
export function ExpandableBentoGrid({ panels = defaults, className }: ExpandableBentoGridProps) {
  const [open, setOpen] = useState(0);
  return (
    <div className={cn("grid gap-4 sm:grid-cols-2", className)}>
      {panels.map((panel, i) => {
        const isOpen = open === i;
        return (
          <section key={panel.title}
            className={cn("rounded-[var(--radius-card)] border bg-card p-5 shadow-xs transition-[border-color,background-color] duration-300",
              isOpen ? "border-primary-border bg-primary-subtle/40 sm:col-span-2" : "border-border hover:border-border-strong")}>
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3 className="text-base font-semibold text-card-foreground">{panel.title}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{panel.summary}</p>
              </div>
              <button type="button" onClick={() => setOpen(isOpen ? -1 : i)} aria-expanded={isOpen}
                aria-label={`${isOpen ? "Collapse" : "Expand"} ${panel.title}`}
                className="shrink-0 rounded-full border border-border bg-card p-1.5 text-foreground shadow-xs outline-none transition-transform duration-300 hover:border-border-strong focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none"
                style={{ transform: isOpen ? "rotate(45deg)" : "rotate(0deg)" }}>
                <Plus aria-hidden className="h-4 w-4" />
              </button>
            </div>
            <div className={cn("grid transition-[grid-template-rows,opacity] duration-400 ease-out motion-reduce:transition-none",
              isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0")}>
              <div className="overflow-hidden">
                <div className="pt-3 text-sm leading-relaxed text-foreground">{panel.detail}</div>
              </div>
            </div>
          </section>
        );
      })}
    </div>
  );
}
export default ExpandableBentoGrid;
