// Vengeance UI pattern, re-implemented token-only (MIT, github.com/Ashutoshx11/VengeanceUI).
"use client";
import { useRef, useState, type PointerEvent } from "react";
import { ArrowUpRight } from "lucide-react";
import { cn } from "../../../lib/utils";
export type RevealItem = { title: string; meta?: string; src?: string; href?: string };
export type ImageRevealListProps = { items?: RevealItem[]; className?: string };
const defaults: RevealItem[] = [
  { title: "Brand identity", meta: "2026" },
  { title: "Product launch", meta: "2026" },
  { title: "Editorial site", meta: "2025" },
  { title: "Mobile app", meta: "2025" },
];
/** List rows reveal a floating image preview that follows the cursor. */
export function ImageRevealList({ items = defaults, className }: ImageRevealListProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState<number | null>(null);
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const move = (e: PointerEvent) => {
    const r = wrapRef.current?.getBoundingClientRect();
    if (r) setPos({ x: e.clientX - r.left, y: e.clientY - r.top });
  };
  return (
    <div ref={wrapRef} onPointerMove={move} onPointerLeave={() => setActive(null)}
      className={cn("relative rounded-[var(--radius-card)] border border-border bg-card shadow-xs", className)}>
      <ul className="divide-y divide-border">
        {items.map((item, i) => {
          const row = (
            <>
              <span className={cn("text-base font-medium transition-[transform,color] duration-300 motion-reduce:transition-none",
                active === i ? "translate-x-2 text-primary" : "text-foreground")}>{item.title}</span>
              <span className="flex items-center gap-2 text-sm text-muted-foreground">
                {item.meta}
                <ArrowUpRight aria-hidden className={cn("h-4 w-4 transition-[transform,opacity] duration-300 motion-reduce:transition-none",
                  active === i ? "translate-x-0.5 opacity-100" : "opacity-40")} />
              </span>
            </>
          );
          const cls = "flex w-full items-center justify-between px-5 py-4 text-left outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring";
          return (
            <li key={item.title} onPointerEnter={() => setActive(i)}>
              {item.href
                ? <a href={item.href} className={cls} onFocus={() => setActive(i)} onBlur={() => setActive(null)}>{row}</a>
                : <button type="button" className={cls} onFocus={() => setActive(i)} onBlur={() => setActive(null)}>{row}</button>}
            </li>
          );
        })}
      </ul>
      <div aria-hidden className={cn("pointer-events-none absolute z-20 h-40 w-56 -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-[var(--radius-media)] border border-border bg-muted shadow-lg transition-[opacity,transform] duration-200 ease-out motion-reduce:transition-none",
        active !== null ? "opacity-100" : "opacity-0")}
        style={{ left: pos.x, top: pos.y, transform: `translate(-50%,-50%) rotate(${active !== null ? -3 : 0}deg) scale(${active !== null ? 1 : 0.9})` }}>
        {active !== null && items[active]?.src
          ? <img src={items[active].src} alt="" className="h-full w-full object-cover" />
          : <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-primary-subtle to-accent px-4 text-center font-semibold text-foreground">
              {active !== null ? items[active]?.title : ""}
            </div>}
      </div>
    </div>
  );
}
export default ImageRevealList;
