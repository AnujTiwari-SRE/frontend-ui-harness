// Smooth UI pattern, re-implemented token-only (MIT, github.com/educlopez/smoothui).
"use client";
import { useEffect, useId, useRef, useState } from "react";
import { cn } from "../../../lib/utils";
export type SmoothMarqueeProps = { items: string[]; label?: string; className?: string };
/** Pause-on-hover marquee, duplicated list aria-hidden. */
export function SmoothMarquee({ items, label = "Highlights", className }: SmoothMarqueeProps) {
  return (<section aria-label={label} className={cn("overflow-hidden bg-surface py-6", className)}>
    <div className="flex w-max gap-8 pr-8 motion-safe:animate-[marquee_28s_linear_infinite] hover:[animation-play-state:paused]">
      {[...items, ...items].map((it, i) => (<span key={i} aria-hidden={i >= items.length}
        className="whitespace-nowrap font-medium text-muted-foreground">{it}</span>))}
    </div><style>{`@keyframes marquee { to { transform: translateX(-50%); } }`}</style></section>);
}
export default SmoothMarquee;
