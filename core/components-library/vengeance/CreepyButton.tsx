// Vengeance UI pattern, re-implemented token-only (MIT, github.com/Ashutoshx11/VengeanceUI).
"use client";
import { useEffect, useRef, useState, type ButtonHTMLAttributes, type ReactNode } from "react";
import { cn } from "../../../lib/utils";
export type CreepyButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & { children?: ReactNode };
/** Button with a pair of eyes whose pupils track the cursor anywhere on the page. */
export function CreepyButton({ children = "I see you", className, ...props }: CreepyButtonProps) {
  const ref = useRef<HTMLButtonElement>(null);
  const [pupil, setPupil] = useState({ x: 0, y: 0 });
  const [blink, setBlink] = useState(false);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const onMove = (e: PointerEvent) => {
      const r = ref.current?.getBoundingClientRect();
      if (!r) return;
      const dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
      const d = Math.hypot(dx, dy) || 1, m = Math.min(d / 14, 3.5);
      setPupil({ x: (dx / d) * m, y: (dy / d) * m });
    };
    const blinkTimer = setInterval(() => { setBlink(true); setTimeout(() => setBlink(false), 140); }, 3400);
    window.addEventListener("pointermove", onMove);
    return () => { window.removeEventListener("pointermove", onMove); clearInterval(blinkTimer); };
  }, []);
  const eye = (
    <span aria-hidden className="relative flex h-5 w-5 items-center justify-center overflow-hidden rounded-full bg-background ring-1 ring-border-strong transition-transform duration-100" style={{ transform: blink ? "scaleY(0.12)" : "scaleY(1)" }}>
      <span className="h-2 w-2 rounded-full bg-foreground transition-transform duration-75" style={{ transform: `translate(${pupil.x}px, ${pupil.y}px)` }} />
    </span>
  );
  return (
    <button ref={ref} type="button" {...props}
      className={cn("inline-flex items-center gap-3 rounded-full border border-border bg-card px-5 py-2.5 text-sm font-medium text-card-foreground shadow-sm outline-none transition-colors duration-200 hover:border-border-strong focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background active:scale-95 disabled:pointer-events-none disabled:opacity-50", className)}>
      <span aria-hidden className="flex gap-1">{eye}{eye}</span>
      {children}
    </button>
  );
}
export default CreepyButton;
