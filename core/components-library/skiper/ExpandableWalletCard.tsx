import { useEffect, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { MoreHorizontal, X } from "lucide-react";
import { cn } from "../../../lib/utils";

export type WalletAccount = { label: string; balance: string; detail?: ReactNode };
export type ExpandableWalletCardProps = { owner: string; total: string; accounts: WalletAccount[]; className?: string };

export function ExpandableWalletCard({ owner, total, accounts, className }: ExpandableWalletCardProps) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false); };
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => { document.removeEventListener("pointerdown", onDown); document.removeEventListener("keydown", onKey); };
  }, [open ]);
  return (
    <motion.section ref={ref} layout transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 300, damping: 32 }} aria-label={`${owner} wallet`}
      className={cn("w-full max-w-sm rounded-[var(--radius-card)] border border-border bg-card p-5", className)} style={{ boxShadow: "var(--shadow-md)" }}>
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm text-muted-foreground">{owner}</p>
          <p className="mt-1 text-3xl font-semibold tracking-tight text-foreground">{total}</p>
        </div>
        <button type="button" onClick={() => setOpen((v) => !v)} aria-expanded={open} aria-label={open ? "Collapse accounts" : "Expand accounts"}
          className="rounded-full border border-border p-2 text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
          {open ? <X aria-hidden className="h-4 w-4" /> : <MoreHorizontal aria-hidden className="h-4 w-4" />}
        </button>
      </div>
      <AnimatePresence initial={false}>
        {open && (
          <motion.ul initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: reduce ? 0 : 0.3 }} className="overflow-hidden">
            {accounts.map((a, i) => (
              <motion.li key={a.label} initial={{ opacity: 0, y: reduce ? 0 : 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: reduce ? 0 : i * 0.05 }}
                className="mt-3 flex items-center justify-between gap-4 rounded-[var(--radius-control)] bg-surface px-4 py-3">
                <span className="min-w-0"><span className="block min-w-0 truncate text-sm font-medium text-foreground">{a.label}</span>{a.detail && <span className="block text-xs text-muted-foreground">{a.detail}</span>}</span>
                <span className="shrink-0 text-sm font-medium text-foreground">{a.balance}</span>
              </motion.li>
            ))}
          </motion.ul>
        )}
      </AnimatePresence>
    </motion.section>
  );
}
export default ExpandableWalletCard;
