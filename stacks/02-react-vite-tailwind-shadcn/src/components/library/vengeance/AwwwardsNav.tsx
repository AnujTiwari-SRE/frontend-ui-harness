// Vengeance UI pattern, re-implemented token-only (MIT, github.com/Ashutoshx11/VengeanceUI).
"use client";
import { useState, type ReactNode } from "react";
import { Plus, ArrowUpRight } from "lucide-react";
import { cn } from "../../../lib/utils";
export type AwwwardsNavItem = { label: string; href: string; description?: string };
export type AwwwardsNavProps = { brand?: ReactNode; items?: AwwwardsNavItem[]; className?: string };
const defaults: AwwwardsNavItem[] = [
  { label: "Work", href: "/work", description: "Selected projects" },
  { label: "Studio", href: "/studio", description: "Who we are" },
  { label: "Journal", href: "/journal", description: "Notes and essays" },
  { label: "Contact", href: "/contact", description: "Start a project" },
];
/** Glass bottom nav that expands upward into a mega-menu. */
export function AwwwardsNav({ brand = "Studio", items = defaults, className }: AwwwardsNavProps) {
  const [open, setOpen] = useState(false);
  return (
    <div className={cn("relative flex min-h-72 items-end justify-center rounded-[var(--radius-card)] border border-border bg-surface p-5", className)}>
      <nav aria-label="Primary"
        className={cn("w-full max-w-lg overflow-hidden rounded-[var(--radius-xl)] border border-border bg-card/80 shadow-lg backdrop-blur-md transition-[border-color] duration-300",
          open && "border-primary-border")}>
        <div className={cn("grid transition-[grid-template-rows,opacity] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
          open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0")}>
          <div className="overflow-hidden">
            <ul className="grid gap-1 p-3 sm:grid-cols-2">
              {items.map((item, i) => (
                <li key={item.label} className="transition-[opacity,transform] duration-400 ease-out motion-reduce:transition-none"
                  style={{ opacity: open ? 1 : 0, transform: open ? "translateY(0)" : "translateY(10px)", transitionDelay: open ? `${i * 60}ms` : "0ms" }}>
                  <a href={item.href} tabIndex={open ? 0 : -1}
                    className="group flex items-start justify-between gap-3 rounded-[var(--radius-control)] p-3 outline-none transition-colors hover:bg-primary-subtle focus-visible:ring-2 focus-visible:ring-ring">
                    <span>
                      <span className="block text-base font-semibold text-foreground">{item.label}</span>
                      {item.description ? <span className="mt-0.5 block text-xs text-muted-foreground">{item.description}</span> : null}
                    </span>
                    <ArrowUpRight aria-hidden className="mt-1 h-4 w-4 text-muted-foreground transition-[transform,color] duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-primary motion-reduce:transition-none" />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <div className="flex items-center justify-between px-4 py-3">
          <a href="/" className="text-sm font-semibold text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring">{brand}</a>
          <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open}
            aria-label={open ? "Close menu" : "Open menu"}
            className="inline-flex items-center gap-2 rounded-full bg-foreground px-4 py-2 text-sm font-medium text-background shadow-sm outline-none transition-transform duration-200 hover:scale-[1.03] focus-visible:ring-2 focus-visible:ring-ring active:scale-95 motion-reduce:transition-none">
            Menu
            <Plus aria-hidden className={cn("h-4 w-4 transition-transform duration-300 motion-reduce:transition-none", open && "rotate-45")} />
          </button>
        </div>
      </nav>
    </div>
  );
}
export default AwwwardsNav;
