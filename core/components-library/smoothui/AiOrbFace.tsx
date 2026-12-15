// Smooth UI pattern, re-implemented token-only (MIT, github.com/educlopez/smoothui).
"use client";
import { useState } from "react";
import { cn } from "../../../lib/utils";
export type AiOrbFaceProps = {
  heading: string;
  description?: string;
  label: string;
  state?: string;
  className?: string;
};
/** Expressive orb face with state label. */
export function AiOrbFace({ heading, description, label, state = "idle", className }: AiOrbFaceProps) {
  const [active, setActive] = useState(false);
  return (<div className={cn("rounded-xl border border-border bg-card p-5", className)} aria-label={heading}>
    <h2 className="text-lg font-semibold text-foreground">{heading}</h2>
    {description ? <p className="mt-1 text-sm text-muted-foreground">{description}</p> : null}
    <div className="mt-4 flex flex-col items-center gap-4 py-4">
      <button type="button" aria-pressed={active} aria-label={`${label}: ${active ? "active" : state}`}
        onClick={() => setActive(!active)}
        className="relative flex h-32 w-32 items-center justify-center rounded-full border border-primary-border bg-primary-subtle transition-transform duration-500 motion-reduce:transition-none hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
        <span aria-hidden className={cn("absolute inset-4 rounded-full bg-primary opacity-30 blur-xl", active && "animate-pulse motion-reduce:animate-none")} />
        <span aria-hidden className="relative h-16 w-16 rounded-full bg-gradient-to-br from-primary to-chart-2" />
      </button>
      <p aria-live="polite" className="text-sm text-muted-foreground">{label} · {active ? "active" : state}</p>
    </div>
  </div>);
}
export default AiOrbFace;
