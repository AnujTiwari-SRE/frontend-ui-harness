import type { ButtonHTMLAttributes, ReactNode } from "react";
import { cn } from "../../../lib/utils";
export type ShimmerButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & { children: ReactNode };
export function ShimmerButton({ children, className, ...props }: ShimmerButtonProps) {
  return (
    <button type="button" {...props} className={cn("group relative overflow-hidden rounded-[var(--radius-control)] bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground shadow-sm transition-opacity hover:opacity-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50", className)}>
      <style>{`@keyframes shimmer-sweep { from { transform: translateX(-140%) skewX(-18deg); } to { transform: translateX(240%) skewX(-18deg); } } @media (prefers-reduced-motion: reduce) { .shimmer-bar { display: none; } }`}</style>
      <span aria-hidden="true" className="shimmer-bar pointer-events-none absolute inset-y-0 w-1/3" style={{ background: "linear-gradient(90deg, transparent, color-mix(in oklch, var(--primary-foreground) 55%, transparent), transparent)", animation: "shimmer-sweep 2.6s var(--ease-in-out) infinite" }} />
      <span className="relative">{children}</span>
    </button>
  );
}
export default ShimmerButton;
