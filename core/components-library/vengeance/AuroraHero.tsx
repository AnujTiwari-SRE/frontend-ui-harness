// Vengeance UI pattern, re-implemented token-only (MIT, github.com/Ashutoshx11/VengeanceUI).
"use client";
import { useState, type ReactNode } from "react";
import { cn } from "../../../lib/utils";
export type AuroraHeroProps = { title?: ReactNode; subtitle?: ReactNode; actions?: ReactNode; className?: string };
/** Fluted-glass aurora hero: drifting token-coloured light bands behind frosted flutes,
    with a switch that calms or wakes the aurora. */
export function AuroraHero({ title = "Light, in motion", subtitle = "An aurora hero with fluted glass and a calm switch.", actions, className }: AuroraHeroProps) {
  const [calm, setCalm] = useState(false);
  return (
    <section className={cn("relative isolate overflow-hidden rounded-[var(--radius-card)] border border-border bg-foreground px-6 py-16 text-center text-background shadow-md", className)}>
      <style>{`@keyframes v-aurora-a{0%,100%{transform:translate(-12%,-6%) rotate(-8deg) scale(1)}50%{transform:translate(10%,8%) rotate(6deg) scale(1.18)}} @keyframes v-aurora-b{0%,100%{transform:translate(14%,10%) rotate(10deg) scale(1.1)}50%{transform:translate(-10%,-8%) rotate(-6deg) scale(0.95)}} @media (prefers-reduced-motion: reduce){.v-aurora-band{animation:none!important}}`}</style>
      <div aria-hidden className="v-aurora-band absolute -inset-x-1/4 -top-1/2 h-[130%] rounded-full blur-3xl transition-opacity duration-700"
        style={{ background: "linear-gradient(100deg, transparent 10%, var(--primary) 38%, var(--accent) 58%, transparent 88%)", opacity: calm ? 0.18 : 0.65, animation: calm ? "none" : "v-aurora-a 14s ease-in-out infinite" }} />
      <div aria-hidden className="v-aurora-band absolute -inset-x-1/4 top-1/3 h-[110%] rounded-full blur-3xl transition-opacity duration-700"
        style={{ background: "linear-gradient(80deg, transparent 14%, var(--chart-2) 42%, var(--primary) 66%, transparent 90%)", opacity: calm ? 0.1 : 0.45, animation: calm ? "none" : "v-aurora-b 18s ease-in-out infinite" }} />
      <div aria-hidden className="absolute inset-0 backdrop-blur-[1px]"
        style={{ backgroundImage: "repeating-linear-gradient(90deg, transparent 0 34px, color-mix(in oklch, var(--background) 14%, transparent) 34px 36px)" }} />
      <div className="relative mx-auto max-w-2xl">
        <h2 className="text-4xl font-semibold leading-tight tracking-tight">{title}</h2>
        {subtitle ? <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-background/75">{subtitle}</p> : null}
        {actions ? <div className="mt-7 flex flex-wrap items-center justify-center gap-3">{actions}</div> : null}
        <button type="button" role="switch" aria-checked={!calm} onClick={() => setCalm((c) => !c)}
          aria-label="Aurora motion"
          className="mt-9 inline-flex items-center gap-2.5 rounded-full border border-background/25 bg-background/10 px-3.5 py-1.5 text-xs font-medium text-background backdrop-blur outline-none transition-colors hover:bg-background/20 focus-visible:ring-2 focus-visible:ring-ring">
          <span aria-hidden className={cn("relative h-5 w-9 rounded-full transition-colors duration-300", calm ? "bg-background/25" : "bg-primary")}>
            <span className={cn("absolute left-0.5 top-0.5 h-4 w-4 rounded-full bg-background shadow-sm transition-transform duration-300 motion-reduce:transition-none", calm ? "translate-x-0" : "translate-x-4")} />
          </span>
          {calm ? "Aurora calmed" : "Aurora live"}
        </button>
      </div>
    </section>
  );
}
export default AuroraHero;
