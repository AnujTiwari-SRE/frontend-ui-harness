// Clean-room pattern (21st.dev categories: Charts and Data Viz, Cards). Original implementation.
import { useId } from "react";
import { cn } from "../../../lib/utils";

export type ChartCardShellProps = {
  title: string;
  description?: string;
  /** Bar values; heights scale to the largest value. Colours cycle chart tokens. */
  bars: { label: string; value: number }[];
  valueFormatter?: (value: number) => string;
  assumed?: boolean;
  className?: string;
};

const BAR_TOKENS = ["var(--chart-1)", "var(--chart-2)", "var(--chart-3)", "var(--chart-4)", "var(--chart-5)"];

export function ChartCardShell({ title, description, bars, valueFormatter = (v) => String(v), assumed = false, className }: ChartCardShellProps) {
  const headingId = useId();
  const max = Math.max(...bars.map((bar) => bar.value), 1);
  return (
    <section aria-labelledby={headingId} data-assumed={assumed ? "chart" : undefined}
      className={cn("rounded-xl border border-border bg-card p-5 shadow-xs", className)}>
      <h2 id={headingId} className="text-base font-medium text-foreground">{title}</h2>
      {description ? <p className="mt-1 text-sm text-muted-foreground">{description}</p> : null}
      <div role="img" aria-label={`${title}: ${bars.map((bar) => `${bar.label} ${valueFormatter(bar.value)}`).join(", ")}`}
        className="mt-6 flex h-40 items-end gap-2 border-b border-border">
        {bars.map((bar, i) => (
          <div key={bar.label} className="flex flex-1 flex-col items-center justify-end gap-2 self-stretch">
            <span className="text-xs text-muted-foreground tabular-nums">{valueFormatter(bar.value)}</span>
            <span className="w-full max-w-10 rounded-t-md" style={{ height: `${(bar.value / max) * 70}%`, backgroundColor: BAR_TOKENS[i % BAR_TOKENS.length] }} />
          </div>
        ))}
      </div>
      <ul aria-hidden className="mt-2 flex gap-2">
        {bars.map((bar) => (
          <li key={bar.label} className="flex-1 text-center text-xs text-muted-foreground">{bar.label}</li>
        ))}
      </ul>
      {assumed ? <p data-assumed-badge className="mt-3 text-xs text-muted-foreground">Sample content — replace before launch</p> : null}
    </section>
  );
}
export default ChartCardShell;
