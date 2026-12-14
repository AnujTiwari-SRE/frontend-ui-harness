// Clean-room pattern (21st.dev category: Testimonials). Original implementation.
import { useId, type ReactNode } from "react";
import { Star } from "lucide-react";
import { cn } from "../../../lib/utils";

export type Testimonial = { quote: string; name: string; role?: string; rating?: number };
export type TestimonialMasonryWallProps = {
  heading: ReactNode;
  testimonials: Testimonial[];
  /** Set true while quotes are placeholder content; renders the honesty badge. */
  assumed?: boolean;
  className?: string;
};

export function TestimonialMasonryWall({ heading, testimonials, assumed = false, className }: TestimonialMasonryWallProps) {
  const headingId = useId();
  return (
    <section aria-labelledby={headingId} data-assumed={assumed ? "testimonials" : undefined}
      className={cn("bg-background px-4 py-16 sm:px-6 lg:px-8 lg:py-24", className)}>
      <div className="mx-auto max-w-6xl">
        <h2 id={headingId} className="text-center text-3xl font-semibold tracking-tight text-balance text-foreground sm:text-4xl">{heading}</h2>
        <ul className="mt-12 columns-1 gap-4 sm:columns-2 lg:columns-3">
          {testimonials.map((item) => (
            <li key={item.name + item.quote} className="mb-4 break-inside-avoid">
              <figure className="rounded-xl border border-border bg-card p-5 shadow-xs">
                {item.rating ? (
                  <p aria-label={`Rated ${item.rating} out of 5`} className="flex gap-0.5 text-primary">
                    {Array.from({ length: item.rating }).map((_, i) => (<Star key={i} aria-hidden className="size-4 fill-current" />))}
                  </p>
                ) : null}
                <blockquote className="mt-3 text-sm text-pretty text-foreground">{item.quote}</blockquote>
                <figcaption className="mt-4 flex items-center gap-3">
                  <span aria-hidden className="flex size-9 items-center justify-center rounded-full bg-primary-subtle text-xs font-medium text-primary">
                    {item.name.split(" ").map((part) => part[0]).slice(0, 2).join("")}
                  </span>
                  <span>
                    <span className="block text-sm font-medium text-foreground">{item.name}</span>
                    {item.role ? <span className="block text-xs text-muted-foreground">{item.role}</span> : null}
                  </span>
                </figcaption>
              </figure>
            </li>
          ))}
        </ul>
        {assumed ? <p data-assumed-badge className="mt-6 text-center text-xs text-muted-foreground">Sample content — replace before launch</p> : null}
      </div>
    </section>
  );
}
export default TestimonialMasonryWall;
