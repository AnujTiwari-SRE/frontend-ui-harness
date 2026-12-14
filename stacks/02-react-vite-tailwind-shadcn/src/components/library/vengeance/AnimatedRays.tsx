// Vengeance UI pattern, re-implemented token-only (MIT, github.com/Ashutoshx11/VengeanceUI).
"use client";
import type { ReactNode } from "react";
import { cn } from "../../../lib/utils";
export type AnimatedRaysProps = { title?: ReactNode; subtitle?: ReactNode; actions?: ReactNode; className?: string };
/** Hero with slowly rotating light rays fanning from behind the heading. */
export function AnimatedRays({ title = "Shine a light on it", subtitle, actions, className }: AnimatedRaysProps) {
  return (
    <section className={cn("relative isolate overflow-hidden rounded-[var(--radius-card)] border border-border bg-background px-6 py-16 text-center shadow-sm", className)}>
      <style>{`@keyframes v-rays{from{transform:translate(-50%,-50%) rotate(0deg)}to{transform:translate(-50%,-50%) rotate(360deg)}} @media (prefers-reduced-motion: reduce){.v-rays{animation:none!important}}`}</style>
      <div aria-hidden className="v-rays absolute left-1/2 top-1/2 -z-0 h-[160vmax] w-[160vmax] rounded-full opacity-60"
        style={{ background: "repeating-conic-gradient(from 0deg, var(--primary-subtle) 0deg 7deg, transparent 7deg 16deg)",
          maskImage: "radial-gradient(circle, var(--foreground) 0%, transparent 62%)",
          animation: "v-rays 70s linear infinite" }} />
      <div aria-hidden className="absolute left-1/2 top-1/2 -z-0 h-72 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary/20 blur-3xl" />
      <div className="relative mx-auto max-w-2xl">
        <h2 className="text-4xl font-semibold leading-tight tracking-tight text-foreground">{title}</h2>
        {subtitle ? <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-muted-foreground">{subtitle}</p> : null}
        {actions ? <div className="mt-7 flex flex-wrap items-center justify-center gap-3">{actions}</div> : null}
      </div>
    </section>
  );
}
export default AnimatedRays;
