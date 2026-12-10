import type { ReactNode } from "react";
import { cn } from "../../../lib/utils";
export type AnimatedGradientTextProps = { children: ReactNode; className?: string; speed?: number };
export function AnimatedGradientText({ children, className, speed = 6 }: AnimatedGradientTextProps) {
  return (
    <span className={cn("inline-block font-semibold", className)}>
      <style>{`@keyframes gradient-pan { from { background-position: 0% 50%; } to { background-position: 200% 50%; } } @media (prefers-reduced-motion: reduce) { .gradient-text { animation: none !important; } }`}</style>
      <span className="gradient-text" style={{ backgroundImage: "linear-gradient(90deg, var(--chart-1), var(--chart-2), var(--chart-3), var(--chart-1))", backgroundSize: "200% auto", WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent", animation: `gradient-pan ${speed}s linear infinite` }}>{children}</span>
    </span>
  );
}
export default AnimatedGradientText;
