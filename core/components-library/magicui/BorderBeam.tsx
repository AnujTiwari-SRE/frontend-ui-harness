import type { ReactNode } from "react";
import { cn } from "../../../lib/utils";

export type BorderBeamProps = { children?: ReactNode; className?: string; duration?: number; size?: number };

export function BorderBeam({ children, className, duration = 7, size = 140 }: BorderBeamProps) {
  return (
    <div className={cn("relative overflow-hidden rounded-[var(--radius-card)] border border-border bg-card p-px", className)}>
      <style>{`@keyframes beam-rotate { from { transform: rotate(0deg); } to { transform: rotate(360deg); } } @media (prefers-reduced-motion: reduce) { .beam-layer { animation: none !important; } }`}</style>
      <div aria-hidden="true" className="beam-layer pointer-events-none absolute left-1/2 top-1/2" style={{ width: "220%", aspectRatio: "1", transform: "translate(-50%, -50%)", animation: `beam-rotate ${duration}s linear infinite`, background: `conic-gradient(from 0deg, transparent 0deg, var(--primary) ${size / 4}deg, var(--chart-2) ${size / 2}deg, transparent ${size}deg)` }} />
      <div className="relative rounded-[calc(var(--radius-card)-1px)] bg-card">{children}</div>
    </div>
  );
}
export default BorderBeam;
