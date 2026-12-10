import type { ReactNode } from "react";
import { cn } from "../../../lib/utils";
export type RippleProps = { children?: ReactNode; className?: string; rings?: number; size?: number };
export function Ripple({ children, className, rings = 4, size = 220 }: RippleProps) {
  return (
    <div className={cn("relative flex items-center justify-center overflow-hidden", className)} style={{ minHeight: size + 80 }}>
      <style>{`@keyframes ripple-expand { from { opacity: 0.55; transform: translate(-50%, -50%) scale(0.25); } to { opacity: 0; transform: translate(-50%, -50%) scale(1); } } @media (prefers-reduced-motion: reduce) { .ripple-ring { animation: none !important; opacity: 0.25; } }`}</style>
      {Array.from({ length: rings }).map((_, i) => (<span key={i} aria-hidden="true" className="ripple-ring absolute left-1/2 top-1/2 rounded-full border border-primary-border" style={{ width: size, height: size, animation: `ripple-expand 3.2s var(--ease-out) ${i * 0.7}s infinite` }} />))}
      <div className="relative flex h-16 w-16 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-md">{children}</div>
    </div>
  );
}
export default Ripple;
