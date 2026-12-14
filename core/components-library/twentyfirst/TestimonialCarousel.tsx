// Clean-room pattern (21st.dev categories: Testimonials, Carousels). Original implementation.
import { useId, useState, type ReactNode } from "react";
import { ArrowLeft, ArrowRight, Quote } from "lucide-react";
import { cn } from "../../../lib/utils";
import type { Testimonial } from "./TestimonialMasonryWall";

export type TestimonialCarouselProps = {
  heading?: ReactNode;
  testimonials: Testimonial[];
  assumed?: boolean;
  className?: string;
};

export function TestimonialCarousel({ heading, testimonials, assumed = false, className }: TestimonialCarouselProps) {
  const headingId = useId();
  const [index, setIndex] = useState(0);
  const current = testimonials[index];
  const move = (delta: number) => setIndex((i) => (i + delta + testimonials.length) % testimonials.length);
  return (
    <section aria-labelledby={heading ? headingId : undefined} aria-label={heading ? undefined : "Customer stories"}
      data-assumed={assumed ? "testimonials" : undefined}
      className={cn("bg-surface px-4 py-16 sm:px-6 lg:px-8 lg:py-24", className)}>
      <div className="mx-auto flex max-w-3xl flex-col items-center gap-6 text-center">
        {heading ? <h2 id={headingId} className="text-3xl font-semibold tracking-tight text-balance text-foreground">{heading}</h2> : null}
        <Quote aria-hidden className="size-8 text-primary" />
        {current ? (
          <figure aria-live="polite">
            <blockquote className="text-xl text-pretty text-foreground sm:text-2xl">{current.quote}</blockquote>
            <figcaption className="mt-6">
              <span className="block text-sm font-medium text-foreground">{current.name}</span>
              {current.role ? <span className="block text-sm text-muted-foreground">{current.role}</span> : null}
            </figcaption>
          </figure>
        ) : null}
        <div className="flex items-center gap-4">
          <button type="button" aria-label="Previous testimonial" onClick={() => move(-1)}
            className="rounded-full border border-border bg-card p-2 text-foreground transition-colors hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none">
            <ArrowLeft aria-hidden className="size-4" />
          </button>
          <div className="flex gap-2" role="group" aria-label="Choose testimonial">
            {testimonials.map((item, i) => (
              <button key={item.name} type="button" aria-label={`Show testimonial from ${item.name}`} aria-current={i === index} onClick={() => setIndex(i)}
                className={cn("size-2 rounded-full transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none", i === index ? "bg-primary" : "bg-border-strong")} />
            ))}
          </div>
          <button type="button" aria-label="Next testimonial" onClick={() => move(1)}
            className="rounded-full border border-border bg-card p-2 text-foreground transition-colors hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none">
            <ArrowRight aria-hidden className="size-4" />
          </button>
        </div>
        {assumed ? <p data-assumed-badge className="text-xs text-muted-foreground">Sample content — replace before launch</p> : null}
      </div>
    </section>
  );
}
export default TestimonialCarousel;
