// Vengeance UI pattern, re-implemented token-only (MIT, github.com/Ashutoshx11/VengeanceUI).
"use client";
import { useState, type ReactNode } from "react";
import { cn } from "../../../lib/utils";
export type AnimatedTooltipItem = { name: string; role?: string; avatar?: ReactNode; src?: string };
export type AnimatedTooltipProps = { items?: AnimatedTooltipItem[]; className?: string };
const defaults: AnimatedTooltipItem[] = [
  { name: "Priya Nair", role: "Design lead" }, { name: "Marcus Lee", role: "Engineering" },
  { name: "Sofia Rossi", role: "Product" }, { name: "Ken Watanabe", role: "Data" },
];
/** Avatar stack with bouncy spring tooltips that tilt toward the cursor side. */
export function AnimatedTooltip({ items = defaults, className }: AnimatedTooltipProps) {
  const [active, setActive] = useState<number | null>(null);
  const [tilt, setTilt] = useState(0);
  return (
    <div className={cn("flex items-center pt-16", className)} onPointerLeave={() => setActive(null)}>
      <style>{`@keyframes v-tip-pop{0%{opacity:0;transform:translate(-50%,8px) scale(0.8) rotate(var(--v-tilt))}60%{opacity:1;transform:translate(-50%,-3px) scale(1.05) rotate(var(--v-tilt))}100%{opacity:1;transform:translate(-50%,0) scale(1) rotate(var(--v-tilt))}} @media (prefers-reduced-motion: reduce){.v-tip{animation:none!important}}`}</style>
      {items.map((item, i) => (
        <div key={item.name} className="relative" style={{ marginLeft: i === 0 ? 0 : -10, zIndex: active === i ? 20 : items.length - i }}>
          {active === i ? (
            <div role="tooltip" className="v-tip pointer-events-none absolute -top-16 left-1/2 z-30 whitespace-nowrap rounded-[var(--radius-control)] bg-foreground px-3 py-2 text-center shadow-lg"
              style={{ ["--v-tilt" as string]: `${tilt}deg`, animation: "v-tip-pop 380ms cubic-bezier(0.34,1.56,0.64,1) both" }}>
              <span className="block text-xs font-semibold text-background">{item.name}</span>
              {item.role ? <span className="block text-[11px] text-background/70">{item.role}</span> : null}
              <span aria-hidden className="absolute left-1/2 top-full h-2 w-2 -translate-x-1/2 -translate-y-1/2 rotate-45 bg-foreground" />
            </div>
          ) : null}
          <button type="button" aria-label={`${item.name}${item.role ? `, ${item.role}` : ""}`}
            onPointerEnter={(e) => {
              const r = e.currentTarget.getBoundingClientRect();
              setTilt(e.clientX < r.left + r.width / 2 ? -6 : 6);
              setActive(i);
            }}
            onFocus={() => { setTilt(0); setActive(i); }} onBlur={() => setActive(null)}
            className={cn("flex h-12 w-12 items-center justify-center overflow-hidden rounded-full bg-primary-subtle text-xs font-semibold text-primary ring-2 ring-background outline-none transition-transform duration-200 focus-visible:ring-ring motion-reduce:transition-none",
              active === i && "-translate-y-1 scale-110")}>
            {item.avatar ?? (item.src
              ? <img src={item.src} alt="" className="h-full w-full object-cover" />
              : item.name.split(" ").map((w) => w[0]).join(""))}
          </button>
        </div>
      ))}
    </div>
  );
}
export default AnimatedTooltip;
