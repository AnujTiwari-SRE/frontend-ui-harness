// Watermelon UI pattern, re-implemented token-only (MIT, github.com/WatermelonCorp/watermelon-platform).
"use client";
import { useState } from "react";
import { cn } from "../../../lib/utils";
export type SubscriptionCalendarProps = {
  heading: string;
  description?: string;
  monthLabel: string;
  days?: number;
  marked?: number[];
  onSelect?: (day: number) => void;
  className?: string;
};
/** Subscription renewal calendar with marked billing days. */
export function SubscriptionCalendar({ heading, description, monthLabel, days = 30, marked = [], onSelect, className }: SubscriptionCalendarProps) {
  const [selected, setSelected] = useState<number | null>(null);
  return (<div className={cn("rounded-xl border border-border bg-card p-5", className)} aria-label={heading}>
    <h2 className="text-lg font-semibold text-foreground">{heading}</h2>
    {description ? <p className="mt-1 text-sm text-muted-foreground">{description}</p> : null}
    <p className="mt-4 font-medium text-foreground">{monthLabel}</p>
    <div className="mt-3 grid grid-cols-7 gap-1" role="group" aria-label={monthLabel}>
      {["Mo","Tu","We","Th","Fr","Sa","Su"].map((d) => <span key={d} className="py-1 text-center text-xs font-medium text-muted-foreground">{d}</span>)}
      {Array.from({ length: days }, (_, i) => i + 1).map((day) => (<button key={day} type="button"
        aria-pressed={selected === day} aria-label={`${monthLabel} ${day}${marked.includes(day) ? ", has events" : ""}`}
        onClick={() => { setSelected(day); onSelect?.(day); }}
        className={cn("relative min-h-11 rounded-lg text-sm tabular-nums transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        selected === day ? "bg-primary text-primary-foreground" : "text-foreground hover:bg-accent")}>{day}
        {marked.includes(day) ? <span aria-hidden className="absolute bottom-1 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-current" /> : null}</button>))}
    </div>
    <p aria-live="polite" className="mt-3 text-sm text-muted-foreground">{selected ? `Selected day ${selected}` : "Pick a day"}</p>
  </div>);
}
export default SubscriptionCalendar;
