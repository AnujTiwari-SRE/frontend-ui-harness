import { useId, useState, type ReactNode } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { cn } from "../../../lib/utils";

export type ArrowTooltipProps = { label: string; side?: "top" | "bottom" | "left" | "right"; children: ReactNode; className?: string };

const POSITION: Record<NonNullable<ArrowTooltipProps["side"]>, string> = {
  top: "bottom-full left-1/2 mb-2 -translate-x-1/2",
  bottom: "left-1/2 top-full mt-2 -translate-x-1/2",
  left: "right-full top-1/2 mr-2 -translate-y-1/2",
  right: "left-full top-1/2 ml-2 -translate-y-1/2",
};
const ARROW: Record<NonNullable<ArrowTooltipProps["side"]>, string> = {
  top: "left-1/2 top-full -translate-x-1/2 -translate-y-1/2 border-b border-r",
  bottom: "bottom-full left-1/2 -translate-x-1/2 translate-y-1/2 border-l border-t",
  left: "left-full top-1/2 -translate-x-1/2 -translate-y-1/2 border-r border-t",
  right: "right-full top-1/2 translate-x-1/2 -translate-y-1/2 border-b border-l",
};

export function ArrowTooltip({ label, side = "top", children, className }: ArrowTooltipProps) {
  const [open, setOpen] = useState(false);
  const id = useId();
  const reduce = useReducedMotion();
  return (
    <span className={cn("relative inline-flex", className)} onMouseEnter={() => setOpen(true)} onMouseLeave={() => setOpen(false)}
      onFocus={() => setOpen(true)} onBlur={() => setOpen(false)}>
      <span aria-describedby={open ? id : undefined} className="inline-flex">{children}</span>
      <AnimatePresence>
        {open && (
          <motion.span id={id} role="tooltip" initial={{ opacity: 0, scale: reduce ? 1 : 0.92 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: reduce ? 1 : 0.92 }}
            transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 460, damping: 30 }}
            className={cn("pointer-events-none absolute z-30 whitespace-nowrap rounded-[var(--radius-control)] border border-border bg-popover px-2.5 py-1.5 text-xs font-medium text-popover-foreground", POSITION[side])}
            style={{ boxShadow: "var(--shadow-md)" }}>
            {label}
            <span aria-hidden className={cn("absolute h-2 w-2 rotate-45 border-border bg-popover", ARROW[side])} />
          </motion.span>
        )}
      </AnimatePresence>
    </span>
  );
}
export default ArrowTooltip;
