import { useState, type ReactNode } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { cn } from "../../../lib/utils";

export type IconMenuItem = { label: string; icon: ReactNode; href: string; shortcut?: string };
export type IconMenuTooltipsProps = { items: IconMenuItem[]; orientation?: "horizontal" | "vertical"; className?: string };

export function IconMenuTooltips({ items, orientation = "horizontal", className }: IconMenuTooltipsProps) {
  const [active, setActive] = useState<number | null>(null);
  const reduce = useReducedMotion();
  const vertical = orientation === "vertical";
  return (
    <nav aria-label="Icon menu" className={cn("relative inline-flex gap-1 rounded-full border border-border bg-card p-1.5", vertical && "flex-col rounded-[var(--radius-card)]", className)} style={{ boxShadow: "var(--shadow-sm)" }}
      onMouseLeave={() => setActive(null)}>
      {items.map((item, i) => (
        <span key={item.label} className="relative">
          <a href={item.href} aria-label={item.label} onMouseEnter={() => setActive(i)} onFocus={() => setActive(i)} onBlur={() => setActive(null)}
            className={cn("flex h-10 w-10 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring", active === i && "bg-muted text-foreground")}>
            {item.icon}
          </a>
          <AnimatePresence>
            {active === i && (
              <motion.span role="tooltip" initial={{ opacity: 0, scale: reduce ? 1 : 0.9, x: vertical ? (reduce ? 0 : -6) : "-50%", y: vertical ? "-50%" : (reduce ? 0 : 6) }}
                animate={{ opacity: 1, scale: 1, x: vertical ? 0 : "-50%", y: vertical ? "-50%" : 0 }} exit={{ opacity: 0, scale: reduce ? 1 : 0.9 }}
                transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 420, damping: 28 }}
                className={cn("pointer-events-none absolute z-20 flex items-center gap-2 whitespace-nowrap rounded-[var(--radius-control)] bg-foreground px-2.5 py-1.5 text-xs font-medium text-background",
                  vertical ? "left-full top-1/2 ml-3" : "left-1/2 top-full mt-3")} style={{ boxShadow: "var(--shadow-md)" }}>
                {item.label}
                {item.shortcut && <kbd className="rounded bg-background/20 px-1.5 py-0.5 font-mono text-[10px]">{item.shortcut}</kbd>}
              </motion.span>
            )}
          </AnimatePresence>
        </span>
      ))}
    </nav>
  );
}
export default IconMenuTooltips;
