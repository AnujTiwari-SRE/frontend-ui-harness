import type { ReactNode } from "react";
import { ArrowUpRight } from "lucide-react";
import { cn } from "../../../lib/utils";

export type LinkVariant = "underline-left" | "underline-center" | "fill-up" | "arrow-slide" | "highlight";
export type AnimatedLinkSetProps = { href: string; children: ReactNode; variant?: LinkVariant; className?: string };

const underline = "absolute bottom-0 h-px w-full origin-left scale-x-0 bg-current transition-transform duration-300 motion-reduce:transition-none group-hover:scale-x-100 group-focus-visible:scale-x-100";

export function AnimatedLinkSet({ href, children, variant = "underline-left", className }: AnimatedLinkSetProps) {
  return (
    <a href={href} className={cn("group relative inline-flex items-center gap-1 font-medium text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring", variant === "fill-up" && "overflow-hidden rounded-[var(--radius-control)] px-2 py-0.5", className)}>
      {variant === "fill-up" && <span aria-hidden className="absolute inset-0 origin-bottom scale-y-0 bg-primary transition-transform duration-300 motion-reduce:transition-none group-hover:scale-y-100 group-focus-visible:scale-y-100" />}
      {variant === "highlight" && <span aria-hidden className="absolute inset-x-0 bottom-0 h-[45%] origin-left scale-x-0 bg-primary/25 transition-transform duration-300 motion-reduce:transition-none group-hover:scale-x-100 group-focus-visible:scale-x-100" />}
      <span className={cn("relative", variant === "fill-up" && "transition-colors duration-300 group-hover:text-primary-foreground group-focus-visible:text-primary-foreground")}>{children}</span>
      {variant === "arrow-slide" && (
        <span aria-hidden className="relative h-4 w-4 overflow-hidden">
          <ArrowUpRight className="absolute inset-0 h-4 w-4 transition-transform duration-300 motion-reduce:transition-none group-hover:-translate-y-4 group-hover:translate-x-4" />
          <ArrowUpRight className="absolute inset-0 h-4 w-4 -translate-x-4 translate-y-4 transition-transform duration-300 motion-reduce:transition-none group-hover:translate-x-0 group-hover:translate-y-0" />
        </span>
      )}
      {variant === "underline-left" && <span aria-hidden className={cn(underline, "left-0")} />}
      {variant === "underline-center" && <span aria-hidden className={cn(underline, "left-0 origin-center")} />}
    </a>
  );
}
export default AnimatedLinkSet;
