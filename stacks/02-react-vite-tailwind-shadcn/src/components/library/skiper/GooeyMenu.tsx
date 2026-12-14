import { useState, type ReactNode } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Triangle } from "lucide-react";
import { cn } from "../../../lib/utils";

export type GooeyMenuProps = { label?: string; children?: ReactNode; className?: string };

/** Logo mark whose tooltip panel stretches out with a gooey-feeling spring. */
export function GooeyMenu({ label = "Framework", children, className }: GooeyMenuProps) {
  const [open, setOpen] = useState(false);
  const reduce = useReducedMotion();
  return (
    <div className={cn("relative inline-block", className)} onMouseEnter={() => setOpen(true)} onMouseLeave={() => setOpen(false)}>
      <button type="button" aria-expanded={open} aria-label={`${label} details`} onClick={() => setOpen((v) => !v)} onFocus={() => setOpen(true)} onBlur={() => setOpen(false)}
        className="flex h-11 w-11 items-center justify-center rounded-full bg-foreground text-background transition-transform hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
        <Triangle aria-hidden className="h-5 w-5 fill-current" />
      </button>
      <AnimatePresence>
        {open && (
          <motion.div role="tooltip" initial={{ opacity: 0, scale: reduce ? 1 : 0.6, y: reduce ? 0 : -8, borderRadius: 999 }} animate={{ opacity: 1, scale: 1, y: 0, borderRadius: 16 }} exit={{ opacity: 0, scale: reduce ? 1 : 0.6, y: reduce ? 0 : -8 }}
            transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 260, damping: 20 }}
            className="absolute left-1/2 top-full z-30 mt-2 w-64 origin-top -translate-x-1/2 border border-border bg-popover p-4 text-popover-foreground" style={{ boxShadow: "var(--shadow-lg)" }}>
            <p className="text-xs font-medium uppercase tracking-widest text-muted-foreground">{label}</p>
            <div className="mt-1.5 text-sm leading-6">{children ?? "Hover panel with a liquid spring entrance."}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
export default GooeyMenu;
