import { useState, type ReactNode } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ChevronDown } from "lucide-react";
import { cn } from "../../../lib/utils";

export type ProductNavItem = { label: string; image?: string; meta?: string; href: string };
export type ExpandableProductNavProps = { brand?: ReactNode; items: ProductNavItem[]; className?: string };

export function ExpandableProductNav({ brand = "Products", items, className }: ExpandableProductNavProps) {
  const [open, setOpen] = useState(false);
  const reduce = useReducedMotion();
  return (
    <div className={cn("overflow-hidden rounded-[var(--radius-card)] border border-border bg-card", className)} style={{ boxShadow: "var(--shadow-sm)" }}>
      <div className="flex items-center justify-between gap-4 px-5 py-3.5">
        <span className="font-semibold text-foreground">{brand}</span>
        <button type="button" onClick={() => setOpen((v) => !v)} aria-expanded={open}
          className="flex items-center gap-1.5 rounded-full border border-border px-3.5 py-1.5 text-sm text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
          Explore
          <ChevronDown aria-hidden className={cn("h-4 w-4 transition-transform duration-300 motion-reduce:transition-none", open && "rotate-180")} />
        </button>
      </div>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }}
            transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 240, damping: 32 }} className="overflow-hidden border-t border-border">
            <ul className="flex gap-4 overflow-x-auto p-5">
              {items.map((item, i) => (
                <motion.li key={item.label} initial={{ opacity: 0, y: reduce ? 0 : 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: reduce ? 0 : i * 0.06 }} className="shrink-0">
                  <a href={item.href} className="group block w-36 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                    <span className="block overflow-hidden rounded-[var(--radius-media)] border border-border bg-surface">
                      {item.image
                        ? <img src={item.image} alt="" className="aspect-square w-full object-cover transition-transform duration-300 group-hover:scale-105 motion-reduce:transition-none" />
                        : <span aria-hidden className="flex aspect-square items-center justify-center text-2xl font-semibold text-muted-foreground">{item.label.slice(0, 1)}</span>}
                    </span>
                    <span className="mt-2 block text-sm font-medium text-foreground">{item.label}</span>
                    {item.meta && <span className="block text-xs text-muted-foreground">{item.meta}</span>}
                  </a>
                </motion.li>
              ))}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
export default ExpandableProductNav;
