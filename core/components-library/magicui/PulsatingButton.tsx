import type { ButtonHTMLAttributes, ReactNode } from "react";
import { cn } from "../../../lib/utils";
export type PulsatingButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & { children: ReactNode; pulseColor?: string };
export function PulsatingButton({ children, className, pulseColor, ...props }: PulsatingButtonProps) {
  return (
    <button type="button" {...props} className={cn("relative rounded-[var(--radius-control)] bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground shadow-sm transition-opacity hover:opacity-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring", className)}>
      <style>{`@keyframes pulse-ring { from { opacity: 0.6; transform: scale(1); } to { opacity: 0; transform: scale(1.45); } } @media (prefers-reduced-motion: reduce) { .pulse-ring { display: none; } }`}</style>
      <span aria-hidden="true" className="pulse-ring pointer-events-none absolute inset-0 rounded-[var(--radius-control)] border-2" style={{ borderColor: pulseColor ?? "var(--primary)", animation: "pulse-ring 1.9s var(--ease-out) infinite" }} />
      <span className="relative">{children}</span>
    </button>
  );
}
export default PulsatingButton;
