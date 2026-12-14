// Clean-room pattern (21st.dev categories: Testimonials, Cards). Original implementation.
import { Star } from "lucide-react";
import { cn } from "../../../lib/utils";

export type RatingSummaryCardProps = {
  average: number;
  totalReviews: number;
  /** Count of reviews per star level, index 0 = 5 stars down to 1 star. */
  distribution: [number, number, number, number, number];
  assumed?: boolean;
  className?: string;
};

export function RatingSummaryCard({ average, totalReviews, distribution, assumed = false, className }: RatingSummaryCardProps) {
  const max = Math.max(...distribution, 1);
  return (
    <article data-assumed={assumed ? "ratings" : undefined} className={cn("rounded-xl border border-border bg-card p-5 shadow-xs", className)}>
      <div className="flex items-end gap-3">
        <p className="text-4xl font-semibold tracking-tight text-foreground tabular-nums">{average.toFixed(1)}</p>
        <div className="pb-1">
          <p aria-label={`Average rating ${average} out of 5`} className="flex gap-0.5 text-primary">
            {Array.from({ length: 5 }).map((_, i) => (
              <Star key={i} aria-hidden className={cn("size-4", i < Math.round(average) && "fill-current")} />
            ))}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">{totalReviews.toLocaleString()} reviews</p>
        </div>
      </div>
      <ul className="mt-5 flex flex-col gap-2">
        {distribution.map((count, i) => {
          const stars = 5 - i;
          return (
            <li key={stars} className="flex items-center gap-3 text-xs text-muted-foreground">
              <span className="w-6 shrink-0 tabular-nums">{stars} star</span>
              <span role="img" aria-label={`${count} reviews with ${stars} stars`} className="h-2 flex-1 overflow-hidden rounded-full bg-muted">
                <span className="block h-full rounded-full bg-primary" style={{ width: `${(count / max) * 100}%` }} />
              </span>
              <span className="w-10 shrink-0 text-right tabular-nums">{count.toLocaleString()}</span>
            </li>
          );
        })}
      </ul>
      {assumed ? <p data-assumed-badge className="mt-4 text-xs text-muted-foreground">Sample content — replace before launch</p> : null}
    </article>
  );
}
export default RatingSummaryCard;
