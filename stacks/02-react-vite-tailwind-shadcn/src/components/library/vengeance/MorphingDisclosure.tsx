// Vengeance UI pattern, re-implemented token-only (MIT, github.com/Ashutoshx11/VengeanceUI).
"use client";
import { useId, useState, type ReactNode } from "react";
import { Plus, Puzzle } from "lucide-react";
import { cn } from "../../../lib/utils";
export type MorphingDisclosureProps = {
  title: string; description?: ReactNode; children?: ReactNode; icon?: ReactNode;
  defaultOpen?: boolean; open?: boolean; onOpenChange?: (open: boolean) => void;
  position?: "only" | "first" | "middle" | "last"; className?: string;
};
/** Disclosure row that morphs open with a spring-feel height/opacity transition; stack via position. */
export function MorphingDisclosure({ title, description, children, icon, defaultOpen = false, open, onOpenChange, position = "only", className }: MorphingDisclosureProps) {
  const [internal, setInternal] = useState(defaultOpen);
  const isOpen = open ?? internal;
  const panelId = useId();
  const toggle = () => { const next = !isOpen; if (open === undefined) setInternal(next); onOpenChange?.(next); };
  return (
    <div className={cn("max-w-sm overflow-hidden border border-border bg-card shadow-xs transition-[box-shadow,border-color] duration-300 motion-reduce:transition-none",
      position === "only" && "rounded-[var(--radius-card)]",
      position === "first" && "rounded-t-[var(--radius-card)]",
      position === "last" && "rounded-b-[var(--radius-card)]",
      (position === "middle" || position === "last") && "-mt-px",
      isOpen && "relative z-10 border-primary-border shadow-md", className)}>
      <button type="button" onClick={toggle} aria-expanded={isOpen} aria-controls={panelId}
        className="flex w-full items-center gap-3 px-4 py-3 text-left outline-none transition-colors hover:bg-accent focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring">
        <span aria-hidden className={cn("flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition-[background-color,color] duration-300 motion-reduce:transition-none",
          isOpen ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground")}>
          {icon ?? <Puzzle className="h-4 w-4" />}
        </span>
        <span className="min-w-0 flex-1 text-sm font-medium text-foreground">{title}</span>
        <Plus aria-hidden className={cn("h-4 w-4 shrink-0 text-muted-foreground transition-transform duration-300 ease-out motion-reduce:transition-none", isOpen && "rotate-45")} />
      </button>
      <div id={panelId} role="region" aria-label={title}
        className={cn("grid transition-[grid-template-rows,opacity] duration-500 ease-out motion-reduce:transition-none",
          isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0")}>
        <div className="overflow-hidden">
          <div className={cn("px-4 pb-4 text-sm leading-relaxed text-muted-foreground transition-transform duration-500 ease-out motion-reduce:transition-none", isOpen ? "translate-y-0" : "translate-y-2")}>
            {children ?? description}
          </div>
        </div>
      </div>
    </div>
  );
}
export default MorphingDisclosure;
