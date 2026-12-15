// Watermelon UI pattern, re-implemented token-only (MIT, github.com/WatermelonCorp/watermelon-platform).
"use client";
import { useState } from "react";
import { cn } from "../../../lib/utils";
export type TooltipNavbarItem = { label: string; detail?: string; meta?: string; href?: string };
export type TooltipNavbarProps = {
  heading: string;
  description?: string;
  items: TooltipNavbarItem[];
  className?: string;
};
/** Icon navbar with tooltip labels on each destination. */
export function TooltipNavbar({ heading, description, items, className }: TooltipNavbarProps) {
  const [active, setActive] = useState(items[0]?.label ?? "");
  return (<div className={cn("rounded-xl border border-border bg-card p-5", className)} aria-label={heading}>
    <h2 className="text-lg font-semibold text-foreground">{heading}</h2>
    {description ? <p className="mt-1 text-sm text-muted-foreground">{description}</p> : null}
    <nav aria-label={heading} className="mt-8 flex justify-center">
      <ul className="flex max-w-full gap-1 overflow-x-auto rounded-2xl border border-border bg-card p-2 shadow-sm">
        {items.map((it) => (<li key={it.label}><button type="button" aria-pressed={active === it.label} aria-label={it.label}
          title={it.label} onClick={() => setActive(it.label)}
          className={cn("flex min-h-12 min-w-12 items-center justify-center rounded-xl px-3 text-sm font-medium transition-[background-color,transform] duration-200 motion-reduce:transition-none hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
          active === it.label ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-accent hover:text-foreground")}>{it.meta ?? it.label.slice(0, 1)}</button></li>))}
      </ul></nav>
    <p aria-live="polite" className="mt-3 text-center text-sm text-muted-foreground">{active}</p>
  </div>);
}
export default TooltipNavbar;
