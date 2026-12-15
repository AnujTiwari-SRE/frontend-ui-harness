// Watermelon UI pattern, re-implemented token-only (MIT, github.com/WatermelonCorp/watermelon-platform).
"use client";
import { useId, useState } from "react";
import { cn } from "../../../lib/utils";
export type MaskedInputProps = {
  heading: string;
  description?: string;
  label: string;
  placeholder?: string;
  format?: string;
  className?: string;
};
/** Masked input formatting codes as you type. */
export function MaskedInput({ heading, description, label, placeholder = "1234-5678", format = "####-####-####", className }: MaskedInputProps) {
  const [value, setValue] = useState(""); const id = useId();
  const apply = (raw: string) => { const chars = raw.replace(/[^a-zA-Z0-9]/g, ""); let out = ""; let j = 0;
    for (const ch of format) { if (j >= chars.length) break; out += ch === "#" ? chars[j++] : ch; } setValue(out); };
  return (<div className={cn("rounded-xl border border-border bg-card p-5", className)} aria-label={heading}>
    <h2 className="text-lg font-semibold text-foreground">{heading}</h2>
    {description ? <p className="mt-1 text-sm text-muted-foreground">{description}</p> : null}
    <label htmlFor={id} className="mt-4 block text-sm font-medium text-foreground">{label}</label>
    <input id={id} value={value} placeholder={placeholder} onChange={(e) => apply(e.target.value)}
      aria-describedby={`${id}-hint`} className="mt-1 min-h-11 w-full rounded-lg border border-input bg-background px-3 py-2 text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring font-mono" />
    <p id={`${id}-hint`} className="mt-2 text-sm text-muted-foreground">Format: {format}</p>
  </div>);
}
export default MaskedInput;
