// Clean-room pattern (21st.dev categories: Backgrounds, Gradients). Original implementation.
import type { ReactNode } from "react";
import { cn } from "../../../lib/utils";

export type RadialGlowBackdropProps = {
  children: ReactNode;
  /** Glow anchor: top center (hero) or center (CTA panels). */
  position?: "top" | "center";
  className?: string;
};

export function RadialGlowBackdrop({ children, position = "top", className }: RadialGlowBackdropProps) {
  const glow = position === "top"
    ? "radial-gradient(ellipse 60% 50% at 50% 0%, var(--primary-subtle), transparent 70%)"
    : "radial-gradient(ellipse 55% 55% at 50% 50%, var(--primary-subtle), transparent 70%)";
  return (
    <div className={cn("relative overflow-hidden bg-background", className)}>
      <div aria-hidden className="pointer-events-none absolute inset-0" style={{ backgroundImage: glow }} />
      <div className="relative">{children}</div>
    </div>
  );
}
export default RadialGlowBackdrop;
