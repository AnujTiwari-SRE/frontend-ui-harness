// Clean-room pattern (21st.dev category: Calendars). Original implementation.
import { useMemo, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "../../../lib/utils";

export type MiniCalendarWidgetProps = {
  /** ISO date string (yyyy-mm-dd) for the initially selected day. */
  initialDate?: string;
  onSelect?: (isoDate: string) => void;
  className?: string;
};

const WEEKDAYS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];

export function MiniCalendarWidget({ initialDate, onSelect, className }: MiniCalendarWidgetProps) {
  const today = useMemo(() => new Date(), []);
  const [selected, setSelected] = useState<string | null>(initialDate ?? null);
  const [view, setView] = useState(() => {
    const base = initialDate ? new Date(`${initialDate}T00:00:00`) : today;
    return { year: base.getFullYear(), month: base.getMonth() };
  });
  const firstDay = new Date(view.year, view.month, 1).getDay();
  const daysInMonth = new Date(view.year, view.month + 1, 0).getDate();
  const monthLabel = new Date(view.year, view.month, 1).toLocaleDateString(undefined, { month: "long", year: "numeric" });
  const shiftMonth = (delta: number) => {
    const next = new Date(view.year, view.month + delta, 1);
    setView({ year: next.getFullYear(), month: next.getMonth() });
  };
  const iso = (day: number) => `${view.year}-${String(view.month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
  const isToday = (day: number) => view.year === today.getFullYear() && view.month === today.getMonth() && day === today.getDate();
  return (
    <section aria-label="Calendar" className={cn("w-72 rounded-xl border border-border bg-card p-4 shadow-xs", className)}>
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-medium text-foreground">{monthLabel}</h2>
        <div className="flex gap-1">
          <button type="button" aria-label="Previous month" onClick={() => shiftMonth(-1)}
            className="rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none">
            <ChevronLeft aria-hidden className="size-4" />
          </button>
          <button type="button" aria-label="Next month" onClick={() => shiftMonth(1)}
            className="rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none">
            <ChevronRight aria-hidden className="size-4" />
          </button>
        </div>
      </div>
      <div aria-hidden className="mt-3 grid grid-cols-7 text-center text-xs font-medium text-muted-foreground">
        {WEEKDAYS.map((day) => (<span key={day} className="py-1">{day}</span>))}
      </div>
      <div role="grid" aria-label={monthLabel} className="grid grid-cols-7">
        {Array.from({ length: firstDay }).map((_, i) => (<span key={`blank-${i}`} />))}
        {Array.from({ length: daysInMonth }).map((_, i) => {
          const day = i + 1;
          const value = iso(day);
          const isSelected = selected === value;
          return (
            <button key={value} type="button" aria-pressed={isSelected}
              aria-label={new Date(view.year, view.month, day).toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric", year: "numeric" })}
              onClick={() => { setSelected(value); onSelect?.(value); }}
              className={cn("flex aspect-square items-center justify-center rounded-md text-sm tabular-nums transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
                isSelected ? "bg-primary font-medium text-primary-foreground" : "text-foreground hover:bg-accent",
                !isSelected && isToday(day) && "font-medium text-primary underline underline-offset-4")}>
              {day}
            </button>
          );
        })}
      </div>
    </section>
  );
}
export default MiniCalendarWidget;
