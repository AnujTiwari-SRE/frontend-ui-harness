"use client"
import type { ReactNode } from "react"
import { cn } from "../../lib/utils"

// BentoGrid + BentoCard: asymmetric marketing/feature grid (v0 pattern).
// Pair every card with an interactive mini-UI preview in the children slot —
// a CodePreviewCard, live toggle, or sparkline — never a wall of text.
export function BentoGrid({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("grid grid-cols-1 gap-4 md:grid-cols-6", className)}>{children}</div>
}
const SPANS = { 2: "md:col-span-2", 3: "md:col-span-3", 4: "md:col-span-4", 6: "md:col-span-6" } as const
export function BentoCard({ span = 3, eyebrow, title, description, metric, metricLabel, children, className }: { span?: 2 | 3 | 4 | 6; eyebrow: string; title: string; description: string; metric?: string; metricLabel?: string; children?: ReactNode; className?: string }) {
  return <article className={cn("rounded-xl border border-border bg-card p-5 transition-[border-color] duration-150 hover:border-border-strong", SPANS[span], className)}>
    <p className="text-[11px] font-medium uppercase tracking-[0.06em] text-muted-foreground">{eyebrow}</p>
    <h3 className="mt-2 text-sm font-semibold tracking-[-0.01em] leading-snug text-foreground">{title}</h3>
    <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{description}</p>
    {metric ? <p className="mt-4"><span className="text-2xl font-semibold tabular-nums text-foreground">{metric}</span>{metricLabel ? <span className="ml-2 text-sm text-muted-foreground">{metricLabel}</span> : null}</p> : null}
    {children ? <div className="mt-4">{children}</div> : null}
  </article>
}
