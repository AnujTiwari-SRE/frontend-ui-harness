// Smooth UI pattern, re-implemented token-only (MIT, github.com/educlopez/smoothui).
"use client";
import { useId, useState } from "react";
import { cn } from "../../../lib/utils";
export type AiApprovalFlowItem = { label: string; detail?: string; meta?: string; href?: string };
export type AiApprovalFlowProps = {
  heading: string;
  description?: string;
  items: AiApprovalFlowItem[];
  triggerLabel?: string;
  confirmLabel?: string;
  onConfirm?: () => void;
  className?: string;
};
/** Approval flow template gating AI actions behind human review. */
export function AiApprovalFlow({ heading, description, items = [], triggerLabel = "Start review", confirmLabel = "Confirm", onConfirm, className }: AiApprovalFlowProps) {
  const [open, setOpen] = useState(false); const base = useId();
  return (<div className={cn("rounded-xl border border-border bg-card p-5", className)} aria-label={heading}>
    <h2 className="text-lg font-semibold text-foreground">{heading}</h2>
    {description ? <p className="mt-1 text-sm text-muted-foreground">{description}</p> : null}
    <button type="button" aria-haspopup="dialog" aria-expanded={open} onClick={() => setOpen(true)} className="mt-4 inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">{triggerLabel}</button>
    {open ? <div className="fixed inset-0 z-20 flex items-end justify-center bg-foreground/40 p-4 sm:items-center" role="presentation" onClick={() => setOpen(false)}>
      <div role="dialog" aria-modal="true" aria-labelledby={`${base}-title`} className="w-full max-w-md rounded-xl border border-border bg-card p-6 shadow-md"
        onClick={(e) => e.stopPropagation()} onKeyDown={(e) => { if (e.key === "Escape") setOpen(false); }}>
        <h3 id={`${base}-title`} className="text-lg font-semibold text-foreground">{heading}</h3>
        {description ? <p className="mt-1 text-sm text-muted-foreground">{description}</p> : null}
        <ul className="mt-4 space-y-2">{items.map((it) => (<li key={it.label} className="flex justify-between gap-4 text-sm">
          <span className="text-muted-foreground">{it.label}</span><span className="font-medium tabular-nums text-foreground">{it.meta ?? it.detail}</span></li>))}</ul>
        <div className="mt-6 flex flex-wrap justify-end gap-2">
          <button type="button" onClick={() => setOpen(false)} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-border bg-card px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">Cancel</button>
          <button type="button" autoFocus onClick={() => { setOpen(false); onConfirm?.(); }} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">{confirmLabel}</button>
        </div></div></div> : null}
  </div>);
}
export default AiApprovalFlow;
