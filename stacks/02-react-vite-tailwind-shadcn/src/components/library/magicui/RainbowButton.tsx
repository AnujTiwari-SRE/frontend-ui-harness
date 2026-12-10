import type { ButtonHTMLAttributes, ReactNode } from "react";
import { cn } from "../../../lib/utils";
export type RainbowButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & { children: ReactNode };
export function RainbowButton({ children, className, ...props }: RainbowButtonProps) {
  return (
    <button type="button" {...props} className={cn("group relative rounded-[var(--radius-control)] p-px shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring", className)}>
      <style>{`@keyframes rainbow-spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } } @media (prefers-reduced-motion: reduce) { .rainbow-layer { animation: none !important; } }`}</style>
      <span aria-hidden="true" className="absolute inset-0 overflow-hidden rounded-[var(--radius-control)]"><span className="rainbow-layer absolute left-1/2 top-1/2 aspect-square w-[220%]" style={{ transform: "translate(-50%, -50%)", animation: "rainbow-spin 4s linear infinite", background: "conic-gradient(from 0deg, var(--chart-1), var(--chart-2), var(--chart-3), var(--chart-4), var(--chart-5), var(--chart-1))" }} /></span>
      <span aria-hidden="true" className="absolute -inset-1 -z-10 rounded-[var(--radius-card)] opacity-40 blur-lg" style={{ background: "linear-gradient(90deg, var(--chart-1), var(--chart-3), var(--chart-5))" }} />
      <span className="relative flex items-center justify-center rounded-[calc(var(--radius-control)-1px)] bg-background px-5 py-2 text-sm font-medium text-foreground">{children}</span>
    </button>
  );
}
export default RainbowButton;
