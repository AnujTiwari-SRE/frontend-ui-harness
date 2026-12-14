// Vengeance UI pattern, re-implemented token-only (MIT, github.com/Ashutoshx11/VengeanceUI).
"use client";
import type { ReactNode } from "react";
import { cn } from "../../../lib/utils";
export type FluidMorphBgProps = { children?: ReactNode; className?: string };
/** Organic fluid shapes morphing behind content (border-radius blob animation). */
export function FluidMorphBg({ children, className }: FluidMorphBgProps) {
  return (
    <div className={cn("relative isolate overflow-hidden rounded-[var(--radius-card)] border border-border bg-surface", className)}>
      <style>{`@keyframes v-morph-a{0%,100%{border-radius:42% 58% 63% 37%/45% 42% 58% 55%;transform:rotate(0deg) scale(1)}33%{border-radius:63% 37% 42% 58%/38% 63% 37% 62%;transform:rotate(40deg) scale(1.12)}66%{border-radius:37% 63% 58% 42%/60% 38% 62% 40%;transform:rotate(-30deg) scale(0.94)}} @keyframes v-morph-b{0%,100%{border-radius:58% 42% 37% 63%/42% 58% 45% 55%;transform:rotate(0deg)}50%{border-radius:40% 60% 65% 35%/58% 40% 60% 42%;transform:rotate(-50deg) scale(1.15)}} @media (prefers-reduced-motion: reduce){.v-blob{animation:none!important}}`}</style>
      <div aria-hidden className="v-blob absolute -left-16 -top-20 h-72 w-72 bg-primary/35 blur-2xl"
        style={{ animation: "v-morph-a 16s ease-in-out infinite" }} />
      <div aria-hidden className="v-blob absolute -bottom-24 -right-12 h-80 w-80 bg-accent/70 blur-2xl"
        style={{ animation: "v-morph-b 20s ease-in-out infinite" }} />
      <div aria-hidden className="v-blob absolute left-1/3 top-1/2 h-52 w-52 bg-chart-2/25 blur-2xl"
        style={{ animation: "v-morph-a 24s ease-in-out infinite reverse" }} />
      <div className="relative p-6">{children}</div>
    </div>
  );
}
export default FluidMorphBg;
