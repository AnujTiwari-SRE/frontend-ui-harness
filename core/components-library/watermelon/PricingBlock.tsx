// Watermelon UI pattern, re-implemented token-only (MIT, github.com/WatermelonCorp/watermelon-platform).
"use client";
import { useState } from "react";
import { cn } from "../../../lib/utils";
export type PricingBlockItem = { label: string; monthly: number; yearly: number; features: string[]; meta?: string };
export type PricingBlockProps = {
  heading: string;
  description?: string;
  items: PricingBlockItem[];
  currency?: string;
  variant?: "cards" | "toggle" | "comparison";
  className?: string;
};
/** Pricing tiers with monthly/yearly switch and feature lists. */
export function PricingBlock({ heading, description, items, currency = "₹", variant, className }: PricingBlockProps) {
  const [yearly, setYearly] = useState(false);
  return (<section data-variant={variant} className={cn("bg-background px-4 py-16 sm:px-6 lg:px-8", className)} aria-label={heading}>
    <div className="mx-auto max-w-5xl"><h2 className="text-3xl font-semibold tracking-tight text-foreground">{heading}</h2>{description ? <p className="mt-2 max-w-2xl text-pretty text-muted-foreground">{description}</p> : null}
    <div className="mt-6 inline-flex rounded-full border border-border bg-card p-1" role="group" aria-label="Billing period">
      {(["Monthly", "Yearly"] as const).map((label, i) => (<button key={label} type="button" aria-pressed={yearly === (i === 1)}
        onClick={() => setYearly(i === 1)} className={cn("min-h-11 rounded-full px-4 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        yearly === (i === 1) ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-accent")}>{label}</button>))}
    </div>
    <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {items.map((it) => (<article key={it.label} className={cn("rounded-xl border border-border bg-card p-5", it.meta === "featured" && "border-primary")}>
        <h3 className="font-semibold text-foreground">{it.label}</h3>
        <p className="mt-2 text-3xl font-semibold tabular-nums text-foreground">{currency}{(yearly ? it.yearly : it.monthly).toLocaleString()}
          <span className="text-sm font-normal text-muted-foreground">/{yearly ? "year" : "month"}</span></p>
        <ul className="mt-4 space-y-2 text-sm text-muted-foreground">{it.features.map((f) => <li key={f}>{f}</li>)}</ul>
      </article>))}
    </div>
    </div></section>);
}
export default PricingBlock;
