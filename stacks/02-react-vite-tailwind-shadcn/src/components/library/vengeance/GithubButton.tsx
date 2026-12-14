// Vengeance UI pattern, re-implemented token-only (MIT, github.com/Ashutoshx11/VengeanceUI).
"use client";
import { useState, type AnchorHTMLAttributes, type ReactNode } from "react";
import { Github } from "lucide-react";
import { cn } from "../../../lib/utils";
export type GithubButtonProps = AnchorHTMLAttributes<HTMLAnchorElement> & { label?: string; children?: ReactNode };
/** GitHub link button with a liquid-gradient glow that wakes on hover/focus. */
export function GithubButton({ href = "https://github.com", label = "GitHub", children, className, onPointerEnter, onPointerLeave, onFocus, onBlur, ...props }: GithubButtonProps) {
  const [active, setActive] = useState(false);
  const external = href.startsWith("http");
  return (
    <a href={href} {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})} {...props}
      onPointerEnter={(e) => { setActive(true); onPointerEnter?.(e); }}
      onPointerLeave={(e) => { setActive(false); onPointerLeave?.(e); }}
      onFocus={(e) => { setActive(true); onFocus?.(e); }}
      onBlur={(e) => { setActive(false); onBlur?.(e); }}
      className={cn("group relative isolate inline-flex items-center gap-2 overflow-hidden rounded-[var(--radius-control)] border border-border-strong bg-foreground px-5 py-2.5 text-sm font-semibold text-background shadow-md outline-none transition-transform duration-200 hover:scale-[1.03] focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background active:scale-95 motion-reduce:transition-none motion-reduce:hover:scale-100", className)}>
      <style>{`@keyframes v-gh-liquid{0%{transform:translate(-18%,10%) rotate(0deg);border-radius:42% 58% 63% 37%/45% 42% 58% 55%}100%{transform:translate(18%,-12%) rotate(40deg);border-radius:63% 37% 42% 58%/38% 63% 37% 62%}} @media (prefers-reduced-motion: reduce){.v-gh-blob{animation:none!important}}`}</style>
      <span aria-hidden className={cn("pointer-events-none absolute inset-0 -z-10 transition-opacity duration-500 motion-reduce:transition-none", active ? "opacity-100" : "opacity-45")}>
        <span className="v-gh-blob absolute -left-1/4 -top-1/2 h-[200%] w-2/3 bg-primary blur-xl" style={{ animation: "v-gh-liquid 5s ease-in-out infinite alternate" }} />
        <span className="v-gh-blob absolute -right-1/4 -bottom-1/2 h-[200%] w-2/3 bg-chart-2 blur-xl" style={{ animation: "v-gh-liquid 7s ease-in-out infinite alternate-reverse" }} />
        <span className="absolute inset-0 bg-foreground/55" />
      </span>
      <Github aria-hidden className="h-4 w-4 shrink-0" />
      <span className="relative">{children ?? label}</span>
    </a>
  );
}
export default GithubButton;
