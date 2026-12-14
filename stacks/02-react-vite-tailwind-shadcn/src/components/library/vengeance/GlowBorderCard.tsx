// Vengeance UI pattern, re-implemented token-only (MIT, github.com/Ashutoshx11/VengeanceUI).
"use client";
import { useRef, useState, type PointerEvent, type ReactNode } from "react";
import { cn } from "../../../lib/utils";
export type GlowBorderCardProps = { title?: string; children?: ReactNode; className?: string };
/** Card whose border glows where the pointer passes (spotlight border). */
export function GlowBorderCard({ title, children, className }: GlowBorderCardProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState({ x: -200, y: -200 });
  const move = (e: PointerEvent) => {
    const r = ref.current?.getBoundingClientRect();
    if (r) setPos({ x: e.clientX - r.left, y: e.clientY - r.top });
  };
  return (
    <div ref={ref} onPointerMove={move} onPointerLeave={() => setPos({ x: -200, y: -200 })}
      className={cn("group relative rounded-[var(--radius-card)] bg-border p-px shadow-sm", className)}>
      <div aria-hidden className="absolute inset-0 rounded-[var(--radius-card)] opacity-0 transition-opacity duration-300 group-hover:opacity-100 motion-reduce:transition-none"
        style={{ background: `radial-gradient(220px circle at ${pos.x}px ${pos.y}px, var(--primary), transparent 65%)` }} />
      <div className="relative h-full rounded-[calc(var(--radius-card)-1px)] bg-card p-5">
        {title ? <h3 className="mb-2 text-base font-semibold text-card-foreground">{title}</h3> : null}
        <div className="text-sm leading-relaxed text-muted-foreground">{children}</div>
      </div>
    </div>
  );
}
export default GlowBorderCard;
