// Micro-interaction, original for this kit (Apache-2.0). Motion ownership (Blueprint 34): rAF (progress) + CSS (colour) owns this element; no second engine.
// Timing spec: hold 1200ms linear progress (deliberate, not a duration token); cancel unwind var(--duration-fast) 150ms var(--ease-out). Reduced motion: hold still required (it is the confirmation, not decoration); progress updates with no easing.
"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "../../../lib/utils";
export const HOLD_TO_CONFIRM_DELETE_MOTION = { owner: "raf", durationMs: 1200, durationToken: "hold-1200ms", easingToken: "linear", spring: null, reducedMotion: "hold kept, progress un-eased" } as const;
export type HoldToConfirmDeleteProps = { label?: string; holdMs?: number; disabled?: boolean; onConfirm: () => void; className?: string };
/** Destructive action gated by a sustained press. Release, pointer-leave or key-up cancels; a tap never deletes. */
export function HoldToConfirmDelete({ label = "Hold to delete", holdMs = 1200, disabled, onConfirm, className }: HoldToConfirmDeleteProps) {
  const [progress, setProgress] = useState(0);
  const [announce, setAnnounce] = useState("");
  const raf = useRef(0); const start = useRef(0); const done = useRef(false);
  const cancel = () => { cancelAnimationFrame(raf.current); if (!done.current && progress > 0) setAnnounce("Delete cancelled."); setProgress(0); };
  const begin = () => {
    if (disabled || done.current) return;
    setAnnounce("Keep holding to confirm delete. Release to cancel.");
    start.current = performance.now();
    const tick = (now: number) => {
      const p = Math.min(1, (now - start.current) / holdMs);
      setProgress(p);
      if (p >= 1) { done.current = true; setAnnounce("Deleted."); onConfirm(); return; }
      raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
  };
  useEffect(() => () => cancelAnimationFrame(raf.current), []);
  return (
    <>
      <button type="button" disabled={disabled} aria-describedby="hold-delete-hint"
        onPointerDown={begin} onPointerUp={cancel} onPointerLeave={cancel} onContextMenu={(e) => e.preventDefault()}
        onKeyDown={(e) => { if ((e.key === " " || e.key === "Enter") && !e.repeat) { e.preventDefault(); begin(); } }}
        onKeyUp={(e) => { if (e.key === " " || e.key === "Enter") cancel(); }} onBlur={cancel}
        className={cn("relative min-h-11 touch-none select-none overflow-hidden rounded-[var(--radius-control)] border border-destructive-border bg-destructive-subtle px-5 py-2.5 text-sm font-semibold text-destructive transition-colors duration-[var(--duration-fast)] hover:bg-destructive-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 motion-reduce:transition-none", className)}>
        <span aria-hidden className="absolute inset-0 origin-left bg-destructive opacity-25" style={{ transform: `scaleX(${progress})` }} />
        <span className="relative">{progress > 0 && progress < 1 ? "Keep holding…" : label}</span>
      </button>
      <span id="hold-delete-hint" className="sr-only">Press and hold for {Math.round(holdMs / 100) / 10} seconds to confirm. Release to cancel.</span>
      <span aria-live="polite" className="sr-only">{announce}</span>
    </>);
}
export default HoldToConfirmDelete;
