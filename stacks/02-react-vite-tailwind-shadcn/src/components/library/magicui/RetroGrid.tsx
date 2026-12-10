import { cn } from "../../../lib/utils";

export type RetroGridProps = { className?: string; animated?: boolean; angle?: number };

export function RetroGrid({ className, animated = true, angle = 60 }: RetroGridProps) {
  return (
    <div className={cn("pointer-events-none absolute inset-0 overflow-hidden", className)} style={{ perspective: 220 }} aria-hidden="true">
      <style>{`@keyframes retro-scroll { from { background-position-y: 0px; } to { background-position-y: 64px; } } @media (prefers-reduced-motion: reduce) { .retro-plane { animation: none !important; } }`}</style>
      <div className="retro-plane absolute inset-x-[-40%] bottom-[-10%] top-[38%]" style={{ transform: `rotateX(${angle}deg)`, transformOrigin: "center top", backgroundImage: "linear-gradient(to right, var(--border) 1px, transparent 1px), linear-gradient(to bottom, var(--border) 1px, transparent 1px)", backgroundSize: "64px 64px", animation: animated ? "retro-scroll 2.8s linear infinite" : undefined, maskImage: "linear-gradient(to bottom, transparent, var(--foreground) 35%, transparent 95%)", WebkitMaskImage: "linear-gradient(to bottom, transparent, var(--foreground) 35%, transparent 95%)" }} />
      <div className="absolute inset-x-0 top-[38%] h-px bg-primary opacity-40" />
    </div>
  );
}
export default RetroGrid;
