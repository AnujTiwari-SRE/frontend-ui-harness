// Smooth UI pattern, re-implemented token-only (MIT, github.com/educlopez/smoothui).
"use client";
import { cn } from "../../../lib/utils";
export type SeparatorPanelProps = {
  heading: string;
  description?: string;
  label?: string;
  className?: string;
};
/** Separator with optional label. */
export function SeparatorPanel({ heading, description, label, className }: SeparatorPanelProps) {
  return (<div className={cn("rounded-xl border border-border bg-card p-5", className)} aria-label={heading}>
    <h2 className="text-lg font-semibold text-foreground">{heading}</h2>
    {description ? <p className="mt-1 text-sm text-muted-foreground">{description}</p> : null}
    <div className="mt-4 flex items-center gap-4" role="separator" aria-label={label ?? heading}>
      <span aria-hidden className="h-px flex-1 bg-border" />
      {label ? <span className="text-sm font-medium text-muted-foreground">{label}</span> : null}
      <span aria-hidden className="h-px flex-1 bg-border" />
    </div>
  </div>);
}
export default SeparatorPanel;
