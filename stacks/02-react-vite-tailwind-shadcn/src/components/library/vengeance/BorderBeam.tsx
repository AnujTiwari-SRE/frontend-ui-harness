// Vengeance UI pattern, re-implemented token-only (MIT, github.com/Ashutoshx11/VengeanceUI).
"use client";
import type { CSSProperties, ReactNode } from "react";
import { cn } from "../../../lib/utils";
export type BorderBeamProps = {
  children?: ReactNode; size?: number; duration?: number; delay?: number;
  borderWidth?: number; anchor?: number; className?: string;
};
/** A beam of light travelling the border (offset-path). Wrap content, or drop it as an overlay inside a relative parent. */
export function BorderBeam({ children, size = 180, duration = 8, delay = 0, borderWidth = 1.5, anchor = 90, className }: BorderBeamProps) {
  const beam = (
    <>
      <style>{`@keyframes v-border-beam{to{offset-distance:100%}} @media (prefers-reduced-motion: reduce){.v-border-beam{display:none!important}}`}</style>
      <span aria-hidden
        className="v-border-beam pointer-events-none absolute inset-0 rounded-[inherit]"
        style={{
          border: `${borderWidth}px solid transparent`,
          maskImage: "linear-gradient(var(--foreground), var(--foreground)), linear-gradient(var(--foreground), var(--foreground))",
          WebkitMaskImage: "linear-gradient(var(--foreground), var(--foreground)), linear-gradient(var(--foreground), var(--foreground))",
          maskClip: "padding-box, border-box",
          WebkitMaskClip: "padding-box, border-box",
          maskComposite: "exclude",
          WebkitMaskComposite: "xor",
        } as CSSProperties}>
        <span className="absolute aspect-square"
          style={{
            width: size,
            background: "linear-gradient(to left, var(--primary), var(--chart-2), transparent)",
            offsetPath: `rect(0 auto auto 0 round ${size}px)`,
            offsetAnchor: `${anchor}% 50%`,
            animation: `v-border-beam ${duration}s linear ${delay}s infinite`,
          } as CSSProperties} />
      </span>
    </>
  );
  if (!children) return <span className={cn("pointer-events-none absolute inset-0 rounded-[inherit]", className)}>{beam}</span>;
  return (
    <div className={cn("relative overflow-hidden rounded-[var(--radius-card)] border border-border bg-card shadow-sm", className)}>
      {beam}
      <div className="relative">{children}</div>
    </div>
  );
}
export default BorderBeam;
