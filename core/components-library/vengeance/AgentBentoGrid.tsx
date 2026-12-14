// Vengeance UI pattern, re-implemented token-only (MIT, github.com/Ashutoshx11/VengeanceUI).
"use client";
import { useEffect, useState, type ReactNode } from "react";
import { Bot, CheckCircle2, Loader2, Circle } from "lucide-react";
import { cn } from "../../../lib/utils";
export type AgentTask = { title: string; status: "done" | "working" | "queued" };
export type AgentPanel = { name: string; role: string; tasks: AgentTask[]; span?: boolean };
export type AgentBentoGridProps = { agents?: AgentPanel[]; className?: string };
const defaults: AgentPanel[] = [
  { name: "Planner", role: "Breaks work into steps", span: true, tasks: [
    { title: "Draft the outline", status: "done" }, { title: "Sequence the steps", status: "working" }, { title: "Hand off to builder", status: "queued" }] },
  { name: "Builder", role: "Writes the code", tasks: [
    { title: "Scaffold module", status: "done" }, { title: "Wire the API", status: "working" }] },
  { name: "Reviewer", role: "Checks every change", tasks: [
    { title: "Lint and types", status: "done" }, { title: "Accessibility pass", status: "queued" }] },
];
const statusIcon = { done: CheckCircle2, working: Loader2, queued: Circle };
/** Multi-agent workspace bento: one panel per agent with live task states. */
export function AgentBentoGrid({ agents = defaults, className }: AgentBentoGridProps) {
  const [tick, setTick] = useState(0);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setInterval(() => setTick((t) => t + 1), 2600);
    return () => clearInterval(id);
  }, []);
  return (
    <div className={cn("grid gap-4 md:grid-cols-2", className)}>
      {agents.map((agent, ai) => (
        <section key={agent.name} aria-label={`${agent.name} agent`}
          className={cn("rounded-[var(--radius-card)] border border-border bg-card p-5 shadow-xs transition-colors duration-300 hover:border-border-strong", agent.span && "md:col-span-2")}>
          <header className="mb-4 flex items-center gap-3">
            <span aria-hidden className="flex h-10 w-10 items-center justify-center rounded-full bg-primary-subtle text-primary"><Bot className="h-5 w-5" /></span>
            <div>
              <h3 className="text-sm font-semibold text-card-foreground">{agent.name}</h3>
              <p className="text-xs text-muted-foreground">{agent.role}</p>
            </div>
            <span className="ml-auto inline-flex items-center gap-1.5 rounded-full bg-success-subtle px-2.5 py-1 text-[11px] font-medium text-success">
              <span aria-hidden className="h-1.5 w-1.5 animate-pulse rounded-full bg-success motion-reduce:animate-none" /> Active
            </span>
          </header>
          <ul className="space-y-2">
            {agent.tasks.map((task, ti) => {
              const live = task.status === "working" && (tick + ai + ti) % 3 !== 2;
              const Icon = statusIcon[task.status];
              return (
                <li key={task.title} className="flex items-center gap-2.5 rounded-md bg-muted/60 px-3 py-2 text-sm text-foreground">
                  <Icon aria-hidden className={cn("h-4 w-4 shrink-0",
                    task.status === "done" && "text-success",
                    task.status === "working" && "animate-spin text-primary motion-reduce:animate-none",
                    task.status === "queued" && "text-muted-foreground")} />
                  <span className={cn(task.status === "done" && "text-muted-foreground line-through")}>{task.title}</span>
                  <span className="ml-auto text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
                    {task.status === "working" ? (live ? "Working" : "Thinking") : task.status}
                  </span>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </div>
  );
}
export default AgentBentoGrid;
