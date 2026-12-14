// Vengeance UI pattern, re-implemented token-only (MIT, github.com/Ashutoshx11/VengeanceUI).
"use client";
import type { ButtonHTMLAttributes, ReactNode } from "react";
import { cn } from "../../../lib/utils";
export type CornerButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & { children?: ReactNode };
const corners = ["left-0 top-0 border-l-2 border-t-2 rounded-tl-md", "right-0 top-0 border-r-2 border-t-2 rounded-tr-md", "bottom-0 left-0 border-b-2 border-l-2 rounded-bl-md", "bottom-0 right-0 border-b-2 border-r-2 rounded-br-md"];
/** Button framed by corner brackets and dots that expand to a full frame on hover. */
export function CornerButton({ children = "Explore", className, ...props }: CornerButtonProps) {
  return (
    <button type="button" {...props}
      className={cn("group relative px-7 py-3 text-sm font-medium text-foreground outline-none transition-colors duration-200 hover:text-primary focus-visible:text-primary focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50", className)}>
      {corners.map((c) => (
        <span key={c} aria-hidden className={cn("absolute h-3 w-3 border-primary transition-[width,height] duration-300 ease-out group-hover:h-full group-hover:w-full group-focus-visible:h-full group-focus-visible:w-full motion-reduce:transition-none", c)} />
      ))}
      {["-left-1 -top-1", "-right-1 -top-1", "-bottom-1 -left-1", "-bottom-1 -right-1"].map((c) => (
        <span key={c} aria-hidden className={cn("absolute h-1.5 w-1.5 rounded-full bg-primary transition-transform duration-300 group-hover:scale-150 motion-reduce:transition-none", c)} />
      ))}
      <span className="relative">{children}</span>
    </button>
  );
}
export default CornerButton;
