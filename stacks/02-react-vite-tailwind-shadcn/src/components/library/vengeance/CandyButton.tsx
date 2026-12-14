// Vengeance UI pattern, re-implemented token-only (MIT, github.com/Ashutoshx11/VengeanceUI).
"use client";
import type { ButtonHTMLAttributes, ReactNode } from "react";
import { cn } from "../../../lib/utils";
export type CandyButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & { children?: ReactNode; variant?: "primary" | "accent" | "success" };
const tones = { primary: "bg-primary text-primary-foreground", accent: "bg-accent text-accent-foreground", success: "bg-success text-success-foreground" };
/** Glossy candy button: layered top highlight, inner rim and a soft press. */
export function CandyButton({ children = "Sweet", variant = "primary", className, ...props }: CandyButtonProps) {
  return (
    <button type="button" {...props}
      className={cn("relative inline-flex items-center gap-2 overflow-hidden rounded-full px-6 py-3 text-sm font-semibold shadow-md outline-none transition-transform duration-150 hover:scale-[1.04] focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background active:scale-95 disabled:pointer-events-none disabled:opacity-50 motion-reduce:transition-none motion-reduce:hover:scale-100", tones[variant], className)}>
      <span aria-hidden className="pointer-events-none absolute inset-x-2 top-1 h-1/2 rounded-full bg-gradient-to-b from-background/50 to-transparent" />
      <span aria-hidden className="pointer-events-none absolute inset-0 rounded-full ring-1 ring-inset ring-background/30" />
      <span className="relative drop-shadow-sm">{children}</span>
    </button>
  );
}
export default CandyButton;
