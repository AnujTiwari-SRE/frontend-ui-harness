// Smooth UI pattern, re-implemented token-only (MIT, github.com/educlopez/smoothui).
"use client";
import { cn } from "../../../lib/utils";
export type SkeletonPanelProps = {
  heading: string;
  description?: string;
  rows?: number;
  className?: string;
};
/** Skeleton placeholder rows. */
export function SkeletonPanel({ heading, description, rows = 3, className }: SkeletonPanelProps) {
  return (<div className={cn("rounded-xl border border-border bg-card p-5", className)} aria-label={heading}>
    <h2 className="text-lg font-semibold text-foreground">{heading}</h2>
    {description ? <p className="mt-1 text-sm text-muted-foreground">{description}</p> : null}
    <div aria-busy="true" aria-label={heading} className="mt-4 space-y-3">
      {Array.from({ length: rows }, (_, i) => (<div key={i} className="flex items-center gap-3">
        <span aria-hidden className="h-11 w-11 shrink-0 animate-pulse rounded-full bg-muted motion-reduce:animate-none" />
        <span className="min-w-0 flex-1"><span aria-hidden className="block h-3 w-2/3 animate-pulse rounded bg-muted motion-reduce:animate-none" />
        <span aria-hidden className="mt-2 block h-3 w-1/2 animate-pulse rounded bg-muted motion-reduce:animate-none" /></span>
      </div>))}
      <p className="sr-only">Loading</p>
    </div>
  </div>);
}
export default SkeletonPanel;
