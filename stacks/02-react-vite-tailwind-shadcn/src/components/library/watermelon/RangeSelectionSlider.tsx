// Watermelon UI pattern, re-implemented token-only (MIT, github.com/WatermelonCorp/watermelon-platform).
"use client";
import { useId, useState } from "react";
import { cn } from "../../../lib/utils";
export type RangeSelectionSliderProps = {
  heading: string;
  description?: string;
  label: string;
  min?: number;
  max?: number;
  unit?: string;
  onChange?: (lo: number, hi: number) => void;
  className?: string;
};
/** Dual-thumb range slider for price and value bands. */
export function RangeSelectionSlider({ heading, description, label, min = 0, max = 100, unit = "", onChange, className }: RangeSelectionSliderProps) {
  const [lo, setLo] = useState(min); const [hi, setHi] = useState(max); const base = useId();
  return (<div className={cn("rounded-xl border border-border bg-card p-5", className)} aria-label={heading}>
    <h2 className="text-lg font-semibold text-foreground">{heading}</h2>
    {description ? <p className="mt-1 text-sm text-muted-foreground">{description}</p> : null}
    <p className="mt-4 text-sm font-medium text-foreground">{label}: <span className="tabular-nums text-muted-foreground">{lo}{unit} – {hi}{unit}</span></p>
    <label htmlFor={`${base}-lo`} className="mt-3 block text-xs text-muted-foreground">Minimum</label>
    <input id={`${base}-lo`} type="range" min={min} max={hi} value={lo} onChange={(e) => { const v = Number(e.target.value); setLo(v); onChange?.(v, hi); }} className="min-h-11 w-full accent-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" />
    <label htmlFor={`${base}-hi`} className="block text-xs text-muted-foreground">Maximum</label>
    <input id={`${base}-hi`} type="range" min={lo} max={max} value={hi} onChange={(e) => { const v = Number(e.target.value); setHi(v); onChange?.(lo, v); }} className="min-h-11 w-full accent-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" />
  </div>);
}
export default RangeSelectionSlider;
