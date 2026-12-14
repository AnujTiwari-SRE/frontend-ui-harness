import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ChevronDown } from "lucide-react";
import { cn } from "../../../lib/utils";

export type FeatureItem = { title: string; body: string; image?: string };
export type FeatureShowcaseBlockProps = { heading: string; features: FeatureItem[]; finishes?: { name: string; token: string }[]; className?: string };

export function FeatureShowcaseBlock({ heading, features, finishes = [], className }: FeatureShowcaseBlockProps) {
  const [active, setActive] = useState(0);
  const [finish, setFinish] = useState(0);
  const reduce = useReducedMotion();
  const current = features[active];
  return (
    <section aria-label={heading} className={cn("rounded-[var(--radius-card)] border border-border bg-card p-5 sm:p-8", className)}>
      <h2 className="text-3xl font-semibold tracking-tight text-foreground">{heading}</h2>
      {finishes.length > 0 && (
        <div className="mt-4 flex items-center gap-3">
          <span className="text-sm text-muted-foreground">Finish: <span className="font-medium text-foreground">{finishes[finish]?.name}</span></span>
          <span className="flex gap-2" role="radiogroup" aria-label="Finish">
            {finishes.map((f, i) => (
              <button key={f.name} type="button" role="radio" aria-checked={finish === i} aria-label={f.name} onClick={() => setFinish(i)}
                className={cn("h-7 w-7 rounded-full border transition-transform hover:scale-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring", finish === i ? "border-primary ring-2 ring-ring ring-offset-2 ring-offset-card" : "border-border")}
                style={{ background: `var(${f.token})` }} />
            ))}
          </span>
        </div>
      )}
      <div className="mt-6 grid gap-6 md:grid-cols-2">
        <div className="relative min-h-64 overflow-hidden rounded-[var(--radius-media)] border border-border bg-surface">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={active} initial={{ opacity: 0, scale: reduce ? 1 : 1.05 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: reduce ? 0 : 0.35 }} className="absolute inset-0">
              {current?.image
                ? <img src={current.image} alt={current.title} className="h-full w-full object-cover" />
                : <span aria-hidden className="flex h-full items-center justify-center text-6xl font-semibold text-muted-foreground/40">{current?.title.slice(0, 1)}</span>}
            </motion.div>
          </AnimatePresence>
          {finishes[finish] && <span aria-hidden className="absolute inset-x-0 bottom-0 h-2" style={{ background: `var(${finishes[finish].token})` }} />}
        </div>
        <ul className="divide-y divide-border">
          {features.map((feature, i) => {
            const isActive = active === i;
            return (
              <li key={feature.title}>
                <button type="button" aria-expanded={isActive} onClick={() => setActive(i)} onMouseEnter={() => setActive(i)}
                  className="flex w-full items-center justify-between gap-4 py-4 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                  <span className={cn("font-medium transition-colors", isActive ? "text-foreground" : "text-muted-foreground")}>{feature.title}</span>
                  <ChevronDown aria-hidden className={cn("h-4 w-4 shrink-0 text-muted-foreground transition-transform duration-300 motion-reduce:transition-none", isActive && "rotate-180")} />
                </button>
                <AnimatePresence initial={false}>
                  {isActive && (
                    <motion.p initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: reduce ? 0 : 0.3 }}
                      className="overflow-hidden pb-4 text-sm leading-6 text-muted-foreground">{feature.body}</motion.p>
                  )}
                </AnimatePresence>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
export default FeatureShowcaseBlock;
