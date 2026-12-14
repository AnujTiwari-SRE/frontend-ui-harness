// Vengeance UI pattern, re-implemented token-only (MIT, github.com/Ashutoshx11/VengeanceUI).
"use client";
import type { ButtonHTMLAttributes, ReactNode } from "react";
import { cn } from "../../../lib/utils";
export type PopButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & { children?: ReactNode };
/** 3D pushable button: a solid base layer the face physically depresses into. */
export function PopButton({ children = "Press me", className, ...props }: PopButtonProps) {
  return (
    <button type="button" {...props}
      className={cn("group relative rounded-[var(--radius-control)] bg-foreground pb-1.5 outline-none transition-transform duration-100 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background active:translate-y-1 disabled:pointer-events-none disabled:opacity-50 motion-reduce:transition-none", className)}>
      <span className="flex items-center gap-2 rounded-[var(--radius-control)] border border-border bg-card px-6 py-3 text-sm font-semibold text-card-foreground transition-transform duration-100 group-hover:-translate-y-0.5 group-active:translate-y-1 motion-reduce:transition-none motion-reduce:group-hover:translate-y-0">
        {children}
      </span>
    </button>
  );
}
export default PopButton;
