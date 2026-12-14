import { ArrowRight } from "lucide-react";
import type { ButtonHTMLAttributes } from "react";
import { cn } from "../../../lib/utils";
export type InteractiveHoverButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & { text?: string; hoverText?: string };
export function InteractiveHoverButton({ text = "Continue", hoverText, className, ...props }: InteractiveHoverButtonProps) {
  return (
    <button type="button" {...props} className={cn("group relative overflow-hidden rounded-full border border-border bg-card px-6 py-2.5 text-sm font-medium text-foreground shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring", className)}>
      <span aria-hidden="true" className="absolute left-4 top-1/2 h-2 w-2 -translate-y-1/2 rounded-full bg-primary transition-transform duration-300 motion-reduce:transition-none group-hover:scale-[28]" />
      <span className="relative flex items-center gap-2 transition-transform duration-300 motion-reduce:transition-none group-hover:translate-x-3 group-hover:opacity-0"><span className="h-2 w-2 shrink-0" />{text}</span>
      <span aria-hidden="true" className="absolute inset-0 flex translate-x-3 items-center justify-center gap-2 text-primary-foreground opacity-0 transition-[opacity,transform] duration-300 motion-reduce:transition-none group-hover:translate-x-0 group-hover:opacity-100">{hoverText ?? text}<ArrowRight size={15} /></span>
    </button>
  );
}
export default InteractiveHoverButton;
