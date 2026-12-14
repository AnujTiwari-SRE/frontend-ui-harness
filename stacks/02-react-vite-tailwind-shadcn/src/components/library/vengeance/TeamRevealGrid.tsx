// Vengeance UI pattern, re-implemented token-only (MIT, github.com/Ashutoshx11/VengeanceUI).
"use client";
import { useEffect, useState } from "react";
import { cn } from "../../../lib/utils";
export type TeamMember = { name: string; role: string; expertise: string; src?: string };
export type TeamRevealGridProps = { members?: TeamMember[]; className?: string };
const defaults: TeamMember[] = [
  { name: "Priya Nair", role: "Design lead", expertise: "Design systems and brand" },
  { name: "Marcus Lee", role: "Engineering lead", expertise: "Platform and performance" },
  { name: "Sofia Rossi", role: "Product lead", expertise: "Roadmaps and research" },
  { name: "Ken Watanabe", role: "Data lead", expertise: "Analytics and ML" },
];
/** Team portraits with auto-cycling expertise reveals; hover/focus pins a member. */
export function TeamRevealGrid({ members = defaults, className }: TeamRevealGridProps) {
  const [active, setActive] = useState(0);
  const [pinned, setPinned] = useState(false);
  useEffect(() => {
    if (pinned || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setInterval(() => setActive((a) => (a + 1) % members.length), 2800);
    return () => clearInterval(id);
  }, [pinned, members.length]);
  return (
    <div className={cn("grid gap-4 sm:grid-cols-2 lg:grid-cols-4", className)}>
      {members.map((m, i) => {
        const isActive = active === i;
        return (
          <article key={m.name} tabIndex={0}
            onPointerEnter={() => { setActive(i); setPinned(true); }} onPointerLeave={() => setPinned(false)}
            onFocus={() => { setActive(i); setPinned(true); }} onBlur={() => setPinned(false)}
            aria-label={`${m.name}, ${m.role}. Expertise: ${m.expertise}`}
            className={cn("group overflow-hidden rounded-[var(--radius-card)] border bg-card shadow-xs outline-none transition-[border-color,transform] duration-300 focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none",
              isActive ? "border-primary-border lg:-translate-y-1" : "border-border")}>
            <div className="relative flex aspect-[4/3] items-center justify-center bg-gradient-to-br from-primary-subtle to-accent">
              {m.src ? <img src={m.src} alt="" className="absolute inset-0 h-full w-full object-cover" loading="lazy" />
                : <span aria-hidden className="text-3xl font-semibold text-primary">{m.name.split(" ").map((w) => w[0]).join("")}</span>}
              <span aria-hidden className={cn("absolute inset-x-0 bottom-0 bg-foreground/85 px-4 py-2.5 text-xs font-medium text-background backdrop-blur transition-[transform,opacity] duration-400 ease-out motion-reduce:transition-none",
                isActive ? "translate-y-0 opacity-100" : "translate-y-full opacity-0")}>
                {m.expertise}
              </span>
            </div>
            <div className="p-4">
              <h3 className="text-sm font-semibold text-card-foreground">{m.name}</h3>
              <p className="text-xs text-muted-foreground">{m.role}</p>
            </div>
          </article>
        );
      })}
    </div>
  );
}
export default TeamRevealGrid;
