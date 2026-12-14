// Vengeance UI pattern, re-implemented token-only (MIT, github.com/Ashutoshx11/VengeanceUI).
"use client";
import type { ReactNode } from "react";
import { cn } from "../../../lib/utils";
export type LightLinesProps = { children?: ReactNode; lines?: number; className?: string };
/** Animated flowing light lines streaming across a dark field. */
export function LightLines({ children, lines = 9, className }: LightLinesProps) {
  return (
    <div className={cn("relative overflow-hidden rounded-[var(--radius-card)] border border-border bg-foreground", className)}>
      <style>{`@keyframes v-light-line{0%{transform:translateX(-130%) skewX(-18deg);opacity:0}18%{opacity:1}82%{opacity:1}100%{transform:translateX(240%) skewX(-18deg);opacity:0}} @media (prefers-reduced-motion: reduce){.v-light-line{animation:none!important;opacity:0.35!important}}`}</style>
      <div aria-hidden className="absolute inset-0">
        {Array.from({ length: lines }, (_, i) => (
          <span key={i} className="v-light-line absolute left-0 h-[2px] w-2/5 rounded-full"
            style={{
              top: `${8 + (i * 84) / Math.max(lines - 1, 1)}%`,
              background: `linear-gradient(90deg, transparent, ${i % 3 === 1 ? "var(--accent)" : "var(--primary)"}, transparent)`,
              boxShadow: "0 0 14px 1px var(--primary)",
              animation: `v-light-line ${3.4 + (i % 4) * 0.9}s ease-in-out ${i * 0.55}s infinite`,
            }} />
        ))}
      </div>
      <div className="relative flex min-h-64 items-center justify-center p-6 text-center text-background">{children}</div>
    </div>
  );
}
export default LightLines;
