// Watermelon UI pattern, re-implemented token-only (MIT, github.com/WatermelonCorp/watermelon-platform).
"use client";
import { useState } from "react";
import { cn } from "../../../lib/utils";
export type DashboardShellItem = { label: string; detail?: string; meta?: string; href?: string };
export type DashboardShellProps = {
  heading: string;
  description?: string;
  items: DashboardShellItem[];
  stats: DashboardShellItem[];
  variant?: "analytics" | "finance" | "jobs" | "portfolio" | "web3";
  className?: string;
};
/** Dashboard shell with sidebar sections and KPI tiles; brand-specific dashboards collapse into section/stat props. */
export function DashboardShell({ heading, description, items, stats, variant, className }: DashboardShellProps) {
  const [active, setActive] = useState(items[0]?.label ?? "");
  return (<section data-variant={variant} className={cn("bg-background px-4 py-16 sm:px-6 lg:px-8", className)} aria-label={heading}>
    <div className="mx-auto max-w-5xl"><h2 className="text-3xl font-semibold tracking-tight text-foreground">{heading}</h2>{description ? <p className="mt-2 max-w-2xl text-pretty text-muted-foreground">{description}</p> : null}
    <div className="mt-8 grid overflow-hidden rounded-xl border border-border bg-card md:grid-cols-[14rem_1fr]">
      <nav aria-label={heading} className="border-b border-border p-2 md:border-b-0 md:border-r">
        {items.map((it) => (<button key={it.label} type="button" aria-current={active === it.label ? "page" : undefined}
          onClick={() => setActive(it.label)}
          className={cn("flex min-h-11 w-full items-center justify-between gap-3 rounded-lg px-3 py-2 text-left text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
          active === it.label ? "bg-primary-subtle font-medium text-foreground" : "text-muted-foreground hover:bg-accent")}>
          {it.label}{it.meta ? <span className="text-xs tabular-nums">{it.meta}</span> : null}</button>))}
      </nav>
      <div className="p-5">
        <h3 className="font-semibold text-foreground">{active}</h3>
        <p className="mt-1 text-sm text-muted-foreground">{items.find((i) => i.label === active)?.detail ?? ""}</p>
        <dl className="mt-5 grid gap-4 sm:grid-cols-3">
          {stats.map((s) => (<div key={s.label} className="rounded-lg border border-border bg-background p-4">
            <dd className="text-2xl font-semibold tabular-nums text-foreground">{s.meta}</dd>
            <dt className="mt-1 text-sm text-muted-foreground">{s.label}</dt></div>))}
        </dl>
      </div></div>
    </div></section>);
}
export default DashboardShell;
