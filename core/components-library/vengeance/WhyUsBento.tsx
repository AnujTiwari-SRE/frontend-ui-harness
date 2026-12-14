// Vengeance UI pattern, re-implemented token-only (MIT, github.com/Ashutoshx11/VengeanceUI).
"use client";
import { useState, type ReactNode } from "react";
import { Compass, PenTool, Code2, Rocket, LifeBuoy } from "lucide-react";
import { cn } from "../../../lib/utils";
export type WhyUsStep = { title: string; body: string; icon?: ReactNode };
export type WhyUsBentoProps = { steps?: WhyUsStep[]; className?: string };
const defaults: WhyUsStep[] = [
  { title: "Discover", body: "We map the problem before touching a pixel." },
  { title: "Design", body: "Interfaces tested with real users, early." },
  { title: "Build", body: "Typed, tested, reviewed code in weekly drops." },
  { title: "Launch", body: "Measured rollout with rollback ready." },
  { title: "Support", body: "Humans on call after go-live." },
];
const icons = [Compass, PenTool, Code2, Rocket, LifeBuoy];
/** Interactive 5-panel why-us bento with a step pipeline; selecting a step lights the path. */
export function WhyUsBento({ steps = defaults, className }: WhyUsBentoProps) {
  const [active, setActive] = useState(0);
  return (
    <div className={cn("rounded-[var(--radius-card)] border border-border bg-surface p-5", className)}>
      <ol className="relative mb-5 flex items-center justify-between px-1" aria-label="Process steps">
        <span aria-hidden className="absolute inset-x-4 top-1/2 h-0.5 -translate-y-1/2 rounded-full bg-border" />
        <span aria-hidden className="absolute left-4 top-1/2 h-0.5 -translate-y-1/2 rounded-full bg-primary transition-[width] duration-500 ease-out motion-reduce:transition-none"
          style={{ width: `calc(${(active / Math.max(steps.length - 1, 1)) * 100}% - ${(active / Math.max(steps.length - 1, 1)) * 2}rem)` }} />
        {steps.map((step, i) => (
          <li key={step.title} className="relative z-10">
            <button type="button" onClick={() => setActive(i)} aria-current={i === active ? "step" : undefined}
              aria-label={`Step ${i + 1}: ${step.title}`}
              className={cn("flex h-9 w-9 items-center justify-center rounded-full border text-sm font-semibold shadow-xs outline-none transition-[background-color,color,transform] duration-300 focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none",
                i <= active ? "border-primary-border bg-primary text-primary-foreground" : "border-border bg-card text-muted-foreground hover:border-border-strong",
                i === active && "scale-110")}>
              {i + 1}
            </button>
          </li>
        ))}
      </ol>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {steps.map((step, i) => {
          const Icon = icons[i % icons.length];
          const isActive = active === i;
          return (
            <article key={step.title} onPointerEnter={() => setActive(i)}
              className={cn("rounded-[var(--radius-card)] border bg-card p-5 shadow-xs transition-[border-color,transform,opacity] duration-300 motion-reduce:transition-none",
                isActive ? "border-primary-border lg:-translate-y-1.5" : "border-border opacity-75 hover:opacity-100",
                i === 0 && "sm:col-span-2 lg:col-span-1")}>
              <span aria-hidden className={cn("flex h-11 w-11 items-center justify-center rounded-[var(--radius-control)] transition-colors duration-300",
                isActive ? "bg-primary text-primary-foreground" : "bg-primary-subtle text-primary")}>
                {step.icon ?? <Icon className="h-5 w-5" />}
              </span>
              <h3 className="mt-3 text-sm font-semibold text-card-foreground">{step.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{step.body}</p>
            </article>
          );
        })}
      </div>
    </div>
  );
}
export default WhyUsBento;
