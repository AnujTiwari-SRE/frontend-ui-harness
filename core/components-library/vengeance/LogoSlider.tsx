// Vengeance UI pattern, re-implemented token-only (MIT, github.com/Ashutoshx11/VengeanceUI).
"use client";
import type { ReactNode } from "react";
import { cn } from "../../../lib/utils";
export type LogoItem = { name: string; logo?: ReactNode };
export type LogoSliderProps = { logos?: LogoItem[]; speed?: number; pauseOnHover?: boolean; className?: string };
const defaults: LogoItem[] = ["Northwind", "Northbeam", "Vertex", "Helios", "Quantia", "Bluepeak"].map((name) => ({ name }));
/** Infinite logo marquee with edge fade; pauses on hover, static under reduced motion. */
export function LogoSlider({ logos = defaults, speed = 28, pauseOnHover = true, className }: LogoSliderProps) {
  return (
    <div className={cn("group overflow-hidden py-2", className)}
      style={{ maskImage: "linear-gradient(to right, transparent, var(--foreground) 12%, var(--foreground) 88%, transparent)" }}>
      <style>{`@keyframes v-logo-slide{from{transform:translateX(0)}to{transform:translateX(-50%)}} @media (prefers-reduced-motion: reduce){.v-logo-track{animation:none!important}}`}</style>
      <div className={cn("v-logo-track flex w-max items-center", pauseOnHover && "group-hover:[animation-play-state:paused]")}
        style={{ animation: `v-logo-slide ${speed}s linear infinite` }}>
        {[0, 1].map((copy) => (
          <div key={copy} aria-hidden={copy === 1} className="flex shrink-0 items-center">
            {logos.map((logo) => (
              <span key={`${copy}-${logo.name}`} className="mx-6 flex items-center gap-2 whitespace-nowrap text-base font-semibold text-muted-foreground transition-colors hover:text-foreground">
                {logo.logo ?? <span aria-hidden className="flex h-8 w-8 items-center justify-center rounded-md bg-muted text-xs font-bold text-foreground">{logo.name.slice(0, 2).toUpperCase()}</span>}
                {logo.name}
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
export default LogoSlider;
