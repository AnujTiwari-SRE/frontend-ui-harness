import { useRef, type ReactNode, type PointerEvent } from "react";
import { cn } from "../../../lib/utils";

export type MagicCardProps = { children: ReactNode; className?: string; spotlightSize?: number };

export function MagicCard({ children, className, spotlightSize = 320 }: MagicCardProps) {
  const ref = useRef<HTMLDivElement>(null);
  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!(window.matchMedia("(hover: hover) and (pointer: fine)").matches && !window.matchMedia("(prefers-reduced-motion: reduce)").matches)) return;
    const el = ref.current; if (!el) return;
    const rect = el.getBoundingClientRect();
    el.style.setProperty("--mx", `${e.clientX - rect.left}px`);
    el.style.setProperty("--my", `${e.clientY - rect.top}px`);
  };
  return (
    <div ref={ref} onPointerMove={onMove} className={cn("group relative overflow-hidden rounded-[var(--radius-card)] border border-border bg-card p-5 text-card-foreground shadow-sm", className)} style={{ ["--mx" as string]: "50%", ["--my" as string]: "50%" }}>
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 motion-reduce:transition-none group-hover:opacity-100" style={{ background: `radial-gradient(${spotlightSize}px circle at var(--mx) var(--my), color-mix(in oklch, var(--primary) 14%, transparent), transparent 70%)` }} />
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 rounded-[var(--radius-card)] opacity-0 transition-opacity duration-300 motion-reduce:transition-none group-hover:opacity-100" style={{ padding: 1, background: `radial-gradient(${spotlightSize * 0.7}px circle at var(--mx) var(--my), color-mix(in oklch, var(--primary) 55%, transparent), transparent 70%)`, WebkitMask: "linear-gradient(var(--foreground) 0 0) content-box, linear-gradient(var(--foreground) 0 0)", WebkitMaskComposite: "xor", maskComposite: "exclude" }} />
      <div className="relative">{children}</div>
    </div>
  );
}
export default MagicCard;
