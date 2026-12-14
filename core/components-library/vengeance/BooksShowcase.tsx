// Vengeance UI pattern, re-implemented token-only (MIT, github.com/Ashutoshx11/VengeanceUI).
"use client";
import { useState } from "react";
import { BookOpen } from "lucide-react";
import { cn } from "../../../lib/utils";
export type ShowcaseBook = { title: string; author?: string };
export type BooksShowcaseProps = { books?: ShowcaseBook[]; className?: string };
const defaults: ShowcaseBook[] = [
  { title: "Design Systems", author: "A. Author" },
  { title: "Motion Craft", author: "B. Writer" },
  { title: "Type & Space", author: "C. Editor" },
  { title: "Colour Theory", author: "D. Painter" },
  { title: "Grid Works", author: "E. Maker" },
];
const covers = ["bg-primary text-primary-foreground", "bg-accent text-accent-foreground", "bg-foreground text-background", "bg-secondary text-secondary-foreground", "bg-primary-subtle text-foreground"];
/** 3D bookshelf showcase (CSS-3D re-implementation of the Three.js original):
    hover or focus a book to pull it off the shelf and turn it toward you. */
export function BooksShowcase({ books = defaults, className }: BooksShowcaseProps) {
  const [active, setActive] = useState<number | null>(null);
  return (
    <div className={cn("rounded-[var(--radius-card)] border border-border bg-surface p-5", className)}>
      <div className="flex items-end justify-center gap-3 px-2 pt-6 [perspective:1000px]" role="list" aria-label="Books">
        {books.map((book, i) => {
          const isActive = active === i;
          return (
            <button key={book.title} type="button" role="listitem"
              aria-label={`${book.title}${book.author ? ` by ${book.author}` : ""}`}
              onPointerEnter={() => setActive(i)} onPointerLeave={() => setActive(null)}
              onFocus={() => setActive(i)} onBlur={() => setActive(null)}
              className="group relative h-52 w-24 shrink-0 outline-none [transform-style:preserve-3d] focus-visible:ring-2 focus-visible:ring-ring sm:w-28">
              <span aria-hidden className={cn("absolute inset-0 flex flex-col justify-between rounded-r-md rounded-l-sm border border-border-strong/40 p-3 text-left shadow-lg transition-transform duration-500 ease-out motion-reduce:transition-none", covers[i % covers.length])}
                style={{ transform: isActive ? "translateZ(70px) rotateY(-24deg) translateY(-14px)" : "rotateY(-38deg)", transformOrigin: "left center" }}>
                <BookOpen className="h-5 w-5 opacity-70" />
                <span>
                  <span className="block text-sm font-semibold leading-tight">{book.title}</span>
                  {book.author ? <span className="mt-1 block text-[11px] opacity-75">{book.author}</span> : null}
                </span>
              </span>
              <span aria-hidden className="absolute inset-y-0 left-0 w-3 rounded-l-sm bg-foreground/25 transition-transform duration-500 motion-reduce:transition-none"
                style={{ transform: isActive ? "translateZ(70px) translateY(-14px)" : "none" }} />
            </button>
          );
        })}
      </div>
      <div aria-hidden className="mx-2 mt-1 h-2.5 rounded-sm bg-border-strong/60 shadow-sm" />
      <p aria-live="polite" className="mt-4 h-5 text-center text-sm font-medium text-foreground">
        {active !== null ? `${books[active].title}${books[active].author ? ` — ${books[active].author}` : ""}` : "Hover a book"}
      </p>
    </div>
  );
}
export default BooksShowcase;
