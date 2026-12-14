// Clean-room pattern (21st.dev categories: Dashboards, Lists). Original implementation.
import { useId, type ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { cn } from "../../../lib/utils";

export type ActivityFeedListProps = {
  heading: string;
  items: { id: string; icon: LucideIcon; title: ReactNode; timeLabel: string; href?: string }[];
  emptyMessage?: string;
  className?: string;
};

export function ActivityFeedList({ heading, items, emptyMessage = "No activity yet.", className }: ActivityFeedListProps) {
  const headingId = useId();
  return (
    <section aria-labelledby={headingId} className={cn("rounded-xl border border-border bg-card p-5 shadow-xs", className)}>
      <h2 id={headingId} className="text-base font-medium text-foreground">{heading}</h2>
      {items.length === 0 ? (
        <p className="mt-4 text-sm text-muted-foreground">{emptyMessage}</p>
      ) : (
        <ol className="mt-4 flex flex-col">
          {items.map((item, index) => (
            <li key={item.id} className="relative flex gap-3 pb-5 last:pb-0">
              {index < items.length - 1 ? <span aria-hidden className="absolute top-9 left-4 h-full w-px bg-border" /> : null}
              <span className="z-10 flex size-8 shrink-0 items-center justify-center rounded-full border border-border bg-surface text-muted-foreground">
                <item.icon aria-hidden className="size-4" />
              </span>
              <div className="min-w-0 pt-1">
                {item.href ? (
                  <a href={item.href} className="text-sm text-foreground underline-offset-4 hover:underline focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none">{item.title}</a>
                ) : (
                  <p className="text-sm text-foreground">{item.title}</p>
                )}
                <p className="mt-0.5 text-xs text-muted-foreground"><time>{item.timeLabel}</time></p>
              </div>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
export default ActivityFeedList;
