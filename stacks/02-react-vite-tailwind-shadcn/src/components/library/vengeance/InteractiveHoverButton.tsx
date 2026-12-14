// Vengeance UI pattern, re-implemented token-only (MIT, github.com/Ashutoshx11/VengeanceUI).
"use client";
import type { ButtonHTMLAttributes, ReactNode } from "react";
import { ArrowRight } from "lucide-react";
import { cn } from "../../../lib/utils";
export type InteractiveHoverButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & { children?: ReactNode; hoverLabel?: ReactNode };
/** Pill button whose leading dot expands to fill it on hover/focus, swapping in an arrow label. */
export function InteractiveHoverButton({ children = "Continue", hoverLabel, className, ...props }: InteractiveHoverButtonProps) {
  return (
    <button type="button" {...props}
      className={cn("group relative isolate overflow-hidden rounded-full border border-border bg-background px-6 py-2.5 text-sm font-semibold text-foreground shadow-xs outline-none transition-transform duration-200 hover:scale-[1.02] focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background active:scale-95 disabled:pointer-events-none disabled:opacity-50 motion-reduce:transition-none motion-reduce:hover:scale-100", className)}>
      <span aria-hidden className="absolute left-5 top-1/2 -z-10 h-2 w-2 -translate-y-1/2 rounded-full bg-primary transition-transform duration-500 ease-out group-hover:scale-[42] group-focus-visible:scale-[42] motion-reduce:transition-none" />
      <span className="flex items-center gap-2 transition-[transform,opacity] duration-300 ease-out group-hover:translate-x-10 group-hover:opacity-0 group-focus-visible:translate-x-10 group-focus-visible:opacity-0 motion-reduce:transition-none">
        <span aria-hidden className="h-2 w-2 shrink-0" />{children}
      </span>
      <span aria-hidden className="absolute inset-0 flex translate-x-10 items-center justify-center gap-2 text-primary-foreground opacity-0 transition-[transform,opacity] duration-300 ease-out group-hover:translate-x-0 group-hover:opacity-100 group-focus-visible:translate-x-0 group-focus-visible:opacity-100 motion-reduce:transition-none">
        {hoverLabel ?? children}<ArrowRight className="h-4 w-4" />
      </span>
    </button>
  );
}
export default InteractiveHoverButton;
