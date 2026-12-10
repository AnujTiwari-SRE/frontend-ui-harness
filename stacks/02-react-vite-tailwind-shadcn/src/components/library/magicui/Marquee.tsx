import type { ReactNode } from "react";
import { cn } from "../../../lib/utils";

export type MarqueeProps = { children: ReactNode; direction?: "horizontal" | "vertical"; reverse?: boolean; pauseOnHover?: boolean; speed?: number; className?: string; repeat?: number };

export function Marquee({ children, direction = "horizontal", reverse = false, pauseOnHover = true, speed = 30, className, repeat = 2 }: MarqueeProps) {
  const vertical = direction === "vertical";
  const copies = Array.from({ length: Math.max(repeat, 2) });
  return (
    <div className={cn("group overflow-hidden", vertical ? "flex flex-col" : "flex", className)} style={{ maskImage: vertical ? "linear-gradient(to bottom, transparent, var(--foreground) 12%, var(--foreground) 88%, transparent)" : "linear-gradient(to right, transparent, var(--foreground) 12%, var(--foreground) 88%, transparent)" }}>
      <style>{`@keyframes marquee-x { from { transform: translateX(0); } to { transform: translateX(-50%); } } @keyframes marquee-y { from { transform: translateY(0); } to { transform: translateY(-50%); } } .marquee-paused:hover > * { animation-play-state: paused; } @media (prefers-reduced-motion: reduce) { .marquee-track { animation: none !important; } }`}</style>
      <div className={cn("marquee-track flex shrink-0", vertical ? "flex-col" : "flex-row", pauseOnHover && "group-hover:[animation-play-state:paused]")} style={{ animation: `${vertical ? "marquee-y" : "marquee-x"} ${speed}s linear infinite ${reverse ? "reverse" : "normal"}`, width: vertical ? undefined : "max-content", height: vertical ? "max-content" : undefined }}>
        {copies.map((_, i) => (<div key={i} className={cn("flex shrink-0 items-center gap-4 pr-4", vertical && "flex-col pr-0 pb-4")} aria-hidden={i > 0}>{children}</div>))}
      </div>
    </div>
  );
}
export default Marquee;
