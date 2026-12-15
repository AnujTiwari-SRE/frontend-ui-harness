// Watermelon UI pattern, re-implemented token-only (MIT, github.com/WatermelonCorp/watermelon-platform).
"use client";
import { cn } from "../../../lib/utils";
export type ErrorBlockProps = {
  heading: string;
  description?: string;
  actionLabel?: string;
  actionHref?: string;
  variant?: "not-found" | "server" | "offline";
  className?: string;
};
/** Error page block with recovery actions and plain explanation. */
export function ErrorBlock({ heading, description, actionLabel = "Go home", actionHref = "#", variant, className }: ErrorBlockProps) {
  return (<section data-variant={variant} className={cn("bg-background px-4 py-16 sm:px-6 lg:px-8", className)} aria-label={heading}>
    <div className="mx-auto max-w-5xl"><h2 className="text-3xl font-semibold tracking-tight text-foreground">{heading}</h2>{description ? <p className="mt-2 max-w-2xl text-pretty text-muted-foreground">{description}</p> : null}
    <div className="mt-8 rounded-xl border border-dashed border-border-strong bg-surface px-6 py-12 text-center">
      <span aria-hidden className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-muted text-xl text-muted-foreground">○</span>
      <p className="mx-auto mt-4 max-w-md text-pretty text-muted-foreground">{description ?? "Nothing here yet."}</p>
      {actionLabel ? <a href={actionHref ?? "#"} className="mt-6 inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">{actionLabel}</a> : null}
    </div>
    </div></section>);
}
export default ErrorBlock;
