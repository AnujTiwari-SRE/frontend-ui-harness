// Watermelon UI pattern, re-implemented token-only (MIT, github.com/WatermelonCorp/watermelon-platform).
"use client";
import { useState } from "react";
import { cn } from "../../../lib/utils";
export type ContinuousPaginationProps = {
  heading: string;
  description?: string;
  pages?: number;
  onPage?: (page: number) => void;
  className?: string;
};
/** Page navigation that keeps position visible across long lists. */
export function ContinuousPagination({ heading, description, pages = 5, onPage, className }: ContinuousPaginationProps) {
  const [page, setPage] = useState(1);
  const go = (p: number) => { const next = Math.min(pages, Math.max(1, p)); setPage(next); onPage?.(next); };
  return (<div className={cn("rounded-xl border border-border bg-card p-5", className)} aria-label={heading}>
    <h2 className="text-lg font-semibold text-foreground">{heading}</h2>
    {description ? <p className="mt-1 text-sm text-muted-foreground">{description}</p> : null}
    <nav aria-label={heading} className="mt-4 flex flex-wrap items-center gap-2">
      <button type="button" disabled={page <= 1} onClick={() => go(page - 1)} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-border bg-card px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-40">Previous</button>
      {Array.from({ length: pages }, (_, i) => i + 1).map((p) => (<button key={p} type="button"
        aria-label={`Page ${p}`} aria-current={page === p ? "page" : undefined} onClick={() => go(p)}
        className={cn("min-h-11 min-w-11 rounded-lg border text-sm tabular-nums transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        page === p ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card text-foreground hover:bg-accent")}>{p}</button>))}
      <button type="button" disabled={page >= pages} onClick={() => go(page + 1)} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-border bg-card px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-40">Next</button>
    </nav>
    <p aria-live="polite" className="mt-3 text-sm tabular-nums text-muted-foreground">Page {page} of {pages}</p>
  </div>);
}
export default ContinuousPagination;
