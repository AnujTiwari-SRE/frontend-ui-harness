import { useState, type ReactNode } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Menu, X } from "lucide-react";
import { cn } from "../../../lib/utils";

export type MegaMenuItem = { label: string; href: string; columns?: { heading: string; links: { label: string; href: string; meta?: string }[] }[] };
export type MegaMenuNavbarProps = { brand?: ReactNode; items: MegaMenuItem[]; action?: ReactNode; className?: string };

export function MegaMenuNavbar({ brand = "Brand", items, action, className }: MegaMenuNavbarProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const reduce = useReducedMotion();
  const openItem = openIndex === null ? null : items[openIndex];
  return (
    <header className={cn("relative border-b border-border bg-background/90 backdrop-blur-[var(--surface-blur)]", className)} onMouseLeave={() => setOpenIndex(null)}>
      <div className="mx-auto flex h-14 max-w-6xl items-center gap-6 px-4 sm:px-6">
        <span className="font-semibold text-foreground">{brand}</span>
        <nav aria-label="Primary" className="hidden items-center gap-1 md:flex">
          {items.map((item, i) => (
            <a key={item.label} href={item.href} aria-expanded={item.columns ? openIndex === i : undefined}
              onMouseEnter={() => setOpenIndex(item.columns ? i : null)} onFocus={() => setOpenIndex(item.columns ? i : null)}
              className="rounded-full px-3 py-1.5 text-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
              {item.label}
            </a>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-2">
          {action}
          <button type="button" className="rounded-full p-2 text-foreground hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring md:hidden"
            aria-expanded={mobileOpen} aria-label={mobileOpen ? "Close menu" : "Open menu"} onClick={() => setMobileOpen((v) => !v)}>
            {mobileOpen ? <X aria-hidden className="h-5 w-5" /> : <Menu aria-hidden className="h-5 w-5" />}
          </button>
        </div>
      </div>
      <AnimatePresence>
        {openItem?.columns && (
          <motion.div initial={{ opacity: 0, y: reduce ? 0 : -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: reduce ? 0 : -8 }} transition={{ duration: reduce ? 0 : 0.2 }}
            className="absolute inset-x-0 top-full z-40 hidden border-b border-border bg-card md:block" style={{ boxShadow: "var(--shadow-lg)" }}>
            <div className="mx-auto grid max-w-6xl gap-8 px-6 py-8" style={{ gridTemplateColumns: `repeat(${openItem.columns.length}, minmax(0,1fr))` }}>
              {openItem.columns.map((col, ci) => (
                <div key={col.heading}>
                  <p className="text-xs font-medium uppercase tracking-widest text-muted-foreground">{col.heading}</p>
                  <ul className="mt-3 space-y-1">
                    {col.links.map((link, li) => (
                      <motion.li key={link.label} initial={{ opacity: 0, y: reduce ? 0 : 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: reduce ? 0 : (ci * col.links.length + li) * 0.03 }}>
                        <a href={link.href} className="block rounded-[var(--radius-control)] px-2 py-1.5 text-sm font-medium text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                          {link.label}{link.meta && <span className="block text-xs font-normal text-muted-foreground">{link.meta}</span>}
                        </a>
                      </motion.li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      {mobileOpen && (
        <nav aria-label="Mobile" className="border-t border-border px-4 py-3 md:hidden">
          {items.map((item) => (
            <a key={item.label} href={item.href} onClick={() => setMobileOpen(false)} className="block rounded-[var(--radius-control)] px-3 py-2.5 font-medium text-foreground hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">{item.label}</a>
          ))}
        </nav>
      )}
    </header>
  );
}
export default MegaMenuNavbar;
