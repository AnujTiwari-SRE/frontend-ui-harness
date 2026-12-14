// Vengeance UI pattern, re-implemented token-only (MIT, github.com/Ashutoshx11/VengeanceUI).
"use client";
import { useRef, useState, type ButtonHTMLAttributes, type PointerEvent, type ReactNode } from "react";
import { cn } from "../../../lib/utils";
export type RadialGlowButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & { children?: ReactNode };
/** Dark button lit by a radial glow that tracks the pointer. */
export function RadialGlowButton({ children = "Hover me", className, onPointerMove, ...props }: RadialGlowButtonProps) {
  const ref = useRef<HTMLButtonElement>(null);
  const [pos, setPos] = useState({ x: 50, y: 50 });
  const [lit, setLit] = useState(false);
  const move = (e: PointerEvent<HTMLButtonElement>) => {
    const r = ref.current?.getBoundingClientRect();
    if (r) setPos({ x: e.clientX - r.left, y: e.clientY - r.top });
    onPointerMove?.(e);
  };
  return (
    <button ref={ref} type="button" {...props} onPointerMove={move}
      onPointerEnter={() => setLit(true)} onPointerLeave={() => setLit(false)}
      onFocus={() => setLit(true)} onBlur={() => setLit(false)}
      className={cn("relative isolate overflow-hidden rounded-full border border-border bg-foreground px-6 py-3 text-sm font-medium text-background shadow-md outline-none transition-transform duration-200 hover:scale-[1.03] focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background active:scale-95 disabled:pointer-events-none disabled:opacity-50 motion-reduce:transition-none motion-reduce:hover:scale-100", className)}>
      <span aria-hidden className="pointer-events-none absolute -z-10 h-32 w-32 -translate-x-1/2 -translate-y-1/2 rounded-full blur-xl transition-opacity duration-300"
        style={{ left: pos.x, top: pos.y, opacity: lit ? 0.85 : 0, background: "radial-gradient(circle, var(--primary) 0%, transparent 70%)" }} />
      <span className="relative">{children}</span>
    </button>
  );
}
export default RadialGlowButton;
