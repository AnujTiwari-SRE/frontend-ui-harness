// Watermelon UI pattern, re-implemented token-only (MIT, github.com/WatermelonCorp/watermelon-platform).
"use client";
import { useId, useState } from "react";
import { cn } from "../../../lib/utils";
export type TextareaFieldProps = {
  heading: string;
  description?: string;
  label: string;
  placeholder?: string;
  maxLength?: number;
  className?: string;
};
/** Textarea with character count and limit. */
export function TextareaField({ heading, description, label, placeholder = "Describe it briefly", maxLength = 500, className }: TextareaFieldProps) {
  const [value, setValue] = useState(""); const id = useId();
  return (<div className={cn("rounded-xl border border-border bg-card p-5", className)} aria-label={heading}>
    <h2 className="text-lg font-semibold text-foreground">{heading}</h2>
    {description ? <p className="mt-1 text-sm text-muted-foreground">{description}</p> : null}
    <label htmlFor={id} className="mt-4 block text-sm font-medium text-foreground">{label}</label>
    <textarea id={id} value={value} placeholder={placeholder} maxLength={maxLength} rows={5}
      onChange={(e) => setValue(e.target.value)} aria-describedby={`${id}-count`}
      className="mt-1 min-h-11 w-full rounded-lg border border-input bg-background px-3 py-2 text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring resize-y" />
    <p id={`${id}-count`} aria-live="polite" className="mt-2 text-right text-xs tabular-nums text-muted-foreground">{value.length} / {maxLength}</p>
  </div>);
}
export default TextareaField;
