// Original gap-fill component (Frontend UI Harness v20). Token-only; no third-party code.
import { Phone } from "lucide-react";
import { cn } from "../../../lib/utils";

export type StickyCtaBarProps = { label: string; primary: { label: string; href: string }; secondary?: { label: string; href: string }; assumed?: boolean; className?: string };

/**
 * Bottom sticky action bar (mobile-first). Render once near the page root;
 * add bottom padding to the page so it never covers footer content.
 * Respects the device safe-area inset.
 */
export function StickyCtaBar({ label, primary, secondary, assumed = false, className }: StickyCtaBarProps) {
  return (
    <div role="region" aria-label={label} data-assumed={assumed ? "sticky-cta" : undefined}
      className={cn("fixed inset-x-0 bottom-0 z-40 border-t border-border bg-card/95 backdrop-blur", className)}
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}>
      <div className="mx-auto flex w-full max-w-[var(--container-content)] items-center gap-3 px-[var(--container-gutter)] py-3">
        <p className="hidden min-w-0 flex-1 truncate text-sm font-medium sm:block">{label}
          {assumed ? <span data-assumed-badge className="ml-2 rounded-full border border-warning-border bg-warning-subtle px-2 py-0.5 text-xs font-medium">Sample content</span> : null}
        </p>
        {secondary ? (
          <a href={secondary.href} className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-[var(--radius-control)] border border-border bg-surface px-4 py-2.5 text-sm font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:flex-none">
            <Phone size={16} aria-hidden="true" />{secondary.label}
          </a>
        ) : null}
        <a href={primary.href} className="inline-flex min-h-11 flex-1 items-center justify-center rounded-[var(--radius-control)] bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition-opacity duration-[var(--duration-fast)] hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none sm:flex-none">{primary.label}</a>
      </div>
    </div>
  );
}
export default StickyCtaBar;
