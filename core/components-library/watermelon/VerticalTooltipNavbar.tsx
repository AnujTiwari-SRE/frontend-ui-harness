// Watermelon UI pattern, re-implemented token-only (MIT, github.com/WatermelonCorp/watermelon-platform).
"use client";
import { useState } from "react";
import { cn } from "../../../lib/utils";
export type VerticalTooltipNavbarItem = { label: string; detail?: string; meta?: string; href?: string };
export type VerticalTooltipNavbarProps = {
  heading: string;
  description?: string;
  items: VerticalTooltipNavbarItem[];
  className?: string;
};
/** Vertical navigation rail with labelled destinations. */
export function VerticalTooltipNavbar({ heading, description, items, className }: VerticalTooltipNavbarProps) {
  const [active, setActive] = useState(items[0]?.label ?? "");
  return (<section className={cn("bg-background px-4 py-16 sm:px-6 lg:px-8", className)} aria-label={heading}>
    <div className="mx-auto max-w-5xl"><h2 className="text-3xl font-semibold tracking-tight text-foreground">{heading}</h2>{description ? <p className="mt-2 max-w-2xl text-pretty text-muted-foreground">{description}</p> : null}
    <div className="mt-8 grid gap-4 md:grid-cols-[16rem_1fr]">
      <nav aria-label={heading} className="rounded-xl border border-border bg-card p-2">
        {items.map((it) => (<button key={it.label} type="button" aria-current={active === it.label ? "page" : undefined}
          onClick={() => setActive(it.label)}
          className={cn("flex min-h-11 w-full items-center justify-between gap-3 rounded-lg px-3 py-2 text-left text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
          active === it.label ? "bg-primary-subtle font-medium text-foreground" : "text-muted-foreground hover:bg-accent hover:text-foreground")}>
          {it.label}{it.meta ? <span className="rounded-full bg-muted px-2 py-0.5 text-xs tabular-nums">{it.meta}</span> : null}</button>))}
      </nav>
      <div className="rounded-xl border border-border bg-card p-5"><h3 className="font-semibold text-foreground">{active}</h3>
        <p className="mt-1 text-pretty text-muted-foreground">{items.find((i) => i.label === active)?.detail ?? ""}</p></div>
    </div>
    </div></section>);
}
export default VerticalTooltipNavbar;
