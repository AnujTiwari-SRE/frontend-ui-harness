// Clean-room pattern (21st.dev categories: Galleries, Images). Original implementation.
import { useId, type ReactNode } from "react";
import { cn } from "../../../lib/utils";

export type MasonryGalleryGridProps = {
  heading?: ReactNode;
  items: { id: string; media: ReactNode; caption?: string; href?: string }[];
  className?: string;
};

export function MasonryGalleryGrid({ heading, items, className }: MasonryGalleryGridProps) {
  const headingId = useId();
  return (
    <section aria-labelledby={heading ? headingId : undefined} aria-label={heading ? undefined : "Gallery"}
      className={cn("bg-background px-4 py-16 sm:px-6 lg:px-8", className)}>
      <div className="mx-auto max-w-6xl">
        {heading ? <h2 id={headingId} className="text-3xl font-semibold tracking-tight text-balance text-foreground">{heading}</h2> : null}
        <ul className="mt-10 columns-1 gap-4 sm:columns-2 lg:columns-3">
          {items.map((item) => {
            const body = (
              <figure className="overflow-hidden rounded-xl border border-border bg-card shadow-xs">
                {item.media}
                {item.caption ? <figcaption className="p-4 text-sm text-muted-foreground">{item.caption}</figcaption> : null}
              </figure>
            );
            return (
              <li key={item.id} className="mb-4 break-inside-avoid">
                {item.href ? (
                  <a href={item.href} className="block rounded-xl transition-shadow hover:shadow-sm focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none">{body}</a>
                ) : body}
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
export default MasonryGalleryGrid;
