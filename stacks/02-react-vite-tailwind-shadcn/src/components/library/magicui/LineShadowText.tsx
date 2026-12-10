import type { ReactNode } from "react";
import { cn } from "../../../lib/utils";
export type LineShadowTextProps = { children: ReactNode; className?: string };
export function LineShadowText({ children, className }: LineShadowTextProps) {
  return (
    <span className={cn("relative inline-block font-semibold text-foreground", className)}>
      <style>{`.line-shadow-copy { background-image: repeating-linear-gradient(-45deg, var(--muted-foreground) 0 1px, transparent 1px 5px); -webkit-background-clip: text; background-clip: text; color: transparent; }`}</style>
      <span aria-hidden="true" className="line-shadow-copy absolute select-none" style={{ transform: "translate(0.06em, 0.06em)" }}>{children}</span>
      <span className="relative">{children}</span>
    </span>
  );
}
export default LineShadowText;
