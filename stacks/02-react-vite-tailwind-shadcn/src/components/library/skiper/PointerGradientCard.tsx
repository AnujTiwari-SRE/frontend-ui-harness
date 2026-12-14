import { useRef, useState, type PointerEvent, type ReactNode } from "react";
import { cn } from "../../../lib/utils";

export type PointerGradientCardProps = { title: string; body?: string; children?: ReactNode; className?: string };

/** Card with a soft radial glow that follows the pointer (touch/reduced-motion: static glow). */
export function PointerGradientCard({ title, body, children, className }: PointerGradientCardProps) {
  const ref = useRef<HTMLElement>(null);
  const [pos, setPos] = useState<{ x: number; y: number } | null>(null);
  const onMove = (e: PointerEvent) => {
    if (!window.matchMedia("(pointer: fine)").matches || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const rect = ref.current?.getBoundingClientRect();
    if (rect) setPos({ x: e.clientX - rect.left, y: e.clientY - rect.top });
  };
  return (
    <article ref={ref} onPointerMove={onMove} onPointerLeave={() => setPos(null)}
      className={cn("group relative overflow-hidden rounded-[var(--radius-card)] border border-border bg-card p-5 transition-[border-color] duration-300 hover:border-primary/50", className)}
      style={{ boxShadow: "var(--shadow-sm)" }}>
      <span aria-hidden className="pointer-events-none absolute inset-0 transition-opacity duration-300"
        style={{
          opacity: pos ? 1 : 0,
          background: pos ? `radial-gradient(320px circle at ${pos.x}px ${pos.y}px, var(--glow), transparent 65%)` : undefined,
        }} />
      <span aria-hidden className="pointer-events-none absolute inset-0 rounded-[inherit] opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        style={{ boxShadow: "inset 0 0 0 1px var(--primary-border)" }} />
      <div className="relative">
        <h3 className="font-semibold text-foreground">{title}</h3>
        {body && <p className="mt-1.5 text-sm leading-6 text-muted-foreground">{body}</p>}
        {children}
      </div>
    </article>
  );
}
export default PointerGradientCard;
