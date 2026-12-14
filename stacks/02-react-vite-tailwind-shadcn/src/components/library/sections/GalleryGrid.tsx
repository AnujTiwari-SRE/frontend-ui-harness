// Original gap-fill component (Frontend UI Harness v20). Token-only; no third-party code.
import { useId, type ReactNode } from "react";
import { cn } from "../../../lib/utils";
import { assumedBadge } from "./HeroSplitProof";

export type GalleryItem = { caption: string; media: ReactNode; href?: string; wide?: boolean };
export type GalleryGridProps = { heading: string; subcopy?: string; items: GalleryItem[]; headingId?: string; assumed?: boolean; className?: string };

/** Captioned gallery grid. Media is a caller slot (real photos only — no placeholder imagery ships here). */
export function GalleryGrid({ heading, subcopy, items, headingId, assumed = false, className }: GalleryGridProps) {
  const autoId = useId(); const id = headingId ?? autoId;
  return (
    <section aria-labelledby={id} data-assumed={assumed ? "gallery" : undefined} className={cn("bg-background text-foreground", className)}>
      <div className="mx-auto w-full max-w-[var(--container-content)] px-[var(--container-gutter)] py-[var(--space-section-lg)]">
        <h2 id={id} className="font-[family-name:var(--font-display)] text-[length:var(--text-h1)] font-bold tracking-tight">{heading}</h2>
        {subcopy ? <p className="max-w-2xl pt-3 leading-7 text-muted-foreground">{subcopy}</p> : null}
        {assumed ? <div className="pt-4">{assumedBadge}</div> : null}
        {items.length === 0 ? <p className="mt-8 text-muted-foreground">Photos will appear here once supplied.</p> : (
          <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((item) => {
              const figure = (
                <figure className="overflow-hidden rounded-[var(--radius-card)] border border-border bg-card">
                  <div className={cn("bg-surface", item.wide ? "aspect-[16/9]" : "aspect-[4/3]")}>{item.media}</div>
                  <figcaption className="p-4 text-sm text-muted-foreground">{item.caption}</figcaption>
                </figure>
              );
              return <li key={item.caption} className={cn(item.wide && "sm:col-span-2")}>{item.href ? <a href={item.href} className="block rounded-[var(--radius-card)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">{figure}</a> : figure}</li>;
            })}
          </ul>
        )}
      </div>
    </section>
  );
}
export default GalleryGrid;
