// Vengeance UI pattern, re-implemented token-only (MIT, github.com/Ashutoshx11/VengeanceUI).
"use client";
import { useRef, useState, type ButtonHTMLAttributes, type PointerEvent, type ReactNode } from "react";
import { cn } from "../../../lib/utils";
export type LiquidButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & { children?: ReactNode };
/** Organic fluid button: an ink blob follows the pointer inside the pill and recoils on press. */
export function LiquidButton({ children = "Get started", className, onPointerMove, onPointerDown, ...props }: LiquidButtonProps) {
  const ref = useRef<HTMLButtonElement>(null);
  const [pos, setPos] = useState({ x: 50, y: 50 });
  const [pressed, setPressed] = useState(false);
  const move = (e: PointerEvent<HTMLButtonElement>) => {
    const r = ref.current?.getBoundingClientRect();
    if (r) setPos({ x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 });
    onPointerMove?.(e);
  };
  return (
    <button ref={ref} type="button" {...props} onPointerMove={move}
      onPointerDown={(e) => { setPressed(true); onPointerDown?.(e); }}
      onPointerUp={() => setPressed(false)} onPointerLeave={() => setPressed(false)}
      className={cn("group relative isolate overflow-hidden rounded-full bg-primary px-6 py-3 text-sm font-medium text-primary-foreground shadow-sm outline-none transition-transform duration-200 hover:scale-[1.03] focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background active:scale-95 disabled:pointer-events-none disabled:opacity-50 motion-reduce:transition-none motion-reduce:hover:scale-100", className)}>
      <span aria-hidden className="absolute -z-10 h-24 w-24 -translate-x-1/2 -translate-y-1/2 rounded-[42%_58%_63%_37%/45%_42%_58%_55%] bg-primary-foreground/25 blur-md transition-[left,top,transform] duration-300 ease-out motion-reduce:transition-none"
        style={{ left: `${pos.x}%`, top: `${pos.y}%`, transform: `translate(-50%,-50%) scale(${pressed ? 1.8 : 1}) rotate(${pos.x * 2}deg)` }} />
      <span className="relative">{children}</span>
    </button>
  );
}
export default LiquidButton;
