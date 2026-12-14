// Vengeance UI pattern, re-implemented token-only (MIT, github.com/Ashutoshx11/VengeanceUI).
"use client";
import { useRef, useState, type PointerEvent, type ReactNode } from "react";
import { Home, Search, Bell, User, Settings } from "lucide-react";
import { cn } from "../../../lib/utils";
export type DockItem = { label: string; icon: ReactNode; href?: string; onClick?: () => void; badge?: number };
export type GlassDockProps = { items?: DockItem[]; className?: string };
const defaults: DockItem[] = [
  { label: "Home", icon: <Home aria-hidden className="h-5 w-5" /> },
  { label: "Search", icon: <Search aria-hidden className="h-5 w-5" /> },
  { label: "Notifications", icon: <Bell aria-hidden className="h-5 w-5" />, badge: 3 },
  { label: "Profile", icon: <User aria-hidden className="h-5 w-5" /> },
  { label: "Settings", icon: <Settings aria-hidden className="h-5 w-5" /> },
];
/** Mac-style floating glass dock with pointer magnification. */
export function GlassDock({ items = defaults, className }: GlassDockProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [x, setX] = useState<number | null>(null);
  const [active, setActive] = useState(0);
  const move = (e: PointerEvent) => {
    const r = ref.current?.getBoundingClientRect();
    if (r) setX(e.clientX - r.left);
  };
  return (
    <nav aria-label="Dock" className={cn("inline-block", className)}>
      <div ref={ref} onPointerMove={move} onPointerLeave={() => setX(null)}
        className="flex items-end gap-2 rounded-[var(--radius-xl)] border border-border bg-card/70 px-3 py-2.5 shadow-lg backdrop-blur-md">
        {items.map((item, i) => {
          const center = 26 + i * 56;
          const dist = x === null ? 999 : Math.abs(x - center);
          const scale = 1 + Math.max(0, 1 - dist / 90) * 0.55;
          const cls = "group relative flex h-11 w-11 origin-bottom items-center justify-center rounded-[var(--radius-control)] text-foreground outline-none transition-[transform,background-color] duration-150 ease-out focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none";
          const inner = (
            <>
              <span className={cn("flex h-full w-full items-center justify-center rounded-[var(--radius-control)] transition-colors",
                active === i ? "bg-primary text-primary-foreground" : "bg-muted/70 group-hover:bg-muted")}>{item.icon}</span>
              {item.badge ? <span aria-label={`${item.badge} unread`} className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-destructive px-1 text-[10px] font-semibold text-destructive-foreground">{item.badge}</span> : null}
              <span aria-hidden className="pointer-events-none absolute -top-9 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-md bg-foreground px-2 py-1 text-[11px] font-medium text-background opacity-0 shadow-md transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100">{item.label}</span>
              {active === i ? <span aria-hidden className="absolute -bottom-1.5 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-foreground" /> : null}
            </>
          );
          const style = { transform: `scale(${scale})` };
          return item.href
            ? <a key={item.label} href={item.href} aria-label={item.label} aria-current={active === i ? "page" : undefined}
                onClick={() => { setActive(i); item.onClick?.(); }} className={cls} style={style}>{inner}</a>
            : <button key={item.label} type="button" aria-label={item.label} aria-pressed={active === i}
                onClick={() => { setActive(i); item.onClick?.(); }} className={cls} style={style}>{inner}</button>;
        })}
      </div>
    </nav>
  );
}
export default GlassDock;
