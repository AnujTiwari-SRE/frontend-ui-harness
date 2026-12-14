// Clean-room pattern (21st.dev categories: Spinner Loaders, Lists). Original implementation.
import { cn } from "../../../lib/utils";

export type SkeletonListRowsProps = {
  rows?: number;
  label?: string;
  className?: string;
};

/** Loading placeholder rows. The container announces loading; bars are decorative. */
export function SkeletonListRows({ rows = 4, label = "Loading content", className }: SkeletonListRowsProps) {
  return (
    <div role="status" aria-label={label} aria-busy="true" className={cn("rounded-xl border border-border bg-card p-5 shadow-xs", className)}>
      <span className="sr-only">{label}…</span>
      <ul aria-hidden className="flex flex-col gap-5">
        {Array.from({ length: rows }).map((_, i) => (
          <li key={i} className="flex items-center gap-4">
            <span className="size-10 shrink-0 animate-pulse rounded-full bg-muted motion-reduce:animate-none" />
            <span className="flex flex-1 flex-col gap-2">
              <span className="h-3 w-2/5 animate-pulse rounded bg-muted motion-reduce:animate-none" />
              <span className="h-3 w-3/5 animate-pulse rounded bg-muted motion-reduce:animate-none" />
            </span>
            <span className="h-3 w-12 shrink-0 animate-pulse rounded bg-muted motion-reduce:animate-none" />
          </li>
        ))}
      </ul>
    </div>
  );
}
export default SkeletonListRows;
