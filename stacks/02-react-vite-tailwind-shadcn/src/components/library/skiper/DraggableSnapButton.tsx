import { useRef, useState, type ReactNode } from "react";
import { motion, useReducedMotion } from "motion/react";
import { Triangle } from "lucide-react";
import { cn } from "../../../lib/utils";

export type SnapMenuItem = { label: string; href: string };
export type DraggableSnapButtonProps = { items: SnapMenuItem[]; children?: ReactNode; className?: string };

/** Floating button draggable within its parent; snaps to the nearest edge, click opens a small menu. */
export function DraggableSnapButton({ items, children, className }: DraggableSnapButtonProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState({ x: 24, y: 24 });
  const [open, setOpen] = useState(false);
  const dragged = useRef(false);
  const reduce = useReducedMotion();
  const size = 48;
  const snap = (x: number, y: number) => {
    const host = hostRef.current;
    if (!host) return { x, y };
    const maxX = host.clientWidth - size - 12, maxY = host.clientHeight - size - 12;
    const snappedX = x < maxX / 2 ? 12 : maxX;
    return { x: snappedX, y: Math.min(Math.max(12, y), maxY) };
  };
  return (
    <div ref={hostRef} className={cn("relative h-80 overflow-hidden rounded-[var(--radius-card)] border border-border bg-surface", className)}>
      {children}
      <motion.div drag dragMomentum={false} dragElastic={0.08}
        dragConstraints={hostRef}
        animate={{ x: pos.x, y: pos.y }} transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 320, damping: 30 }}
        onDragStart={() => { dragged.current = true; setOpen(false); }}
        onDragEnd={(_, info) => {
          setPos((p) => snap(p.x + info.offset.x, p.y + info.offset.y));
          window.setTimeout(() => { dragged.current = false; }, 60);
        }}
        className="absolute left-0 top-0 z-20">
        <button type="button" aria-expanded={open} aria-label="Floating menu. Drag to move, click to open."
          onClick={() => { if (!dragged.current) setOpen((v) => !v); }}
          className="flex h-12 w-12 cursor-grab items-center justify-center rounded-full bg-foreground text-background active:cursor-grabbing focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          style={{ boxShadow: "var(--shadow-lg)" }}>
          <Triangle aria-hidden className="h-5 w-5 fill-current" />
        </button>
        {open && (
          <nav aria-label="Floating" className="absolute left-0 top-full mt-2 w-48 rounded-[var(--radius-card)] border border-border bg-popover p-1.5 text-popover-foreground" style={{ boxShadow: "var(--shadow-lg)" }}>
            {items.map((item) => (
              <a key={item.label} href={item.href} onClick={() => setOpen(false)}
                className="block rounded-[var(--radius-control)] px-3 py-2 text-sm hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">{item.label}</a>
            ))}
          </nav>
        )}
      </motion.div>
      <span className="pointer-events-none absolute bottom-3 right-3 text-xs text-muted-foreground">Drag me — I snap to an edge</span>
    </div>
  );
}
export default DraggableSnapButton;
