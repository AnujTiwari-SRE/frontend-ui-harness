// Clean-room pattern (21st.dev category: Onboarding). Original implementation.
import { useId, useState } from "react";
import { ArrowRight, Check } from "lucide-react";
import { cn } from "../../../lib/utils";

export type OnboardingTask = { id: string; title: string; description?: string; action?: { label: string; href: string }; done?: boolean };
export type OnboardingChecklistCardProps = {
  heading: string;
  description?: string;
  tasks: OnboardingTask[];
  onToggle?: (id: string, done: boolean) => void;
  className?: string;
};

export function OnboardingChecklistCard({ heading, description, tasks, onToggle, className }: OnboardingChecklistCardProps) {
  const headingId = useId();
  const [doneIds, setDoneIds] = useState<Set<string>>(() => new Set(tasks.filter((t) => t.done).map((t) => t.id)));
  const doneCount = doneIds.size;
  const percent = tasks.length ? Math.round((doneCount / tasks.length) * 100) : 0;
  const toggle = (id: string) => {
    const next = new Set(doneIds);
    const nowDone = !next.has(id);
    if (nowDone) next.add(id); else next.delete(id);
    setDoneIds(next);
    onToggle?.(id, nowDone);
  };
  return (
    <section aria-labelledby={headingId} className={cn("rounded-xl border border-border bg-card p-5 shadow-xs", className)}>
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 id={headingId} className="text-base font-medium text-foreground">{heading}</h2>
        <p className="text-xs text-muted-foreground tabular-nums">{doneCount} of {tasks.length} done</p>
      </div>
      {description ? <p className="mt-1 text-sm text-muted-foreground">{description}</p> : null}
      <div role="progressbar" aria-label="Onboarding progress" aria-valuemin={0} aria-valuemax={100} aria-valuenow={percent}
        className="mt-4 h-2 overflow-hidden rounded-full bg-muted">
        <div className="h-full rounded-full bg-primary transition-transform" style={{ width: `${percent}%` }} />
      </div>
      <ul className="mt-5 flex flex-col gap-2">
        {tasks.map((task) => {
          const done = doneIds.has(task.id);
          return (
            <li key={task.id} className={cn("flex items-start gap-3 rounded-lg border p-4", done ? "border-success-border bg-success-subtle" : "border-border bg-surface")}>
              <button type="button" role="checkbox" aria-checked={done} aria-label={`Mark "${task.title}" as ${done ? "not done" : "done"}`} onClick={() => toggle(task.id)}
                className={cn("mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-md border transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
                  done ? "border-success bg-success text-success-foreground" : "border-border-strong bg-card text-transparent hover:border-primary")}>
                <Check aria-hidden className="size-3.5" />
              </button>
              <div className="min-w-0 flex-1">
                <p className={cn("text-sm font-medium", done ? "text-muted-foreground line-through" : "text-foreground")}>{task.title}</p>
                {task.description ? <p className="mt-1 text-sm text-muted-foreground">{task.description}</p> : null}
              </div>
              {task.action && !done ? (
                <a href={task.action.href} className="inline-flex shrink-0 items-center gap-1 text-sm font-medium text-primary underline-offset-4 hover:underline focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none">
                  {task.action.label}<ArrowRight aria-hidden className="size-3.5" />
                </a>
              ) : null}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
export default OnboardingChecklistCard;
