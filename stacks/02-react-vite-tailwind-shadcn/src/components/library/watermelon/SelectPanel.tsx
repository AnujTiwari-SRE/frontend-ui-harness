// Watermelon UI pattern, re-implemented token-only (MIT, github.com/WatermelonCorp/watermelon-platform).
"use client";
import { useId, useState } from "react";
import { cn } from "../../../lib/utils";
export type SelectPanelItem = { label: string; detail?: string; meta?: string; href?: string };
export type SelectPanelProps = {
  heading: string;
  description?: string;
  items: SelectPanelItem[];
  label?: string;
  onSelect?: (label: string) => void;
  className?: string;
};
/** Custom select listbox with described options. */
export function SelectPanel({ heading, description, items, label = "Country", onSelect, className }: SelectPanelProps) {
  const [open, setOpen] = useState(false); const [value, setValue] = useState(items[0]?.label ?? ""); const base = useId();
  return (<div className={cn("rounded-xl border border-border bg-card p-5", className)} aria-label={heading}>
    <h2 className="text-lg font-semibold text-foreground">{heading}</h2>
    {description ? <p className="mt-1 text-sm text-muted-foreground">{description}</p> : null}
    <label id={`${base}-label`} className="mt-4 block text-sm font-medium text-foreground">{label}</label>
    <div className="relative mt-1">
      <button type="button" aria-haspopup="listbox" aria-expanded={open} aria-labelledby={`${base}-label`}
        onClick={() => setOpen(!open)} className="flex min-h-11 w-full items-center justify-between gap-3 rounded-lg border border-input bg-background px-3 py-2 text-left text-foreground transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
        {value}<span aria-hidden>▾</span></button>
      {open ? <ul role="listbox" aria-labelledby={`${base}-label`} className="absolute left-0 right-0 z-10 mt-2 max-h-64 overflow-y-auto rounded-xl border border-border bg-card p-1 shadow-md">
        {items.map((it) => (<li key={it.label} role="none"><button type="button" role="option" aria-selected={value === it.label}
          onClick={() => { setValue(it.label); setOpen(false); onSelect?.(it.label); }}
          className="flex min-h-11 w-full items-center justify-between gap-3 rounded-lg px-3 py-2 text-left text-sm text-foreground transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
          <span>{it.label}{it.detail ? <span className="block text-xs text-muted-foreground">{it.detail}</span> : null}</span>
          {value === it.label ? <span aria-hidden>✓</span> : null}</button></li>))}
      </ul> : null}
    </div>
  </div>);
}
export default SelectPanel;
