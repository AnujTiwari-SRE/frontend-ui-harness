// Watermelon UI pattern, re-implemented token-only (MIT, github.com/WatermelonCorp/watermelon-platform).
"use client";
import { useState } from "react";
import { cn } from "../../../lib/utils";
export type SwitchDisclosureItem = { label: string; detail?: string; meta?: string; href?: string };
export type SwitchDisclosureProps = {
  heading: string;
  description?: string;
  items: SwitchDisclosureItem[];
  onToggle?: (label: string, on: boolean) => void;
  className?: string;
};
/** Switches disclosing dependent settings when enabled. */
export function SwitchDisclosure({ heading, description, items, onToggle, className }: SwitchDisclosureProps) {
  const [on, setOn] = useState<Record<string, boolean>>({});
  return (<div className={cn("rounded-xl border border-border bg-card p-5", className)} aria-label={heading}>
    <h2 className="text-lg font-semibold text-foreground">{heading}</h2>
    {description ? <p className="mt-1 text-sm text-muted-foreground">{description}</p> : null}
    <ul className="mt-4 divide-y divide-border">
      {items.map((it) => { const active = on[it.label] ?? false; return (<li key={it.label} className="flex items-center justify-between gap-4 py-4">
        <div><p className="font-medium text-foreground">{it.label}</p>{it.detail ? <p className="text-sm text-muted-foreground">{it.detail}</p> : null}</div>
        <button type="button" role="switch" aria-checked={active} aria-label={it.label}
          onClick={() => { setOn({ ...on, [it.label]: !active }); onToggle?.(it.label, !active); }}
          className={cn("relative h-8 w-14 shrink-0 rounded-full border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring", active ? "border-primary bg-primary" : "border-border bg-muted")}>
          <span aria-hidden className={cn("absolute top-1 h-5 w-5 rounded-full bg-card shadow-sm transition-transform duration-200 motion-reduce:transition-none", active ? "translate-x-7" : "translate-x-1")} /></button>
      </li>); })}
    </ul>
  </div>);
}
export default SwitchDisclosure;
