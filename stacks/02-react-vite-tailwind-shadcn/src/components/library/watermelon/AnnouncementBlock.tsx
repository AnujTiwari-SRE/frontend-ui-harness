// Watermelon UI pattern, re-implemented token-only (MIT, github.com/WatermelonCorp/watermelon-platform).
"use client";
import { cn } from "../../../lib/utils";
export type AnnouncementBlockItem = { label: string; detail?: string; meta?: string; href?: string };
export type AnnouncementBlockProps = {
  heading: string;
  description?: string;
  items: AnnouncementBlockItem[];
  onAction?: (label: string) => void;
  variant?: "bar" | "list" | "banner";
  className?: string;
};
/** Announcement bars and lists with dismissal-ready rows. */
export function AnnouncementBlock({ heading, description, items, onAction, variant, className }: AnnouncementBlockProps) {
  return (<section data-variant={variant} className={cn("bg-background px-4 py-16 sm:px-6 lg:px-8", className)} aria-label={heading}>
    <div className="mx-auto max-w-5xl"><h2 className="text-3xl font-semibold tracking-tight text-foreground">{heading}</h2>{description ? <p className="mt-2 max-w-2xl text-pretty text-muted-foreground">{description}</p> : null}
    <ul className="mt-8 divide-y divide-border rounded-xl border border-border bg-card">
      {items.map((it) => (<li key={it.label} className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
        <div className="min-w-0"><p className="font-medium text-foreground">{it.label}</p>
        {it.detail ? <p className="text-sm text-muted-foreground">{it.detail}</p> : null}</div>
        <div className="flex items-center gap-3">{it.meta ? <span className="rounded-full bg-muted px-2 py-0.5 text-xs tabular-nums text-muted-foreground">{it.meta}</span> : null}
        <button type="button" onClick={() => onAction?.(it.label)} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-border bg-card px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">Read more</button></div>
      </li>))}
    </ul>
    </div></section>);
}
export default AnnouncementBlock;
