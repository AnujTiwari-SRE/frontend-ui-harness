// Smooth UI pattern, re-implemented token-only (MIT, github.com/educlopez/smoothui).
"use client";
import { cn } from "../../../lib/utils";
export type AnimatedAvatarGroupItem = { label: string; detail?: string; meta?: string; href?: string };
export type AnimatedAvatarGroupProps = {
  heading: string;
  description?: string;
  items: AnimatedAvatarGroupItem[];
  className?: string;
};
/** Avatar group with presence and role detail. */
export function AnimatedAvatarGroup({ heading, description, items, className }: AnimatedAvatarGroupProps) {
  return (<div className={cn("rounded-xl border border-border bg-card p-5", className)} aria-label={heading}>
    <h2 className="text-lg font-semibold text-foreground">{heading}</h2>
    {description ? <p className="mt-1 text-sm text-muted-foreground">{description}</p> : null}
    <ul className="mt-4 flex flex-wrap gap-4">
      {items.map((it) => (<li key={it.label} className="flex items-center gap-3">
        <span aria-hidden className="relative flex h-11 w-11 items-center justify-center rounded-full bg-primary-subtle font-semibold text-primary">{it.label.slice(0, 1)}
          {it.meta ? <span className="absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-card bg-success" /> : null}</span>
        <span><span className="block font-medium text-foreground">{it.label}</span>
        {it.detail ? <span className="block text-sm text-muted-foreground">{it.detail}</span> : null}</span>
      </li>))}
    </ul>
  </div>);
}
export default AnimatedAvatarGroup;
