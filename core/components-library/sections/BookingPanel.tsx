// Original gap-fill component (Frontend UI Harness v20). Token-only; no third-party code.
import { useId, useState } from "react";
import { CalendarDays, Clock } from "lucide-react";
import { cn } from "../../../lib/utils";
import { assumedBadge } from "./HeroSplitProof";

export type BookingDay = { date: string; label: string; slots: { time: string; available?: boolean }[] };
export type BookingPanelProps = { heading: string; subcopy?: string; days: BookingDay[]; submitLabel?: string; onSelect?: (date: string, time: string) => void; headingId?: string; assumed?: boolean; className?: string };

/**
 * Date + time-slot picker. Selection is local state reported via onSelect;
 * wiring to a real booking backend (and its confirmation state) is the
 * caller's job — this panel never claims a booking was made.
 */
export function BookingPanel({ heading, subcopy, days, submitLabel = "Continue", onSelect, headingId, assumed = false, className }: BookingPanelProps) {
  const autoId = useId(); const id = headingId ?? autoId;
  const [dayIndex, setDayIndex] = useState(0);
  const [time, setTime] = useState<string | null>(null);
  const day = days[dayIndex];
  return (
    <section aria-labelledby={id} data-assumed={assumed ? "booking-availability" : undefined} className={cn("bg-background text-foreground", className)}>
      <div className="mx-auto w-full max-w-[var(--container-reading)] px-[var(--container-gutter)] py-[var(--space-section-lg)]">
        <div className="rounded-[var(--radius-card)] border border-border bg-card p-5 shadow-[var(--elevation-1)] sm:p-6">
          <h2 id={id} className="flex items-center gap-2 font-[family-name:var(--font-display)] text-[length:var(--text-h2)] font-bold tracking-tight"><CalendarDays size={20} aria-hidden="true" className="text-primary" />{heading}</h2>
          {subcopy ? <p className="pt-2 text-sm leading-6 text-muted-foreground">{subcopy}</p> : null}
          {assumed ? <div className="pt-3">{assumedBadge}</div> : null}
          {days.length === 0 ? <p className="pt-6 text-muted-foreground">No availability to show yet — please contact us directly.</p> : (
            <>
              <fieldset className="pt-6">
                <legend className="text-sm font-semibold">Choose a day</legend>
                <div className="flex flex-wrap gap-2 pt-3">
                  {days.map((d, i) => (
                    <button key={d.date} type="button" aria-pressed={i === dayIndex} onClick={() => { setDayIndex(i); setTime(null); }}
                      className={cn("min-h-11 rounded-[var(--radius-control)] border px-4 py-2 text-sm font-medium transition-colors duration-[var(--duration-fast)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none",
                        i === dayIndex ? "border-primary bg-primary text-primary-foreground" : "border-border bg-surface hover:border-border-strong")}>{d.label}</button>
                  ))}
                </div>
              </fieldset>
              <fieldset className="pt-6">
                <legend className="flex items-center gap-2 text-sm font-semibold"><Clock size={16} aria-hidden="true" className="text-muted-foreground" />Available times{day ? ` — ${day.label}` : ""}</legend>
                <div className="grid grid-cols-3 gap-2 pt-3 sm:grid-cols-4">
                  {day?.slots.map((slot) => {
                    const disabled = slot.available === false;
                    return (
                      <button key={slot.time} type="button" disabled={disabled} aria-pressed={time === slot.time} onClick={() => setTime(slot.time)}
                        className={cn("min-h-11 rounded-[var(--radius-control)] border px-2 py-2 text-sm font-medium tabular-nums transition-colors duration-[var(--duration-fast)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none disabled:cursor-not-allowed disabled:opacity-50",
                          time === slot.time ? "border-primary bg-primary text-primary-foreground" : "border-border bg-surface hover:border-border-strong")}>
                        {slot.time}{disabled ? <span className="sr-only"> (unavailable)</span> : null}
                      </button>
                    );
                  })}
                </div>
                {day && day.slots.every((s) => s.available === false) ? <p className="pt-3 text-sm text-muted-foreground">Fully booked this day — try another day.</p> : null}
              </fieldset>
              <button type="button" disabled={!day || !time} onClick={() => { if (day && time) onSelect?.(day.date, time); }}
                className="mt-6 min-h-11 w-full rounded-[var(--radius-control)] bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground transition-opacity duration-[var(--duration-fast)] hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 motion-reduce:transition-none">
                {time && day ? `${submitLabel} — ${day.label}, ${time}` : submitLabel}
              </button>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
export default BookingPanel;
