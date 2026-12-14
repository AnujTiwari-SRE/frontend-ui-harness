// Original gap-fill component (Frontend UI Harness v20). Token-only; no third-party code.
import { useId, type ReactNode } from "react";
import { Clock, MapPin, Navigation } from "lucide-react";
import { cn } from "../../../lib/utils";
import { assumedBadge } from "./HeroSplitProof";

export type OpeningHours = { day: string; hours: string; closed?: boolean };
export type MapHoursPanelProps = { heading: string; addressLines: string[]; hours: OpeningHours[]; directionsHref?: string; mapSlot?: ReactNode; phone?: string; headingId?: string; assumed?: boolean; className?: string };

/**
 * Address + opening-hours panel. No external map embed ships here (privacy,
 * performance, consent): pass a static image/link via mapSlot, or just the
 * directions link. Address and hours are supplied facts only.
 */
export function MapHoursPanel({ heading, addressLines, hours, directionsHref, mapSlot, phone, headingId, assumed = false, className }: MapHoursPanelProps) {
  const autoId = useId(); const id = headingId ?? autoId;
  return (
    <section aria-labelledby={id} data-assumed={assumed ? "address-hours" : undefined} className={cn("bg-background text-foreground", className)}>
      <div className="mx-auto w-full max-w-[var(--container-content)] px-[var(--container-gutter)] py-[var(--space-section-lg)]">
        <h2 id={id} className="font-[family-name:var(--font-display)] text-[length:var(--text-h1)] font-bold tracking-tight">{heading}</h2>
        {assumed ? <div className="pt-4">{assumedBadge}</div> : null}
        <div className="mt-10 grid gap-4 lg:grid-cols-2">
          <div className="overflow-hidden rounded-[var(--radius-card)] border border-border bg-surface">
            {mapSlot ?? (
              <div className="flex aspect-[16/10] flex-col items-center justify-center gap-3 p-6 text-center">
                <MapPin size={28} aria-hidden="true" className="text-primary" />
                <address className="text-sm not-italic leading-6 text-muted-foreground">{addressLines.map((l) => <span key={l} className="block">{l}</span>)}</address>
                {directionsHref ? <a href={directionsHref} className="inline-flex min-h-11 items-center gap-2 rounded-[var(--radius-control)] bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"><Navigation size={16} aria-hidden="true" />Get directions</a> : null}
              </div>
            )}
          </div>
          <div className="rounded-[var(--radius-card)] border border-border bg-card p-5 shadow-[var(--elevation-1)] sm:p-6">
            <h3 className="flex items-center gap-2 font-semibold"><Clock size={18} aria-hidden="true" className="text-primary" />Opening hours</h3>
            <dl className="pt-4">
              {hours.map((h) => (
                <div key={h.day} className="flex items-baseline justify-between gap-4 border-b border-border py-2.5 last:border-b-0">
                  <dt className="text-sm font-medium">{h.day}</dt>
                  <dd className={cn("text-sm tabular-nums", h.closed ? "font-medium text-destructive" : "text-muted-foreground")}>{h.closed ? "Closed" : h.hours}</dd>
                </div>
              ))}
            </dl>
            <address className="pt-5 text-sm not-italic leading-6 text-muted-foreground">{addressLines.map((l) => <span key={l} className="block">{l}</span>)}</address>
            {phone ? <p className="pt-2 text-sm"><a href={`tel:${phone.replace(/[^+0-9]/g, "")}`} className="rounded-sm font-semibold text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">{phone}</a></p> : null}
            {directionsHref && mapSlot ? <a href={directionsHref} className="mt-4 inline-flex items-center gap-1 rounded-sm text-sm font-semibold text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"><Navigation size={14} aria-hidden="true" />Get directions</a> : null}
          </div>
        </div>
      </div>
    </section>
  );
}
export default MapHoursPanel;
