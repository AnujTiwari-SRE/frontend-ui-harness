// Clean-room pattern (21st.dev categories: Dashboards, Stats and KPIs). Original implementation.
import type { LucideIcon } from "lucide-react";
import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import { cn } from "../../../lib/utils";

export type KpiStat = {
  label: string;
  value: string;
  icon?: LucideIcon;
  deltaLabel?: string;
  deltaDirection?: "up" | "down";
  deltaIsGood?: boolean;
};
export type KpiStatCardsProps = { stats: KpiStat[]; assumed?: boolean; className?: string };

export function KpiStatCards({ stats, assumed = false, className }: KpiStatCardsProps) {
  return (
    <div data-assumed={assumed ? "kpis" : undefined} className={className}>
      <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => {
          const good = stat.deltaIsGood ?? stat.deltaDirection === "up";
          return (
            <li key={stat.label} className="rounded-xl border border-border bg-card p-5 shadow-xs">
              <div className="flex items-center justify-between gap-4">
                <p className="text-sm text-muted-foreground">{stat.label}</p>
                {stat.icon ? <stat.icon aria-hidden className="size-4 text-muted-foreground" /> : null}
              </div>
              <p className="mt-2 text-3xl font-semibold tracking-tight text-foreground tabular-nums">{stat.value}</p>
              {stat.deltaLabel ? (
                <p className={cn("mt-2 inline-flex items-center gap-1 text-xs font-medium", good ? "text-success" : "text-destructive")}>
                  {stat.deltaDirection === "down" ? <ArrowDownRight aria-hidden className="size-3.5" /> : <ArrowUpRight aria-hidden className="size-3.5" />}
                  {stat.deltaLabel}
                </p>
              ) : null}
            </li>
          );
        })}
      </ul>
      {assumed ? <p data-assumed-badge className="mt-3 text-xs text-muted-foreground">Sample content — replace before launch</p> : null}
    </div>
  );
}
export default KpiStatCards;
