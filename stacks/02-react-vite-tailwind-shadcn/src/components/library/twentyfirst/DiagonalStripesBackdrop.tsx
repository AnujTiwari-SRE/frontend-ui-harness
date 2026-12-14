// Clean-room pattern (21st.dev categories: Backgrounds, Borders). Original implementation.
import type { ReactNode } from "react";
import { cn } from "../../../lib/utils";

export type DiagonalStripesBackdropProps = {
  children: ReactNode;
  className?: string;
};

/** Subtle diagonal hatch frame around a content panel, drawn with border tokens. */
export function DiagonalStripesBackdrop({ children, className }: DiagonalStripesBackdropProps) {
  const stripes = "repeating-linear-gradient(45deg, var(--border) 0, var(--border) 1px, transparent 1px, transparent 10px)";
  return (
    <div className={cn("rounded-2xl border border-border p-2 sm:p-3", className)} style={{ backgroundImage: stripes }}>
      <div className="rounded-xl bg-card">{children}</div>
    </div>
  );
}
export default DiagonalStripesBackdrop;
