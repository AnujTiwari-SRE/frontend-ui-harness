// Vengeance UI pattern, re-implemented token-only (MIT, github.com/Ashutoshx11/VengeanceUI).
"use client";
import { useState, type ReactNode } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "../../../lib/utils";
export type BookPage = { title: string; body: ReactNode };
export type InteractiveBookProps = { coverTitle?: string; pages?: BookPage[]; className?: string };
const defaults: BookPage[] = [
  { title: "Chapter one", body: "The story opens here. Turn the page to keep reading." },
  { title: "Chapter two", body: "Every spread flips in 3D, driven by buttons or arrow keys." },
  { title: "Chapter three", body: "The end — for now. Flip back to read it again." },
];
/** 3D page-flip book with cover, spreads and keyboard navigation. */
export function InteractiveBook({ coverTitle = "The Little Book", pages = defaults, className }: InteractiveBookProps) {
  const [page, setPage] = useState(0); // 0 = cover, 1..n = pages
  const total = pages.length;
  const go = (next: number) => setPage(Math.min(Math.max(next, 0), total));
  return (
    <div className={cn("flex flex-col items-center gap-4", className)}>
      <div tabIndex={0} role="region" aria-label={`${coverTitle}, ${page === 0 ? "cover" : `page ${page} of ${total}`}`}
        onKeyDown={(e) => { if (e.key === "ArrowRight") go(page + 1); if (e.key === "ArrowLeft") go(page - 1); }}
        className="relative h-72 w-56 outline-none [perspective:1200px] focus-visible:ring-2 focus-visible:ring-ring">
        <div aria-hidden className="absolute inset-y-1 left-1/2 w-px bg-border-strong/60" />
        {page === 0 ? (
          <div className="flex h-full flex-col items-center justify-center gap-3 rounded-r-[var(--radius-card)] rounded-l-sm border border-primary-border bg-primary p-6 text-center text-primary-foreground shadow-lg [transform:rotateY(-8deg)]">
            <p className="text-xl font-semibold leading-tight">{coverTitle}</p>
            <span aria-hidden className="h-px w-10 bg-primary-foreground/60" />
            <p className="text-xs uppercase tracking-widest opacity-80">Open to read</p>
          </div>
        ) : (
          <article key={page} className="h-full rounded-r-[var(--radius-card)] rounded-l-sm border border-border bg-card p-6 shadow-lg [transform-origin:left_center] motion-safe:animate-[v-page-flip_550ms_ease-out] motion-reduce:animate-none">
            <style>{`@keyframes v-page-flip{from{transform:rotateY(-72deg);opacity:0.4}to{transform:rotateY(0);opacity:1}}`}</style>
            <h3 className="text-base font-semibold text-card-foreground">{pages[page - 1].title}</h3>
            <div className="mt-3 text-sm leading-relaxed text-muted-foreground">{pages[page - 1].body}</div>
            <p className="absolute bottom-4 right-6 text-xs tabular-nums text-muted-foreground">{page} / {total}</p>
          </article>
        )}
      </div>
      <div className="flex items-center gap-3">
        <button type="button" onClick={() => go(page - 1)} disabled={page === 0} aria-label="Previous page"
          className="rounded-full border border-border bg-card p-2 text-foreground shadow-xs outline-none transition-colors hover:border-border-strong focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-40">
          <ChevronLeft aria-hidden className="h-4 w-4" />
        </button>
        <span className="text-xs tabular-nums text-muted-foreground">{page === 0 ? "Cover" : `Page ${page} of ${total}`}</span>
        <button type="button" onClick={() => go(page + 1)} disabled={page === total} aria-label="Next page"
          className="rounded-full border border-border bg-card p-2 text-foreground shadow-xs outline-none transition-colors hover:border-border-strong focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-40">
          <ChevronRight aria-hidden className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
export default InteractiveBook;
