// Vengeance UI pattern, re-implemented token-only (MIT, github.com/Ashutoshx11/VengeanceUI).
"use client";
import { cn } from "../../../lib/utils";
export type FlipTextProps = { text: string; className?: string; delay?: number; duration?: number };
/** Characters flip in one by one on the X axis (pure CSS, staggered). */
export function FlipText({ text, className, delay = 45, duration = 650 }: FlipTextProps) {
  return (
    <span className={cn("inline-block font-semibold text-foreground [perspective:600px]", className)} aria-label={text}>
      <style>{`@keyframes v-flip-in{from{opacity:0;transform:rotateX(90deg) translateY(0.35em)}to{opacity:1;transform:rotateX(0) translateY(0)}} @media (prefers-reduced-motion: reduce){.v-flip-char{animation:none!important;opacity:1!important}}`}</style>
      {Array.from(text).map((ch, i) => (
        <span key={i} aria-hidden className="v-flip-char inline-block opacity-0 [transform-origin:50%_100%]"
          style={{ animation: `v-flip-in ${duration}ms cubic-bezier(0.22,1,0.36,1) ${i * delay}ms forwards` }}>
          {ch === " " ? "\u00A0" : ch}
        </span>
      ))}
    </span>
  );
}
export default FlipText;
