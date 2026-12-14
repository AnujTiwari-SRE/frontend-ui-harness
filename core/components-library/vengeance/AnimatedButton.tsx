// Vengeance UI pattern, re-implemented token-only (MIT, github.com/Ashutoshx11/VengeanceUI).
"use client";
import type { ButtonHTMLAttributes, ReactNode } from "react";
import { ArrowRight } from "lucide-react";
import { cn } from "../../../lib/utils";
export type AnimatedButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & { children?: ReactNode; showArrow?: boolean };
/** CTA button with a shine sweep and arrow that slides in on hover/focus. */
export function AnimatedButton({ children = "Continue", showArrow = true, className, ...props }: AnimatedButtonProps) {
  return (
    <button type="button" {...props}
      className={cn("group relative inline-flex items-center gap-2 overflow-hidden rounded-[var(--radius-control)] bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground shadow-xs outline-none transition-transform duration-200 hover:-translate-y-0.5 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background active:translate-y-0 disabled:pointer-events-none disabled:opacity-50 motion-reduce:transition-none motion-reduce:hover:translate-y-0", className)}>
      <span aria-hidden className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-primary-foreground/30 to-transparent transition-transform duration-700 ease-out group-hover:translate-x-full group-focus-visible:translate-x-full motion-reduce:hidden" />
      <span className="relative">{children}</span>
      {showArrow ? <ArrowRight aria-hidden className="relative h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 motion-reduce:transition-none" /> : null}
    </button>
  );
}
export default AnimatedButton;
