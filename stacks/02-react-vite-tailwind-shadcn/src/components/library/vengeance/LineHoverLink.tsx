// Vengeance UI pattern, re-implemented token-only (MIT, github.com/Ashutoshx11/VengeanceUI).
"use client";
import type { ReactNode } from "react";
import { cn } from "../../../lib/utils";
export type LineHoverLinkProps = { href: string; children: ReactNode; variant?: "grow" | "slide" | "double" | "highlight"; className?: string };
/** Animated hover underline styles: grow from centre, slide through, double line, highlight sweep. */
export function LineHoverLink({ href, children, variant = "grow", className }: LineHoverLinkProps) {
  return (
    <a href={href}
      className={cn("group relative inline-block font-medium text-foreground outline-none transition-colors hover:text-primary focus-visible:text-primary focus-visible:ring-2 focus-visible:ring-ring", className)}>
      {variant === "highlight" ? (
        <span aria-hidden className="absolute inset-x-0 bottom-0 -z-0 h-[45%] origin-left scale-x-0 bg-primary-subtle transition-transform duration-300 ease-out group-hover:scale-x-100 group-focus-visible:scale-x-100 motion-reduce:transition-none" />
      ) : null}
      <span className="relative">{children}</span>
      {variant === "grow" ? (
        <span aria-hidden className="absolute -bottom-0.5 left-0 h-0.5 w-full origin-center scale-x-0 rounded-full bg-primary transition-transform duration-300 ease-out group-hover:scale-x-100 group-focus-visible:scale-x-100 motion-reduce:transition-none" />
      ) : null}
      {variant === "slide" ? (
        <span aria-hidden className="absolute -bottom-0.5 left-0 h-0.5 w-full origin-right scale-x-0 rounded-full bg-primary transition-transform duration-300 ease-out group-hover:origin-left group-hover:scale-x-100 group-focus-visible:origin-left group-focus-visible:scale-x-100 motion-reduce:transition-none" />
      ) : null}
      {variant === "double" ? (
        <>
          <span aria-hidden className="absolute -bottom-0.5 left-0 h-0.5 w-full origin-left scale-x-0 rounded-full bg-primary transition-transform duration-300 ease-out group-hover:scale-x-100 group-focus-visible:scale-x-100 motion-reduce:transition-none" />
          <span aria-hidden className="absolute -bottom-[5px] left-0 h-px w-full origin-right scale-x-0 rounded-full bg-primary/50 transition-transform duration-300 ease-out delay-75 group-hover:scale-x-100 group-focus-visible:scale-x-100 motion-reduce:transition-none" />
        </>
      ) : null}
    </a>
  );
}
export default LineHoverLink;
