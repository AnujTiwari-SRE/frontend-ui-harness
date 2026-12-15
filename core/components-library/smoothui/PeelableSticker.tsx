// Smooth UI pattern, re-implemented token-only (MIT, github.com/educlopez/smoothui).
"use client";
import { useState } from "react";
import { cn } from "../../../lib/utils";
export type PeelableStickerItem = { label: string; detail?: string; meta?: string; href?: string };
export type PeelableStickerProps = {
  heading: string;
  description?: string;
  items: PeelableStickerItem[];
  onAction?: (label: string) => void;
  className?: string;
};
/** Sticker that peels on activation. */
export function PeelableSticker({ heading, description, items, onAction, className }: PeelableStickerProps) {
  const [done, setDone] = useState("");
  return (<div className={cn("rounded-xl border border-border bg-card p-5", className)} aria-label={heading}>
    <h2 className="text-lg font-semibold text-foreground">{heading}</h2>
    {description ? <p className="mt-1 text-sm text-muted-foreground">{description}</p> : null}
    <div className="mt-4 flex flex-wrap gap-3">
      {items.map((it, i) => (<button key={it.label} type="button" disabled={it.meta === "disabled"}
        onClick={() => { setDone(it.label); onAction?.(it.label); }}
        className={cn(i === 0 ? "inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-opacity motion-reduce:transition-none hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" : "inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-border bg-card px-4 py-2 text-sm font-medium text-foreground transition-colors motion-reduce:transition-none hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring", "disabled:cursor-not-allowed disabled:opacity-40")}>{it.label}</button>))}
    </div>
    <p aria-live="polite" className="mt-3 text-sm text-muted-foreground">{done ? `${done} selected` : items[0]?.detail ?? ""}</p>
  </div>);
}
export default PeelableSticker;
