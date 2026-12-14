// Vengeance UI pattern, re-implemented token-only (MIT, github.com/Ashutoshx11/VengeanceUI).
"use client";
import type { ReactNode } from "react";
import { cn } from "../../../lib/utils";
export type LiquidOceanProps = { children?: ReactNode; className?: string };
/** Animated ocean wave field: layered drifting wave bands under content. */
export function LiquidOcean({ children, className }: LiquidOceanProps) {
  const wave = (opacity: number, duration: number, delay: number, bottom: string, tone: string) => (
    <div aria-hidden className="v-wave absolute left-0 flex w-[200%]"
      style={{ bottom, opacity, animation: `v-wave-drift ${duration}s linear ${delay}s infinite` }}>
      {[0, 1].map((copy) => (
        <div key={copy} className="h-36 w-1/2 shrink-0"
          style={{ background: tone, borderRadius: "100% 0 0 0 / 100% 0 0 0", clipPath: "ellipse(72% 100% at 50% 115%)" }} />
      ))}
    </div>
  );
  return (
    <div className={cn("relative overflow-hidden rounded-[var(--radius-card)] border border-border bg-gradient-to-b from-surface to-primary-subtle", className)}>
      <style>{`@keyframes v-wave-drift{from{transform:translateX(0)}to{transform:translateX(-50%)}} @keyframes v-wave-bob{0%,100%{transform:translateY(0)}50%{transform:translateY(-8px)}} @media (prefers-reduced-motion: reduce){.v-wave{animation:none!important}}`}</style>
      {wave(0.28, 17, 0, "-3.5rem", "var(--chart-2)")}
      {wave(0.42, 12, -4, "-4.5rem", "var(--primary)")}
      {wave(0.62, 8, -2, "-5.5rem", "var(--primary)")}
      <div className="relative flex min-h-72 flex-col items-center justify-center p-6 pb-24 text-center text-foreground">{children}</div>
    </div>
  );
}
export default LiquidOcean;
