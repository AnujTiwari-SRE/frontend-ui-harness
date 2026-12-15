// Watermelon UI pattern, re-implemented token-only (MIT, github.com/WatermelonCorp/watermelon-platform).
"use client";
import { useId, useState } from "react";
import { cn } from "../../../lib/utils";
export type FilterDisclosureItem = { label: string; detail?: string; meta?: string; href?: string };
export type FilterDisclosureProps = {
  heading: string;
  description?: string;
  items: FilterDisclosureItem[];
  onChange?: (selected: string[]) => void;
  className?: string;
};
/** Filter panel with checkbox facets and selected summary. */
export function FilterDisclosure({ heading, description, items, onChange, className }: FilterDisclosureProps) {
  const [picked, setPicked] = useState<string[]>([]);
  const toggle = (label: string) => { const next = picked.includes(label) ? picked.filter((p) => p !== label) : [...picked, label]; setPicked(next); onChange?.(next); };
  const base = useId();
  return (<div className={cn("rounded-xl border border-border bg-card p-5", className)} aria-label={heading}>
    <h2 className="text-lg font-semibold text-foreground">{heading}</h2>
    {description ? <p className="mt-1 text-sm text-muted-foreground">{description}</p> : null}
    <fieldset className="mt-4"><legend className="sr-only">{heading}</legend>
      <ul className="space-y-2">{items.map((it, i) => (<li key={it.label}>
        <label htmlFor={`${base}-${i}`} className="flex min-h-11 cursor-pointer items-center gap-3 rounded-lg border border-border bg-background px-3 py-2 transition-colors hover:bg-accent">
          <input id={`${base}-${i}`} type="checkbox" name={base} checked={picked.includes(it.label)} onChange={() => toggle(it.label)}
            className="h-5 w-5 shrink-0 accent-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" />
          <span className="min-w-0"><span className="block font-medium text-foreground">{it.label}</span>
          {it.detail ? <span className="block text-sm text-muted-foreground">{it.detail}</span> : null}</span>
          {it.meta ? <span className="ml-auto text-xs tabular-nums text-muted-foreground">{it.meta}</span> : null}
        </label></li>))}</ul>
    </fieldset>
    <p aria-live="polite" className="mt-3 text-sm text-muted-foreground">{picked.length ? `Selected: ${picked.join(", ")}` : "Nothing selected"}</p>
  </div>);
}
export default FilterDisclosure;
