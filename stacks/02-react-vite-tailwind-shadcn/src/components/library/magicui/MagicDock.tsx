import { useRef, useState, type ReactNode } from "react";
import { cn } from "../../../lib/utils";
export type DockItem = { label: string; icon: ReactNode; onClick?: () => void };
export type MagicDockProps = { items: DockItem[]; className?: string };
export function MagicDock({ items, className }: MagicDockProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [mouseX, setMouseX] = useState<number | null>(null);
  const [hovered, setHovered] = useState<number | null>(null);
  const scaleFor = (el: HTMLElement | null) => {
    if (mouseX === null || !el || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return 1;
    const r = el.getBoundingClientRect(); const centre = r.left + r.width / 2; const dist = Math.abs(mouseX - centre);
    return Math.max(1, 1.55 - dist / 130);
  };
  return (
    <div ref={ref} role="toolbar" aria-label="Dock" onPointerMove={(e) => setMouseX(e.clientX)} onPointerLeave={() => { setMouseX(null); setHovered(null); }} className={cn("flex items-end gap-2 rounded-[var(--radius-card)] border border-border bg-card/90 p-3 shadow-md backdrop-blur-[var(--surface-blur)]", className)}>
      {items.map((item, i) => (
        <button key={item.label} type="button" aria-label={item.label} onClick={item.onClick} onPointerEnter={() => setHovered(i)} className="relative flex h-11 w-11 items-center justify-center rounded-[var(--radius-control)] bg-secondary text-secondary-foreground transition-transform duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" style={{ transform: `scale(1)` }} ref={(el) => { if (el) el.style.transform = `scale(${scaleFor(el).toFixed(3)})`; }}>
          {item.icon}
          {hovered === i ? <span className="pointer-events-none absolute -top-8 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-md border border-border bg-popover px-2 py-1 text-xs text-popover-foreground shadow-sm">{item.label}</span> : null}
        </button>
      ))}
    </div>
  );
}
export default MagicDock;
