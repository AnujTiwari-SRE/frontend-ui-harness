// Smooth UI pattern, re-implemented token-only (MIT, github.com/educlopez/smoothui).
"use client";
import { useState } from "react";
import { cn } from "../../../lib/utils";
export type MotionLoaderProps = {
  heading: string;
  description?: string;
  label?: string;
  className?: string;
};
/** Motion loader with status label. */
export function MotionLoader({ heading, description, label = "Loading content…", className }: MotionLoaderProps) {
  const [busy, setBusy] = useState(false);
  return (<div className={cn("rounded-xl border border-border bg-card p-5", className)} aria-label={heading}>
    <h2 className="text-lg font-semibold text-foreground">{heading}</h2>
    {description ? <p className="mt-1 text-sm text-muted-foreground">{description}</p> : null}
    <div className="mt-4 flex items-center gap-3">
      <span aria-hidden className={cn("h-6 w-6 rounded-full border-2 border-border border-t-primary", busy && "animate-spin motion-reduce:animate-none")} />
      <p role="status" className="text-sm text-muted-foreground">{busy ? label : "Ready"}</p>
      <button type="button" aria-pressed={busy} onClick={() => setBusy(!busy)} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-border bg-card px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">{busy ? "Stop" : "Load"}</button>
    </div>
  </div>);
}
export default MotionLoader;
