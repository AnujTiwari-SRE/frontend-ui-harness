// Motion core pattern, re-implemented token-only (MIT, github.com/motiondivision/motion; Motion+ omitted).
"use client";
import { useEffect, useId, useRef, useState } from "react";
import { cn } from "../../../lib/utils";
export type ScrollProgressBarProps = { label?: string; className?: string };
/** Reading progress bar driven by scroll position. */
export function ScrollProgressBar({ label = "Reading progress", className }: ScrollProgressBarProps) {
  const [p, setP] = useState(0);
  useEffect(() => { const on = () => { const el = document.documentElement;
    const max = el.scrollHeight - el.clientHeight; setP(max > 0 ? Math.min(1, el.scrollTop / max) : 0); };
    on(); addEventListener("scroll", on, { passive: true }); return () => removeEventListener("scroll", on); }, []);
  return (<div role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(p * 100)}
    className={cn("fixed inset-x-0 top-0 z-40 h-1 bg-muted", className)}>
    <div className="h-full origin-left bg-primary" style={{ transform: `scaleX(${p})` }} /></div>);
}
export default ScrollProgressBar;
