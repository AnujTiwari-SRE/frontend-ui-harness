// Vengeance UI pattern, re-implemented token-only (MIT, github.com/Ashutoshx11/VengeanceUI).
"use client";
import { useRef, useState, type ButtonHTMLAttributes, type PointerEvent, type ReactNode } from "react";
import { cn } from "../../../lib/utils";
export type LiquidButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & { children?: ReactNode };
/** Organic fluid button: an ink blob follows the pointer inside the pill and recoils on press. */
export function LiquidButton({ children = "Get started", className, onPointerMove, onPointerDown, ...props }: LiquidButtonProps) {
  const ref = useRef<HTMLButtonElement>(null);
  const [pos, setPos] = useState({ x: 0, y: 0, w: 0, h: 0 });
  const [pressed, setPressed] = useState(false);
  const move = (e: PointerEvent<HTMLButtonElement>) => {
    const r = ref.current?.getBoundingClientRect();
    if (r) setPos({ x: e.clientX - r.left, y: e.clientY - r.top, w: r.width, h: r.height });
    onPointerMove?.(e);
  };
  return (
    <button ref={ref} type="button" {...props} onPointerMove={move}
      onPointerDown={(e) => { setPressed(true); onPointerDown?.(e); }}
      onPointerUp={() => setPressed(false)} onPointerLeave={() => setPressed(false)}
      className={cn("group relative isolate overflow-hidden rounded-full bg-primary px-6 py-3 text-sm font-medium text-primary-foreground shadow-sm outline-none transition-transform duration-200 hover:scale-[1.03] focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background active:scale-95 disabled:pointer-events-none disabled:opacity-50 motion-reduce:transition-none motion-reduce:hover:scale-100", className)}>
      <span aria-hidden className="absolute left-1/2 top-1/2 -z-10 h-24 w-24 rounded-[42%_58%_63%_37%/45%_42%_58%_55%] bg-primary-foreground/25 blur-md transition-transform duration-300 ease-out motion-reduce:transition-none"
        style={{ transform: `translate(calc(-50% + ${pos.x - pos.w / 2}px), calc(-50% + ${pos.y - pos.h / 2}px)) scale(${pressed ? 1.8 : 1}) rotate(${pos.w ? (pos.x / pos.w) * 200 : 0}deg)` }} />
      <span className="relative">{children}</span>
    </button>
  );
}
export default LiquidButton;
