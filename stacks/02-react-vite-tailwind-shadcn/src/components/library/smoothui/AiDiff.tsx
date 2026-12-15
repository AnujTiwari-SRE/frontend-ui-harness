// Smooth UI pattern, re-implemented token-only (MIT, github.com/educlopez/smoothui).
"use client";
import { useId, useState } from "react";
import { cn } from "../../../lib/utils";
export type AiDiffProps = {
  heading: string;
  description?: string;
  beforeLabel: string;
  afterLabel: string;
  beforeText: string;
  afterText: string;
  className?: string;
};
/** Before/after diff view for AI edits with a compare slider. */
export function AiDiff({ heading, description, beforeLabel, afterLabel, beforeText, afterText, className }: AiDiffProps) {
  const [at, setAt] = useState(50); const id = useId();
  return (<section className={cn("bg-background px-4 py-16 sm:px-6 lg:px-8", className)} aria-label={heading}>
    <div className="mx-auto max-w-5xl"><h2 className="text-3xl font-semibold tracking-tight text-foreground">{heading}</h2>{description ? <p className="mt-2 max-w-2xl text-pretty text-muted-foreground">{description}</p> : null}
    <div className="relative mt-8 overflow-hidden rounded-xl border border-border">
      <div className="bg-surface p-6 sm:p-10"><p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{afterLabel}</p>
        <p className="mt-2 max-w-xl text-pretty text-lg text-foreground">{afterText}</p></div>
      <div aria-hidden className="absolute inset-0 overflow-hidden bg-primary-subtle" style={{ width: `${at}%` }}>
        <div className="w-[100vw] max-w-5xl p-6 sm:p-10"><p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{beforeLabel}</p>
        <p className="mt-2 max-w-xl text-pretty text-lg text-foreground">{beforeText}</p></div></div>
      <span aria-hidden className="absolute inset-y-0 w-0.5 bg-primary" style={{ left: `${at}%` }} />
    </div>
    <label htmlFor={id} className="mt-4 block text-sm font-medium text-foreground">Compare {beforeLabel} and {afterLabel}</label>
    <input id={id} type="range" min={0} max={100} value={at} onChange={(e) => setAt(Number(e.target.value))}
      aria-valuetext={`${at} percent ${beforeLabel}`} className="min-h-11 w-full accent-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" />
    </div></section>);
}
export default AiDiff;
