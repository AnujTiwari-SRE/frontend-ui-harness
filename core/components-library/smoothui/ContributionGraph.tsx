// Smooth UI pattern, re-implemented token-only (MIT, github.com/educlopez/smoothui).
"use client";
import { cn } from "../../../lib/utils";
export type ContributionGraphProps = {
  heading: string;
  description?: string;
  weeks: number[][];
  label?: string;
  className?: string;
};
/** Contribution heatmap by week and day. */
export function ContributionGraph({ heading, description, weeks, label, className }: ContributionGraphProps) {
  return (<div className={cn("rounded-xl border border-border bg-card p-5", className)} aria-label={heading}>
    <h2 className="text-lg font-semibold text-foreground">{heading}</h2>
    {description ? <p className="mt-1 text-sm text-muted-foreground">{description}</p> : null}
    <div className="mt-4 overflow-x-auto pb-2">
      <div className="grid w-max grid-flow-col grid-rows-7 gap-1" role="img" aria-label={label ?? heading}>
        {weeks.flatMap((week, w) => week.map((level, d) => (
          <span key={`${w}-${d}`} aria-hidden title={`Week ${w + 1}, day ${d + 1}: level ${level}`}
            className={cn("h-3 w-3 rounded-sm", level <= 0 ? "bg-muted" : level === 1 ? "bg-primary-subtle" : level === 2 ? "bg-primary-border" : "bg-primary")} />
        )))}
      </div>
      <p className="mt-2 text-xs text-muted-foreground">Less <span aria-hidden className="mx-1 inline-block h-3 w-3 rounded-sm bg-muted align-middle" />
        <span aria-hidden className="mx-1 inline-block h-3 w-3 rounded-sm bg-primary align-middle" /> More</p>
    </div>
  </div>);
}
export default ContributionGraph;
