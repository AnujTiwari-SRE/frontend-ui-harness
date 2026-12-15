// Watermelon UI pattern, re-implemented token-only (MIT, github.com/WatermelonCorp/watermelon-platform).
"use client";
import { useState } from "react";
import { cn } from "../../../lib/utils";
export type NavigationBlockItem = { label: string; detail?: string; meta?: string; href?: string };
export type NavigationBlockProps = {
  heading: string;
  description?: string;
  items: NavigationBlockItem[];
  actionLabel?: string;
  actionHref?: string;
  variant?: "bar" | "centered" | "split";
  className?: string;
};
/** Site navigation with current-page state and mobile menu. */
export function NavigationBlock({ heading, description, items, actionLabel = "Start free", actionHref = "#", variant, className }: NavigationBlockProps) {
  const [open, setOpen] = useState(false);
  return (<header className={cn("border-b border-border bg-background px-4 sm:px-6 lg:px-8", className)}>
    <div className="mx-auto flex min-h-16 max-w-6xl items-center justify-between gap-4">
      <a href="#" className="font-semibold text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">{heading}</a>
      <nav aria-label={heading} className="hidden items-center gap-1 md:flex">
        {items.map((it) => (<a key={it.label} href={it.href ?? "#"} aria-current={it.meta === "current" ? "page" : undefined}
          className={cn("inline-flex min-h-11 items-center rounded-md px-3 py-2 text-sm transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
          it.meta === "current" ? "font-medium text-foreground" : "text-muted-foreground")}>{it.label}</a>))}
      </nav>
      <div className="flex items-center gap-2">
        {actionLabel ? <a href={actionHref ?? "#"} className="hidden inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:inline-flex">{actionLabel}</a> : null}
        <button type="button" aria-expanded={open} aria-label="Toggle navigation" onClick={() => setOpen(!open)}
          className="min-h-11 min-w-11 rounded-md border border-border text-foreground transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring md:hidden">{open ? "×" : "≡"}</button>
      </div></div>
    {open ? <nav aria-label={`${heading} mobile`} className="mx-auto max-w-6xl pb-4 md:hidden">
      {items.map((it) => (<a key={it.label} href={it.href ?? "#"} className="flex min-h-11 items-center rounded-md px-3 py-2 text-foreground transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">{it.label}</a>))}
    </nav> : null}
  </header>);
}
export default NavigationBlock;
