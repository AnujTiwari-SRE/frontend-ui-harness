// Vengeance UI pattern, re-implemented token-only (MIT, github.com/Ashutoshx11/VengeanceUI).
"use client";
import { useState, type ReactNode } from "react";
import { cn } from "../../../lib/utils";
export type LiquidGradientProps = { children?: ReactNode; interactive?: boolean; className?: string };
const blobs = [
  { token: "var(--primary)", pos: "left-[-10%] top-[-30%] h-[130%] w-[55%]", anim: "v-liquid-a 9s ease-in-out infinite alternate" },
  { token: "var(--chart-2)", pos: "right-[-5%] top-[-20%] h-[120%] w-[50%]", anim: "v-liquid-b 11s ease-in-out infinite alternate" },
  { token: "var(--chart-4)", pos: "bottom-[-45%] left-[25%] h-[110%] w-[45%]", anim: "v-liquid-a 13s ease-in-out infinite alternate-reverse" },
  { token: "var(--accent)", pos: "bottom-[-30%] right-[20%] h-[90%] w-[35%]", anim: "v-liquid-b 8s ease-in-out infinite alternate-reverse" },
];
/** Liquid gradient surface: token-coloured blobs drift and morph; hover/focus intensifies the flow. */
export function LiquidGradient({ children, interactive = true, className }: LiquidGradientProps) {
  const [active, setActive] = useState(false);
  return (
    <div onPointerEnter={() => interactive && setActive(true)} onPointerLeave={() => setActive(false)}
      onFocus={() => interactive && setActive(true)} onBlur={() => setActive(false)}
      className={cn("relative isolate overflow-hidden rounded-[var(--radius-card)] bg-surface", className)}>
      <style>{`@keyframes v-liquid-a{0%{transform:translate(0,0) rotate(0deg) scale(1);border-radius:42% 58% 63% 37%/45% 42% 58% 55%}50%{border-radius:63% 37% 42% 58%/38% 63% 37% 62%}100%{transform:translate(12%,8%) rotate(24deg) scale(1.15);border-radius:37% 63% 55% 45%/58% 38% 62% 42%}} @keyframes v-liquid-b{0%{transform:translate(0,0) rotate(0deg) scale(1.05);border-radius:58% 42% 37% 63%/42% 58% 45% 55%}100%{transform:translate(-10%,12%) rotate(-20deg) scale(0.92);border-radius:45% 55% 62% 38%/55% 45% 58% 42%}} @media (prefers-reduced-motion: reduce){.v-liquid-blob{animation:none!important}}`}</style>
      <div aria-hidden className={cn("absolute inset-0 transition-opacity duration-500 motion-reduce:transition-none", active ? "opacity-100" : "opacity-75")}>
        {blobs.map((b, i) => (
          <span key={i} className={cn("v-liquid-blob absolute blur-2xl transition-transform duration-700 motion-reduce:transition-none", b.pos)}
            style={{ background: b.token, animation: b.anim, scale: active ? "1.12" : "1" }} />
        ))}
        <span className="absolute inset-0 bg-gradient-to-t from-background/35 via-transparent to-background/10" />
      </div>
      {children ? <div className="relative">{children}</div> : null}
    </div>
  );
}
export default LiquidGradient;
