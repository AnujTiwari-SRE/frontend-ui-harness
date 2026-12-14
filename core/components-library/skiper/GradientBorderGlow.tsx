import { useState, type ReactNode } from "react";
import { cn } from "../../../lib/utils";

export type GradientBorderGlowProps = { children?: ReactNode; active?: boolean; className?: string };

/** Card wrapped in an animated multi-hue gradient border (chart tokens), toggled on click. */
export function GradientBorderGlow({ children, active, className }: GradientBorderGlowProps) {
  const [internal, setInternal] = useState(false);
  const isActive = active ?? internal;
  return (
    <div className={cn("relative rounded-[var(--radius-card)] p-[2px]", className)}>
      <style>{`@keyframes glow-spin { to { transform: rotate(360deg); } } @media (prefers-reduced-motion: reduce) { .glow-layer { animation: none !important; } }`}</style>
      <span aria-hidden className="glow-layer absolute -inset-10 rounded-[inherit] transition-opacity duration-500"
        style={{
          opacity: isActive ? 1 : 0.25,
          background: "conic-gradient(from 0deg, var(--chart-1), var(--chart-2), var(--chart-3), var(--chart-5), var(--chart-1))",
          animation: isActive ? "glow-spin 6s linear infinite" : undefined,
        }} />
      <div className="relative overflow-hidden rounded-[calc(var(--radius-card)-2px)] bg-card">
        {children}
        {active === undefined && (
          <button type="button" onClick={() => setInternal((v) => !v)} aria-pressed={isActive}
            className="absolute right-3 top-3 rounded-full border border-border bg-card/90 px-3 py-1 text-xs text-foreground backdrop-blur-[var(--surface-blur)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
            {isActive ? "Glow on" : "Glow off"}
          </button>
        )}
      </div>
    </div>
  );
}
export default GradientBorderGlow;
