import type { ReactNode } from "react";
import { cn } from "../../../lib/utils";

export type OrbitingCirclesProps = {
  children?: ReactNode;
  center?: ReactNode;
  radius?: number;
  duration?: number;
  reverse?: boolean;
  className?: string;
  iconSize?: number;
};

export function OrbitingCircles({ children, center, radius = 80, duration = 20, reverse = false, className, iconSize = 28 }: OrbitingCirclesProps) {
  const items = Array.isArray(children) ? children : children ? [children] : [];
  return (
    <div className={cn("relative flex items-center justify-center", className)} style={{ width: radius * 2 + 64, height: radius * 2 + 64 }}>
      <style>{`@keyframes orbit-spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } } @keyframes orbit-counter { from { transform: rotate(0deg); } to { transform: rotate(-360deg); } } @media (prefers-reduced-motion: reduce) { @keyframes orbit-spin { from { transform: rotate(0deg); } to { transform: rotate(0deg); } } @keyframes orbit-counter { from { transform: rotate(0deg); } to { transform: rotate(0deg); } } }`}</style>
      <div className="absolute rounded-full border border-border" style={{ width: radius * 2, height: radius * 2 }} aria-hidden="true" />
      <div className="absolute rounded-full border border-border opacity-60" style={{ width: radius * 1.35, height: radius * 1.35 }} aria-hidden="true" />
      {center ? <div className="absolute flex items-center justify-center">{center}</div> : null}
      <div className="absolute" style={{ width: radius * 2, height: radius * 2, animation: `orbit-spin ${duration}s linear infinite ${reverse ? "reverse" : "normal"}` }}>
        {items.map((item, i) => {
          const angle = (360 / Math.max(items.length, 1)) * i;
          return (
            <div key={i} className="absolute left-1/2 top-1/2" style={{ transform: `rotate(${angle}deg) translateY(-${radius}px) rotate(${-angle}deg) translate(-50%, -50%)` }}>
              <div className="flex items-center justify-center rounded-full border border-border bg-card shadow-sm" style={{ width: iconSize + 14, height: iconSize + 14, animation: `orbit-counter ${duration}s linear infinite ${reverse ? "reverse" : "normal"}` }}>{item}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
export default OrbitingCircles;
