// Vengeance UI pattern, re-implemented token-only (MIT, github.com/Ashutoshx11/VengeanceUI).
"use client";
import { useState, type ReactNode } from "react";
import { cn } from "../../../lib/utils";
export type ElasticPanel = { title: string; body?: ReactNode; src?: string };
export type ElasticStackProps = { panels?: ElasticPanel[]; className?: string };
const defaults: ElasticPanel[] = [
  { title: "Explore", body: "Hover to stretch this panel open." },
  { title: "Design", body: "Panels trade width elastically." },
  { title: "Build", body: "The active panel takes the space." },
  { title: "Ship", body: "Keyboard focus works too." },
];
/** Horizontal expanding staggered stack: hovered/focused panel stretches, siblings compress. */
export function ElasticStack({ panels = defaults, className }: ElasticStackProps) {
  const [active, setActive] = useState(0);
  return (
    <div className={cn("flex h-72 gap-2 overflow-hidden rounded-[var(--radius-card)] border border-border bg-surface p-2", className)}
      onPointerLeave={() => setActive(0)}>
      {panels.map((panel, i) => {
        const isActive = active === i;
        return (
          <article key={panel.title} tabIndex={0}
            onPointerEnter={() => setActive(i)} onFocus={() => setActive(i)}
            aria-label={panel.title}
            className={cn("relative min-w-14 overflow-hidden rounded-[var(--radius-media)] border outline-none transition-[flex-grow,border-color] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none",
              isActive ? "border-primary-border" : "border-border")}
            style={{ flexGrow: isActive ? 4.2 : 1, flexBasis: 0 }}>
            {panel.src ? <img src={panel.src} alt="" className="absolute inset-0 h-full w-full object-cover" />
              : <div aria-hidden className={cn("absolute inset-0", i % 2 ? "bg-gradient-to-b from-accent to-primary-subtle" : "bg-gradient-to-b from-primary-subtle to-accent")} />}
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-foreground/70 to-transparent p-4 pt-10">
              <h3 className={cn("whitespace-nowrap font-semibold text-background transition-[font-size] duration-300", isActive ? "text-lg" : "text-sm [writing-mode:vertical-rl]")}>
                {panel.title}
              </h3>
              {panel.body ? (
                <p className={cn("mt-1 max-w-xs text-sm text-background/85 transition-opacity duration-300", isActive ? "opacity-100 delay-150" : "opacity-0")}>
                  {panel.body}
                </p>
              ) : null}
            </div>
          </article>
        );
      })}
    </div>
  );
}
export default ElasticStack;
