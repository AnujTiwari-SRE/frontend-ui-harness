// Vengeance UI pattern, re-implemented token-only (MIT, github.com/Ashutoshx11/VengeanceUI).
"use client";
import { useState, type ReactNode } from "react";
import { cn } from "../../../lib/utils";
export type StackedLogo = { name: string; logo?: ReactNode };
export type StackedLogosProps = { logos?: StackedLogo[]; label?: string; className?: string };
const defaults: StackedLogo[] = ["Northwind", "Vertex", "Helios", "Quantia", "Bluepeak"].map((name) => ({ name }));
/** Overlapping brand logos that fan out on hover/focus, naming the hovered brand. */
export function StackedLogos({ logos = defaults, label = "Trusted by", className }: StackedLogosProps) {
  const [hovered, setHovered] = useState<string | null>(null);
  const [expanded, setExpanded] = useState(false);
  return (
    <div className={cn("flex flex-col items-start gap-2", className)}>
      <div className="flex items-center" onPointerEnter={() => setExpanded(true)} onPointerLeave={() => { setExpanded(false); setHovered(null); }}>
        {logos.map((logo, i) => (
          <button key={logo.name} type="button" aria-label={logo.name}
            onPointerEnter={() => setHovered(logo.name)} onFocus={() => { setHovered(logo.name); setExpanded(true); }}
            onBlur={() => { setHovered(null); setExpanded(false); }}
            className="relative flex h-12 w-12 items-center justify-center rounded-full border-2 border-background bg-card text-xs font-bold text-foreground shadow-md outline-none transition-transform duration-300 ease-out hover:z-10 focus-visible:z-10 focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none"
            style={{ marginLeft: i === 0 ? 0 : -14, transform: `translate(${expanded ? i * 20 : 0}px, ${hovered === logo.name ? -4 : 0}px)`, zIndex: logos.length - i }}>
            {logo.logo ?? logo.name.slice(0, 2).toUpperCase()}
          </button>
        ))}
      </div>
      <p aria-live="polite" className="text-sm text-muted-foreground">
        {hovered ? <span className="font-medium text-foreground">{hovered}</span> : label}
      </p>
    </div>
  );
}
export default StackedLogos;
