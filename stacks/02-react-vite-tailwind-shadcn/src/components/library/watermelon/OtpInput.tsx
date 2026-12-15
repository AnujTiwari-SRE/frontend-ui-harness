// Watermelon UI pattern, re-implemented token-only (MIT, github.com/WatermelonCorp/watermelon-platform).
"use client";
import { useId, useState } from "react";
import { cn } from "../../../lib/utils";
export type OtpInputProps = {
  heading: string;
  description?: string;
  length?: number;
  onComplete?: (code: string) => void;
  className?: string;
};
/** One-time code entry with auto-advance and completion state. */
export function OtpInput({ heading, description, length = 6, onComplete, className }: OtpInputProps) {
  const [digits, setDigits] = useState<string[]>(Array.from({ length }, () => "")); const base = useId();
  const setDigit = (i: number, raw: string) => { const next = [...digits]; next[i] = raw.replace(/\D/g, "").slice(-1); setDigits(next);
    if (next.every(Boolean)) onComplete?.(next.join(""));
    if (next[i]) document.getElementById(`${base}-${i + 1}`)?.focus(); };
  return (<div className={cn("rounded-xl border border-border bg-card p-5", className)} aria-label={heading}>
    <h2 className="text-lg font-semibold text-foreground">{heading}</h2>
    {description ? <p className="mt-1 text-sm text-muted-foreground">{description}</p> : null}
    <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label={heading}>
      {digits.map((digit, i) => (<span key={i}>
        <label htmlFor={`${base}-${i}`} className="sr-only">Digit {i + 1} of {length}</label>
        <input id={`${base}-${i}`} inputMode="numeric" autoComplete={i === 0 ? "one-time-code" : "off"} value={digit}
          onChange={(e) => setDigit(i, e.target.value)}
          className="min-h-12 w-12 rounded-lg border border-input bg-background text-center text-lg font-semibold tabular-nums text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" />
      </span>))}
    </div>
    <p aria-live="polite" className="mt-3 text-sm text-muted-foreground">{digits.every(Boolean) ? "Code complete" : `${digits.filter(Boolean).length} of ${length} digits entered`}</p>
  </div>);
}
export default OtpInput;
