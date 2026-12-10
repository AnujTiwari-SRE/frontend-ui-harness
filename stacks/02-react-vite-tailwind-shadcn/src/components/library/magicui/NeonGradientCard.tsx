import type { ReactNode } from "react";
import { cn } from "../../../lib/utils";

export type NeonGradientCardProps = { children: ReactNode; className?: string; intensity?: number };

export function NeonGradientCard({ children, className, intensity = 0.55 }: NeonGradientCardProps) {
  return (
    <div className={cn("relative rounded-[var(--radius-card)]", className)}>
      <div aria-hidden="true" className="absolute -inset-1 rounded-[var(--radius-card)] blur-xl" style={{ opacity: intensity, background: "linear-gradient(120deg, color-mix(in oklch, var(--chart-1) 65%, transparent), color-mix(in oklch, var(--chart-2) 65%, transparent), color-mix(in oklch, var(--chart-3) 55%, transparent))" }} />
      <div className="relative rounded-[var(--radius-card)] p-px" style={{ background: "linear-gradient(120deg, var(--chart-1), var(--chart-2), var(--chart-3))" }}>
        <div className="rounded-[calc(var(--radius-card)-1px)] bg-card p-5 text-card-foreground shadow-md">{children}</div>
      </div>
    </div>
  );
}
export default NeonGradientCard;
