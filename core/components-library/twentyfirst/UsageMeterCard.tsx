// Clean-room pattern (21st.dev categories: Dashboards, Progress). Original implementation.
import { cn } from "../../../lib/utils";

export type UsageMeterCardProps = {
  title: string;
  usedLabel: string;
  limitLabel: string;
  /** 0 to 100. Values above 90 switch to the warning treatment. */
  percent: number;
  action?: { label: string; href: string };
  className?: string;
};

export function UsageMeterCard({ title, usedLabel, limitLabel, percent, action, className }: UsageMeterCardProps) {
  const clamped = Math.min(100, Math.max(0, percent));
  const nearLimit = clamped >= 90;
  return (
    <article className={cn("rounded-xl border border-border bg-card p-5 shadow-xs", className)}>
      <div className="flex items-baseline justify-between gap-4">
        <h2 className="text-sm font-medium text-foreground">{title}</h2>
        <p className="text-sm text-muted-foreground tabular-nums">
          <span className="font-medium text-foreground">{usedLabel}</span> of {limitLabel}
        </p>
      </div>
      <div role="progressbar" aria-label={title} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(clamped)}
        className="mt-4 h-2 overflow-hidden rounded-full bg-muted">
        <span className={cn("block h-full rounded-full", nearLimit ? "bg-warning" : "bg-primary")} style={{ width: `${clamped}%` }} />
      </div>
      {nearLimit ? <p className="mt-3 text-xs text-warning">You are close to this limit.</p> : null}
      {action ? (
        <a href={action.href} className="mt-4 inline-flex items-center rounded-lg border border-border px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none">{action.label}</a>
      ) : null}
    </article>
  );
}
export default UsageMeterCard;
