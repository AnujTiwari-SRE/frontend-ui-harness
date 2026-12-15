// Watermelon UI pattern, re-implemented token-only (MIT, github.com/WatermelonCorp/watermelon-platform).
"use client";
import { useId, useState } from "react";
import { cn } from "../../../lib/utils";
export type AdaptiveSliderProps = {
  heading: string;
  description?: string;
  label: string;
  min?: number;
  max?: number;
  unit?: string;
  initial?: number;
  onChange?: (value: number) => void;
  className?: string;
};
/** Slider whose value readout and step adapt to the chosen range. */
export function AdaptiveSlider({ heading, description, label, min = 0, max = 100, unit = "", initial = 50, onChange, className }: AdaptiveSliderProps) {
  const [value, setValue] = useState(initial); const id = useId();
  return (<div className={cn("rounded-xl border border-border bg-card p-5", className)} aria-label={heading}>
    <h2 className="text-lg font-semibold text-foreground">{heading}</h2>
    {description ? <p className="mt-1 text-sm text-muted-foreground">{description}</p> : null}
    <label htmlFor={id} className="mt-4 flex items-center justify-between text-sm font-medium text-foreground">{label}
      <span className="tabular-nums text-muted-foreground">{value}{unit}</span></label>
    <input id={id} type="range" min={min} max={max} value={value} aria-valuetext={`${value}${unit}`}
      onChange={(e) => { const v = Number(e.target.value); setValue(v); onChange?.(v); }}
      className="mt-3 min-h-11 w-full accent-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" />
    <div className="flex justify-between text-xs tabular-nums text-muted-foreground"><span>{min}{unit}</span><span>{max}{unit}</span></div>
  </div>);
}
export default AdaptiveSlider;
