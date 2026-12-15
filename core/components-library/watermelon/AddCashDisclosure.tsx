// Watermelon UI pattern, re-implemented token-only (MIT, github.com/WatermelonCorp/watermelon-platform).
"use client";
import { useId, useState } from "react";
import { cn } from "../../../lib/utils";
export type AddCashDisclosureProps = {
  heading: string;
  description?: string;
  fromLabel: string;
  toLabel: string;
  rate?: number;
  currency?: string;
  onSubmit?: (amount: number, converted: number) => void;
  className?: string;
};
/** Expandable add-money panel with amount entry and honest fee-free total. */
export function AddCashDisclosure({ heading, description, fromLabel, toLabel, rate = 1, currency = "₹", onSubmit, className }: AddCashDisclosureProps) {
  const [amount, setAmount] = useState("100"); const [sent, setSent] = useState(false); const base = useId();
  const numeric = Number(amount) || 0; const converted = numeric * rate;
  return (<div className={cn("rounded-xl border border-border bg-card p-5", className)} aria-label={heading}>
    <h2 className="text-lg font-semibold text-foreground">{heading}</h2>
    {description ? <p className="mt-1 text-sm text-muted-foreground">{description}</p> : null}
    <form className="mt-4 space-y-4" onSubmit={(e) => { e.preventDefault(); setSent(true); onSubmit?.(numeric, converted); }}>
      <div><label htmlFor={`${base}-amount`} className="text-sm font-medium text-foreground">{fromLabel}</label>
        <input id={`${base}-amount`} inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value)} className="mt-1 min-h-11 w-full rounded-lg border border-input bg-background px-3 py-2 text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" /></div>
      <div className="rounded-lg bg-muted px-3 py-3 text-sm text-muted-foreground">
        {toLabel}: <span className="font-semibold tabular-nums text-foreground">{currency}{converted.toLocaleString(undefined, { maximumFractionDigits: 2 })}</span>
        <span className="block text-xs">Rate supplied by caller: {rate}</span></div>
      <button type="submit" className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">Add cash</button>
      {sent ? <p role="status" className="text-sm text-muted-foreground">Submitted for review. Nothing was charged here.</p> : null}
    </form>
  </div>);
}
export default AddCashDisclosure;
