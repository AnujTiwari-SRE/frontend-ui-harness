// Vengeance UI pattern, re-implemented token-only (MIT, github.com/Ashutoshx11/VengeanceUI).
"use client";
import { useRef, useState, type PointerEvent } from "react";
import { cn } from "../../../lib/utils";
export type MagneticSpotlightMarqueeProps = { words?: string[]; speed?: number; className?: string };
/** Full-bleed marquee lit by a magnetic spotlight that follows the cursor and pulls nearby words. */
export function MagneticSpotlightMarquee({ words = ["Design", "Build", "Ship", "Measure", "Repeat"], speed = 22, className }: MagneticSpotlightMarqueeProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState({ x: -300, y: -300 });
  const move = (e: PointerEvent) => {
    const r = ref.current?.getBoundingClientRect();
    if (r) setPos({ x: e.clientX - r.left, y: e.clientY - r.top });
  };
  const row = (copy: number) => (
    <div key={copy} aria-hidden={copy === 1} className="flex shrink-0 items-center">
      {words.map((w) => (
        <span key={`${copy}-${w}`} className="mx-6 flex items-center gap-12 whitespace-nowrap text-4xl font-semibold text-foreground/25">
          {w}<span aria-hidden className="h-2.5 w-2.5 rounded-full bg-primary/50" />
        </span>
      ))}
    </div>
  );
  return (
    <div ref={ref} onPointerMove={move} onPointerLeave={() => setPos({ x: -300, y: -300 })}
      className={cn("group relative overflow-hidden rounded-[var(--radius-card)] border border-border bg-foreground py-10", className)}>
      <style>{`@keyframes v-spot-slide{from{transform:translateX(0)}to{transform:translateX(-50%)}} @media (prefers-reduced-motion: reduce){.v-spot-track{animation:none!important}}`}</style>
      <div className="v-spot-track flex w-max group-hover:[animation-play-state:paused]"
        style={{ animation: `v-spot-slide ${speed}s linear infinite` }}>
        {row(0)}{row(1)}
      </div>
      <div aria-hidden className="pointer-events-none absolute inset-0 mix-blend-screen transition-opacity duration-300"
        style={{ background: `radial-gradient(260px circle at ${pos.x}px ${pos.y}px, var(--primary) 0%, transparent 65%)`, opacity: pos.x < 0 ? 0 : 0.55 }} />
      <div aria-hidden className="pointer-events-none absolute h-5 w-5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-background/80 transition-opacity duration-300"
        style={{ left: pos.x, top: pos.y, opacity: pos.x < 0 ? 0 : 1 }} />
    </div>
  );
}
export default MagneticSpotlightMarquee;
