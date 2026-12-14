// Vengeance UI pattern, re-implemented token-only (MIT, github.com/Ashutoshx11/VengeanceUI).
"use client";
import { cn } from "../../../lib/utils";
export type KineticTextLoaderProps = { text?: string; className?: string };
/** Typography loader: letters bounce in a wave while a progress bar sweeps beneath. */
export function KineticTextLoader({ text = "Loading", className }: KineticTextLoaderProps) {
  return (
    <div role="status" aria-label={text} className={cn("flex flex-col items-center gap-4 py-6", className)}>
      <style>{`@keyframes v-kinetic{0%,100%{transform:translateY(0) scale(1);opacity:0.45}35%{transform:translateY(-0.45em) scale(1.12);opacity:1}} @keyframes v-kinetic-bar{0%{transform:translateX(-110%)}100%{transform:translateX(320%)}} @media (prefers-reduced-motion: reduce){.v-kinetic-char,.v-kinetic-bar{animation:none!important;opacity:1!important}}`}</style>
      <p aria-hidden className="text-3xl font-semibold tracking-tight text-foreground">
        {Array.from(text).map((ch, i) => (
          <span key={i} className="v-kinetic-char inline-block"
            style={{ animation: `v-kinetic 1.15s ease-in-out ${i * 85}ms infinite`, color: i % 3 === 1 ? "var(--primary)" : undefined }}>
            {ch === " " ? "\u00A0" : ch}
          </span>
        ))}
        <span aria-hidden className="v-kinetic-char inline-block text-primary" style={{ animation: `v-kinetic 1.15s ease-in-out ${text.length * 85}ms infinite` }}>…</span>
      </p>
      <div aria-hidden className="h-1 w-44 overflow-hidden rounded-full bg-muted">
        <div className="v-kinetic-bar h-full w-1/3 rounded-full bg-primary" style={{ animation: "v-kinetic-bar 1.3s ease-in-out infinite" }} />
      </div>
      <span className="sr-only">{text}</span>
    </div>
  );
}
export default KineticTextLoader;
