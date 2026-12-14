// Vengeance UI pattern, re-implemented token-only (MIT, github.com/Ashutoshx11/VengeanceUI).
"use client";
import { useState } from "react";
import { LayoutGrid, Rows3 } from "lucide-react";
import { cn } from "../../../lib/utils";
export type CollageImage = { src: string; alt: string };
export type ImageCollageProps = { images?: CollageImage[]; className?: string };
const scatter = ["-rotate-6 translate-y-3", "rotate-3 -translate-y-2", "-rotate-2 translate-y-5", "rotate-6 translate-y-1", "-rotate-3 -translate-y-3", "rotate-2 translate-y-4"];
/** Scattered photo collage that toggles into a tidy grid (and back). */
export function ImageCollage({ images = [], className }: ImageCollageProps) {
  const [tidy, setTidy] = useState(false);
  const items = images.length ? images : Array.from({ length: 6 }, (_, i) => ({ src: "", alt: `Photo ${i + 1}` }));
  return (
    <div className={cn("rounded-[var(--radius-card)] border border-border bg-surface p-5", className)}>
      <div className="mb-4 flex items-center justify-between">
        <p className="text-sm font-medium text-foreground">{tidy ? "Grid view" : "Scattered view"}</p>
        <button type="button" onClick={() => setTidy((t) => !t)} aria-pressed={tidy}
          className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1.5 text-xs font-medium text-foreground shadow-xs outline-none transition-colors hover:border-border-strong focus-visible:ring-2 focus-visible:ring-ring">
          {tidy ? <Rows3 aria-hidden className="h-3.5 w-3.5" /> : <LayoutGrid aria-hidden className="h-3.5 w-3.5" />}
          {tidy ? "Scatter" : "Tidy up"}
        </button>
      </div>
      <div className={cn("grid grid-cols-3 gap-4", !tidy && "px-2 py-4")}>
        {items.map((img, i) => (
          <figure key={i} className={cn("overflow-hidden rounded-[var(--radius-media)] border-4 border-card bg-muted shadow-md transition-transform duration-500 ease-out motion-reduce:transition-none",
            tidy ? "rotate-0" : scatter[i % scatter.length])}>
            {img.src
              ? <img src={img.src} alt={img.alt} className="aspect-[4/3] w-full object-cover" loading="lazy" />
              : <div role="img" aria-label={img.alt} className="flex aspect-[4/3] w-full items-center justify-center bg-gradient-to-br from-primary-subtle to-accent text-sm font-semibold text-muted-foreground">{img.alt}</div>}
          </figure>
        ))}
      </div>
    </div>
  );
}
export default ImageCollage;
