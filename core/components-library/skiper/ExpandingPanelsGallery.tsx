import { useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { cn } from "../../../lib/utils";

export type PanelItem = { title: string; meta?: string; image?: string };
export type ExpandingPanelsGalleryProps = { items: PanelItem[]; orientation?: "horizontal" | "vertical"; className?: string };

export function ExpandingPanelsGallery({ items, orientation = "horizontal", className }: ExpandingPanelsGalleryProps) {
  const [active, setActive] = useState(0);
  const reduce = useReducedMotion();
  const vertical = orientation === "vertical";
  return (
    <div className={cn("flex gap-2", vertical ? "h-[32rem] flex-col" : "h-96 flex-row", className)} role="group" aria-label="Expanding gallery">
      {items.map((item, i) => {
        const isActive = active === i;
        return (
          <motion.button key={item.title} type="button" aria-expanded={isActive} aria-label={item.title}
            onMouseEnter={() => setActive(i)} onFocus={() => setActive(i)} onClick={() => setActive(i)}
            animate={{ flexGrow: isActive ? 5 : 1 }} transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 220, damping: 30 }}
            className="group relative min-h-0 min-w-0 flex-1 overflow-hidden rounded-[var(--radius-card)] border border-border bg-card text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
            {item.image && <img src={item.image} alt="" className={cn("absolute inset-0 h-full w-full object-cover transition-[filter] duration-300", isActive ? "grayscale-0" : "grayscale")} />}
            <span aria-hidden className="absolute inset-0" style={{ background: "linear-gradient(to top, var(--foreground), transparent 55%)", opacity: isActive ? 0.72 : 0.45 }} />
            <span className={cn("absolute bottom-0 left-0 p-4 text-background transition-opacity duration-300", isActive ? "opacity-100" : "opacity-0 sm:opacity-70")}>
              <span className={cn("block font-semibold", !isActive && !vertical && "sm:[writing-mode:vertical-rl]")}>{item.title}</span>
              {isActive && item.meta && <span className="mt-1 block text-sm opacity-80">{item.meta}</span>}
            </span>
          </motion.button>
        );
      })}
    </div>
  );
}
export default ExpandingPanelsGallery;
