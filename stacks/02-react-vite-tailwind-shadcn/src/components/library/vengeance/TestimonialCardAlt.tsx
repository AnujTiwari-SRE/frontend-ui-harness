// Vengeance UI pattern, re-implemented token-only (MIT, github.com/Ashutoshx11/VengeanceUI).
"use client";
import { ArrowUpRight } from "lucide-react";
import { cn } from "../../../lib/utils";
export type TestimonialCardAltItem = {
  quote: string; name: string; role?: string; avatarSrc?: string;
  href?: string; hrefLabel?: string; big?: boolean;
};
export type TestimonialCardAltProps = { items: TestimonialCardAltItem[]; assumed?: boolean; className?: string };
const initials = (name: string) => name.split(" ").map((p) => p[0]).slice(0, 2).join("").toUpperCase();
/** Inverted testimonial cards in a snap-scrolling row. Content is props-only: no invented proof defaults. */
export function TestimonialCardAlt({ items, assumed = false, className }: TestimonialCardAltProps) {
  if (items.length === 0) return null;
  return (
    <div data-assumed={assumed ? "testimonials" : undefined} className={className}>
      <div role="region" aria-label="Testimonials" tabIndex={0}
        className="flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2 outline-none focus-visible:ring-2 focus-visible:ring-ring">
        {items.map((item) => (
          <figure key={`${item.name}-${item.quote.slice(0, 24)}`}
            className={cn("flex shrink-0 snap-start flex-col justify-between rounded-[var(--radius-card)] bg-foreground px-5 py-5 text-background shadow-md transition-transform duration-300 hover:-translate-y-0.5 motion-reduce:transition-none motion-reduce:hover:translate-y-0",
              item.big ? "w-96" : "w-72")}>
            <blockquote className="text-sm leading-relaxed opacity-90">{item.quote}</blockquote>
            <figcaption className="mt-5 flex items-center gap-3 border-t border-background/15 pt-4">
              {item.avatarSrc ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={item.avatarSrc} alt="" draggable={false} className="h-9 w-9 shrink-0 rounded-full object-cover" />
              ) : (
                <span aria-hidden className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-background/15 text-xs font-semibold">{initials(item.name)}</span>
              )}
              <span className="min-w-0 flex-1">
                <span className="block min-w-0 truncate text-sm font-semibold">{item.name}</span>
                {item.role ? <span className="block min-w-0 truncate text-xs opacity-60">{item.role}</span> : null}
              </span>
              {item.href ? (
                <a href={item.href} target="_blank" rel="noopener noreferrer"
                  aria-label={item.hrefLabel ?? `Open link from ${item.name}`}
                  className="shrink-0 rounded-full p-1 opacity-60 outline-none transition-opacity hover:opacity-100 focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none">
                  <ArrowUpRight aria-hidden className="h-4 w-4" />
                </a>
              ) : null}
            </figcaption>
          </figure>
        ))}
      </div>
      {assumed ? <p data-assumed-badge className="mt-2 text-xs text-muted-foreground">Sample content — replace before launch</p> : null}
    </div>
  );
}
export default TestimonialCardAlt;
