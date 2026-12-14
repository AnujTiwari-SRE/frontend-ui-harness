import { useEffect, useState, type ReactNode } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Menu, X } from "lucide-react";
import { cn } from "../../../lib/utils";

export type OverlayLink = { label: string; href: string; meta?: string };
export type FullscreenMenuOverlayProps = { brand?: ReactNode; links: OverlayLink[]; footer?: ReactNode; className?: string };

export function FullscreenMenuOverlay({ brand = "Menu", links, footer, className }: FullscreenMenuOverlayProps) {
  const [open, setOpen] = useState(false);
  const reduce = useReducedMotion();
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open ]);
  return (
    <div className={cn("relative", className)}>
      <div className="flex items-center justify-between gap-4">
        <span className="font-semibold text-foreground">{brand}</span>
        <button type="button" onClick={() => setOpen((v) => !v)} aria-expanded={open} aria-label={open ? "Close menu" : "Open menu"}
          className="flex items-center gap-2 rounded-full border border-border bg-card px-4 py-2 text-sm text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
          {open ? <X aria-hidden className="h-4 w-4" /> : <Menu aria-hidden className="h-4 w-4" />}{open ? "Close" : "Menu"}
        </button>
      </div>
      <AnimatePresence>
        {open && (
          <motion.nav aria-label="Site" initial={{ opacity: 0, y: reduce ? 0 : -12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: reduce ? 0 : -12 }} transition={{ duration: reduce ? 0 : 0.28 }}
            className="absolute inset-x-0 top-full z-40 mt-3 rounded-[var(--radius-card)] border border-border bg-card/95 p-5 backdrop-blur-[var(--surface-blur)] sm:p-8" style={{ boxShadow: "var(--shadow-xl)" }}>
            <ul className="grid gap-1 sm:grid-cols-2">
              {links.map((link, i) => (
                <motion.li key={link.label} initial={{ opacity: 0, y: reduce ? 0 : 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: reduce ? 0 : 0.05 * i }}>
                  <a href={link.href} onClick={() => setOpen(false)} className="group flex items-baseline justify-between gap-4 rounded-[var(--radius-control)] px-3 py-3 text-2xl font-semibold tracking-tight text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                    {link.label}{link.meta && <span className="text-xs font-normal text-muted-foreground">{link.meta}</span>}
                  </a>
                </motion.li>
              ))}
            </ul>
            {footer && <div className="mt-5 border-t border-border pt-4 text-sm text-muted-foreground">{footer}</div>}
          </motion.nav>
        )}
      </AnimatePresence>
    </div>
  );
}
export default FullscreenMenuOverlay;
