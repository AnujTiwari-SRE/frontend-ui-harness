import { useRef, type ButtonHTMLAttributes, type PointerEvent, type ReactNode } from "react";
import { cn } from "../../../lib/utils";
export type ShinyButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & { children: ReactNode };
export function ShinyButton({ children, className, ...props }: ShinyButtonProps) {
  const ref = useRef<HTMLButtonElement>(null);
  const onMove = (e: PointerEvent<HTMLButtonElement>) => {
    if (!(window.matchMedia("(hover: hover) and (pointer: fine)").matches && !window.matchMedia("(prefers-reduced-motion: reduce)").matches)) return;
    const el = ref.current; if (!el) return; const r = el.getBoundingClientRect();
    el.style.setProperty("--mx", `${e.clientX - r.left}px`); el.style.setProperty("--my", `${e.clientY - r.top}px`);
  };
  return (
    <button ref={ref} type="button" onPointerMove={onMove} {...props} className={cn("relative overflow-hidden rounded-[var(--radius-control)] border border-border bg-card px-5 py-2.5 text-sm font-medium text-foreground shadow-sm transition-colors motion-reduce:transition-none hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring", className)} style={{ ["--mx" as string]: "50%", ["--my" as string]: "50%" }}>
      <span aria-hidden="true" className="pointer-events-none absolute inset-0" style={{ background: "radial-gradient(140px circle at var(--mx) var(--my), color-mix(in oklch, var(--primary) 18%, transparent), transparent 70%)" }} />
      <span className="relative">{children}</span>
    </button>
  );
}
export default ShinyButton;
