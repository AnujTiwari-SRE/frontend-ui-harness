import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Check } from "lucide-react";
import { cn } from "../../../lib/utils";

export type TimelineDay = { date: string; tasks: { title: string; time?: string; done?: boolean }[] };
export type StickyTimelineCalendarProps = { days: TimelineDay[]; className?: string };

export function StickyTimelineCalendar({ days, className }: StickyTimelineCalendarProps) {
  const [active, setActive] = useState(0);
  const refs = useRef<(HTMLElement | null)[]>([]);
  const reduce = useReducedMotion();
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => { for (const entry of entries) if (entry.isIntersecting) setActive(Number((entry.target as HTMLElement).dataset.index)); },
      { rootMargin: "-25% 0px -65% 0px" },
    );
    refs.current.forEach((el) => { if (el) observer.observe(el); });
    return () => observer.disconnect();
  }, [days]);
  return (
    <div className={cn("relative", className)}>
      <div className="sticky top-0 z-20 flex items-baseline gap-3 border-b border-border bg-background/90 py-4 backdrop-blur-[var(--surface-blur)]" aria-live="polite">
        <AnimatePresence mode="wait" initial={false}>
          <motion.span key={days[active]?.date} initial={{ y: reduce ? 0 : 14, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: reduce ? 0 : -14, opacity: 0 }} transition={{ duration: reduce ? 0 : 0.22 }}
            className="text-3xl font-semibold tracking-tight text-foreground">
            {days[active]?.date}
          </motion.span>
        </AnimatePresence>
        <span className="text-sm text-muted-foreground">{days[active]?.tasks.length ?? 0} tasks</span>
      </div>
      {days.map((day, i) => (
        <section key={day.date} data-index={i} ref={(el) => { refs.current[i] = el; }} aria-label={day.date} className="scroll-mt-24 py-6">
          <h3 className="sr-only">{day.date}</h3>
          <ul className="space-y-2">
            {day.tasks.map((task) => (
              <li key={task.title} className="flex items-center gap-3 rounded-[var(--radius-card)] border border-border bg-card px-4 py-3">
                <span aria-hidden className={cn("flex h-6 w-6 shrink-0 items-center justify-center rounded-full border", task.done ? "border-primary bg-primary text-primary-foreground" : "border-border text-transparent")}>
                  <Check className="h-3.5 w-3.5" />
                </span>
                <span className={cn("min-w-0 flex-1 truncate text-sm font-medium", task.done ? "text-muted-foreground line-through" : "text-foreground")}>{task.title}</span>
                {task.time && <span className="shrink-0 text-xs tabular-nums text-muted-foreground">{task.time}</span>}
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
export default StickyTimelineCalendar;
