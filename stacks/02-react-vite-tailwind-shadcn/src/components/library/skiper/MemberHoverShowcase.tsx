import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { cn } from "../../../lib/utils";

export type Member = { name: string; role?: string; image?: string; initials?: string };
export type MemberHoverShowcaseProps = { members: Member[]; defaultLabel?: string; className?: string };

export function MemberHoverShowcase({ members, defaultLabel = "Our team", className }: MemberHoverShowcaseProps) {
  const [active, setActive] = useState<number | null>(null);
  const reduce = useReducedMotion();
  const current = active === null ? null : members[active];
  return (
    <section className={cn("rounded-[var(--radius-card)] border border-border bg-card p-5 sm:p-8", className)} aria-label={defaultLabel}>
      <div className="flex min-h-24 items-end overflow-hidden" aria-live="polite">
        <AnimatePresence mode="wait" initial={false}>
          <motion.h2 key={current?.name ?? defaultLabel} initial={{ y: reduce ? 0 : 32, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: reduce ? 0 : -32, opacity: 0 }} transition={{ duration: reduce ? 0 : 0.25 }}
            className={cn("text-4xl font-semibold tracking-tight sm:text-6xl", current ? "text-primary" : "text-foreground")}>
            {current?.name ?? defaultLabel}
            {current?.role && <span className="mt-1 block text-base font-normal text-muted-foreground">{current.role}</span>}
          </motion.h2>
        </AnimatePresence>
      </div>
      <ul className="mt-6 flex flex-wrap gap-3">
        {members.map((m, i) => (
          <li key={m.name}>
            <button type="button" aria-label={`${m.name}${m.role ? `, ${m.role}` : ""}`} aria-pressed={active === i}
              onMouseEnter={() => setActive(i)} onMouseLeave={() => setActive(null)} onFocus={() => setActive(i)} onBlur={() => setActive(null)}
              onClick={() => setActive(active === i ? null : i)}
              className={cn("block h-20 w-16 overflow-hidden rounded-[var(--radius-media)] border transition-transform duration-300 motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring", active === i ? "-translate-y-1 border-primary" : "border-border")}>
              {m.image ? <img src={m.image} alt="" className={cn("h-full w-full object-cover transition-[filter] duration-300", active === i ? "grayscale-0" : "grayscale")} />
                : <span aria-hidden className="flex h-full w-full items-center justify-center bg-muted text-lg font-semibold text-muted-foreground">{m.initials ?? m.name.slice(0, 2).toUpperCase()}</span>}
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
export default MemberHoverShowcase;
