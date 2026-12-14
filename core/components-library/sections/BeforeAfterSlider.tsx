// Original gap-fill component (Frontend UI Harness v20). Token-only; no third-party code.
import { useId, useState, type ReactNode } from "react";
import { ChevronsLeftRight } from "lucide-react";
import { cn } from "../../../lib/utils";
import { assumedBadge } from "./HeroSplitProof";

export type BeforeAfterSliderProps = { heading?: string; before: ReactNode; after: ReactNode; beforeLabel?: string; afterLabel?: string; initial?: number; assumed?: boolean; className?: string };

/**
 * Before/after comparison driven by a real range input, so keyboard and
 * screen-reader users get the same control as pointer users. The clip is
 * transform/clip-path only; no animation runs, so reduced motion is safe.
 */
export function BeforeAfterSlider({ heading, before, after, beforeLabel = "Before", afterLabel = "After", initial = 50, assumed = false, className }: BeforeAfterSliderProps) {
  const id = useId();
  const [value, setValue] = useState(Math.min(100, Math.max(0, initial)));
  return (
    <section aria-labelledby={heading ? id : undefined} aria-label={heading ? undefined : "Before and after comparison"} data-assumed={assumed ? "before-after" : undefined} className={cn("bg-background text-foreground", className)}>
      <div className="mx-auto w-full max-w-[var(--container-content)] px-[var(--container-gutter)] py-[var(--space-section-lg)]">
        {heading ? <h2 id={id} className="pb-6 font-[family-name:var(--font-display)] text-[length:var(--text-h1)] font-bold tracking-tight">{heading}</h2> : null}
        {assumed ? <div className="pb-4">{assumedBadge}</div> : null}
        <div className="relative aspect-[4/3] overflow-hidden rounded-[var(--radius-card)] border border-border bg-surface sm:aspect-[16/9]">
          <div className="absolute inset-0">{after}</div>
          <div className="absolute inset-0" style={{ clipPath: `inset(0 ${100 - value}% 0 0)` }}>{before}</div>
          <span className="absolute left-3 top-3 rounded-full border border-border bg-card px-2.5 py-1 text-xs font-semibold">{beforeLabel}</span>
          <span className="absolute right-3 top-3 rounded-full border border-border bg-card px-2.5 py-1 text-xs font-semibold">{afterLabel}</span>
          <span aria-hidden="true" className="absolute inset-y-0 w-0.5 bg-primary" style={{ left: `${value}%` }} />
          <span aria-hidden="true" className="absolute top-1/2 flex size-10 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-border bg-card shadow-[var(--elevation-2)]" style={{ left: `${value}%` }}>
            <ChevronsLeftRight size={18} aria-hidden="true" />
          </span>
        </div>
        <label htmlFor={`${id}-range`} className="mt-4 block text-sm font-medium">Reveal {afterLabel.toLowerCase()} <span className="tabular-nums text-muted-foreground">({value}%)</span></label>
        <input id={`${id}-range`} type="range" min={0} max={100} step={1} value={value} onChange={(e) => setValue(Number(e.target.value))}
          aria-valuetext={`${value}% ${beforeLabel}, ${100 - value}% ${afterLabel}`}
          className="mt-2 w-full accent-[var(--primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" />
      </div>
    </section>
  );
}
export default BeforeAfterSlider;
