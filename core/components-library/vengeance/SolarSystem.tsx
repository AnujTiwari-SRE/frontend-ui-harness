// Vengeance UI pattern, re-implemented token-only (MIT, github.com/Ashutoshx11/VengeanceUI).
"use client";
import { useState, type ReactNode } from "react";
import { cn } from "../../../lib/utils";
export type OrbitItem = { label: string; icon?: ReactNode };
export type SolarSystemProps = { center?: ReactNode; orbits?: OrbitItem[][]; className?: string };
const defaults: OrbitItem[][] = [
  [{ label: "Design" }, { label: "Code" }],
  [{ label: "Data" }, { label: "Cloud" }, { label: "Mobile" }],
  [{ label: "AI" }, { label: "Security" }, { label: "Docs" }, { label: "Support" }],
];
/** Interactive orbit diagram: rings rotate at different speeds, pause on hover/focus, labels on hover. */
export function SolarSystem({ center, orbits = defaults, className }: SolarSystemProps) {
  const [paused, setPaused] = useState(false);
  const [hovered, setHovered] = useState<string | null>(null);
  const size = 340;
  return (
    <div className={cn("flex flex-col items-center gap-3 rounded-[var(--radius-card)] border border-border bg-surface p-5", className)}>
      <style>{`@keyframes v-orbit{from{transform:rotate(0deg)}to{transform:rotate(360deg)}} @keyframes v-counter{from{transform:translate(-50%,-50%) rotate(0deg)}to{transform:translate(-50%,-50%) rotate(-360deg)}} @media (prefers-reduced-motion: reduce){.v-orbit-ring,.v-orbit-node{animation:none!important}}`}</style>
      <div className="relative" style={{ width: size, height: size, maxWidth: "100%" }}
        onPointerEnter={() => setPaused(true)} onPointerLeave={() => setPaused(false)}>
        <div className="absolute left-1/2 top-1/2 z-10 flex h-20 w-20 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-primary text-center text-sm font-semibold text-primary-foreground shadow-lg">
          {center ?? "Core"}
        </div>
        {orbits.map((ring, ri) => {
          const diameter = 130 + ri * 95;
          const duration = 16 + ri * 12;
          return (
            <div key={ri} aria-hidden={false} className="v-orbit-ring absolute left-1/2 top-1/2 rounded-full border border-dashed border-border-strong/70"
              style={{ width: diameter, height: diameter, marginLeft: -diameter / 2, marginTop: -diameter / 2,
                animation: `v-orbit ${duration}s linear infinite ${ri % 2 ? "reverse" : "normal"}`,
                animationPlayState: paused ? "paused" : "running" }}>
              {ring.map((item, i) => {
                const angle = (360 / ring.length) * i;
                return (
                  <button key={item.label} type="button" aria-label={item.label}
                    onPointerEnter={() => setHovered(item.label)} onFocus={() => { setHovered(item.label); setPaused(true); }}
                    onBlur={() => setPaused(false)}
                    className="v-orbit-node absolute flex h-11 w-11 items-center justify-center rounded-full border border-border bg-card text-[10px] font-semibold text-foreground shadow-md outline-none transition-colors hover:border-primary-border hover:bg-primary-subtle focus-visible:ring-2 focus-visible:ring-ring"
                    style={{ left: `${50 + 50 * Math.cos((angle * Math.PI) / 180)}%`, top: `${50 + 50 * Math.sin((angle * Math.PI) / 180)}%`,
                      animation: `v-counter ${duration}s linear infinite ${ri % 2 ? "normal" : "reverse"}`,
                      animationPlayState: paused ? "paused" : "running" }}>
                    {item.icon ?? item.label.slice(0, 2).toUpperCase()}
                  </button>
                );
              })}
            </div>
          );
        })}
      </div>
      <p aria-live="polite" className="h-5 text-sm font-medium text-foreground">{hovered ?? "Hover a planet"}</p>
    </div>
  );
}
export default SolarSystem;
