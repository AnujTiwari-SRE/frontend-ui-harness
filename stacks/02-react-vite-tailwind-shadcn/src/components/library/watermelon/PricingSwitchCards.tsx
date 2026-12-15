// Watermelon UI pattern, re-implemented token-only (MIT, github.com/WatermelonCorp/watermelon-platform).
"use client";
import { useEffect, useId, useRef, useState } from "react";
import { cn } from "../../../lib/utils";
export type PricingSwitchCardsPlan = { name: string; monthly: number; yearly: number; features: string[] };
export type PricingSwitchCardsProps = { heading: string; plans: PricingSwitchCardsPlan[]; currency?: string; className?: string };
/** Monthly/yearly switch with honest per-period prices. Prices are caller-supplied facts; nothing is invented here. */
export function PricingSwitchCards({ heading, plans, currency = "₹", className }: PricingSwitchCardsProps) {
  const [yearly, setYearly] = useState(false);
  return (<section className={cn("bg-background px-4 py-16 sm:px-6 lg:px-8", className)} aria-label={heading}>
    <div className="mx-auto max-w-5xl"><h2 className="text-3xl font-semibold tracking-tight text-foreground">{heading}</h2>
    <div className="mt-6 inline-flex rounded-full border border-border bg-card p-1" role="group" aria-label="Billing period">
      {(["Monthly", "Yearly"] as const).map((l, i) => (<button key={l} type="button" aria-pressed={yearly === (i === 1)}
        onClick={() => setYearly(i === 1)} className={cn("min-h-11 rounded-full px-4 py-2 text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        yearly === (i === 1) ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-accent")}>{l}</button>))}</div>
    <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
    {plans.map((p) => (<article key={p.name} className="rounded-xl border border-border bg-card p-5">
      <h3 className="font-semibold text-foreground">{p.name}</h3>
      <p className="mt-2 text-3xl font-semibold tabular-nums text-foreground">{currency}{(yearly ? p.yearly : p.monthly).toLocaleString()}
        <span className="text-sm font-normal text-muted-foreground">/{yearly ? "year" : "month"}</span></p>
      <ul className="mt-4 space-y-2 text-sm text-muted-foreground">{p.features.map((f) => <li key={f}>{f}</li>)}</ul>
    </article>))}</div></div></section>);
}
export default PricingSwitchCards;
