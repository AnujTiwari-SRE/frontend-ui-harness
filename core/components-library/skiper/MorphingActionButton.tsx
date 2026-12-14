import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowDownToLine, Check, Copy, QrCode } from "lucide-react";
import { cn } from "../../../lib/utils";

export type MorphingActionButtonProps = { address?: string; onReceive?: () => void; className?: string };

/** Receive button that morphs into an address panel with copy + QR placeholder actions. */
export function MorphingActionButton({ address = "0x0000…0000", onReceive, className }: MorphingActionButtonProps) {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const reduce = useReducedMotion();
  const copy = () => {
    void navigator.clipboard?.writeText(address).then(() => { setCopied(true); window.setTimeout(() => setCopied(false), 1600); }).catch(() => undefined);
  };
  return (
    <motion.div layout transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 320, damping: 32 }}
      className={cn("inline-block overflow-hidden rounded-[var(--radius-card)] border border-border bg-card", className)} style={{ boxShadow: "var(--shadow-md)" }}>
      <AnimatePresence mode="wait" initial={false}>
        {!open ? (
          <motion.button key="closed" type="button" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: reduce ? 0 : 0.15 }}
            onClick={() => { setOpen(true); onReceive?.(); }} aria-expanded={false}
            className="flex items-center gap-2 bg-primary px-5 py-3 font-medium text-primary-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
            <ArrowDownToLine aria-hidden className="h-4 w-4" />Receive
          </motion.button>
        ) : (
          <motion.div key="open" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: reduce ? 0 : 0.15 }} className="w-72 p-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="font-semibold text-foreground">Receive funds</p>
                <p className="mt-1 text-xs text-muted-foreground">Share this address to get paid.</p>
              </div>
              <span aria-hidden className="flex h-12 w-12 items-center justify-center rounded-[var(--radius-control)] bg-muted text-muted-foreground"><QrCode className="h-6 w-6" /></span>
            </div>
            <p className="mt-4 min-w-0 truncate rounded-[var(--radius-control)] bg-surface px-3 py-2 font-mono text-sm text-foreground">{address}</p>
            <div className="mt-3 flex gap-2">
              <button type="button" onClick={copy} className="flex flex-1 items-center justify-center gap-2 rounded-[var(--radius-control)] bg-primary px-3 py-2 text-sm font-medium text-primary-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                {copied ? <Check aria-hidden className="h-4 w-4" /> : <Copy aria-hidden className="h-4 w-4" />}{copied ? "Copied" : "Copy address"}
              </button>
              <button type="button" onClick={() => setOpen(false)} aria-expanded className="rounded-[var(--radius-control)] border border-border px-3 py-2 text-sm text-foreground hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">Done</button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
export default MorphingActionButton;
