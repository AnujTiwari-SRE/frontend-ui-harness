// Vengeance UI pattern, re-implemented token-only (MIT, github.com/Ashutoshx11/VengeanceUI).
"use client";
import { useState } from "react";
import { cn } from "../../../lib/utils";
export type MaskedAvatar = { name: string; src?: string };
export type MaskedAvatarsProps = { people?: MaskedAvatar[]; max?: number; label?: string; className?: string };
const defaults: MaskedAvatar[] = ["Priya Nair", "Marcus Lee", "Sofia Rossi", "Ken Watanabe", "Asha Verma", "Tom Becker"].map((name) => ({ name }));
/** Stacked avatar list with masked (ring-cut) overlaps and a +N overflow chip. */
export function MaskedAvatars({ people = defaults, max = 4, label, className }: MaskedAvatarsProps) {
  const [hovered, setHovered] = useState<string | null>(null);
  const shown = people.slice(0, max);
  const extra = people.length - shown.length;
  return (
    <div className={cn("flex items-center gap-3", className)}>
      <div className="flex items-center" role="list" aria-label={label ?? `${people.length} people`}>
        {shown.map((person, i) => (
          <span key={person.name} role="listitem" title={person.name}
            onPointerEnter={() => setHovered(person.name)} onPointerLeave={() => setHovered(null)}
            className="relative flex h-10 w-10 items-center justify-center overflow-hidden rounded-full bg-primary-subtle text-xs font-semibold text-primary ring-2 ring-background transition-transform duration-200 hover:z-10 hover:-translate-y-1 motion-reduce:transition-none"
            style={{ marginLeft: i === 0 ? 0 : -10, zIndex: shown.length - i }}>
            {person.src ? <img src={person.src} alt={person.name} className="h-full w-full object-cover" />
              : <span aria-label={person.name}>{person.name.split(" ").map((w) => w[0]).join("")}</span>}
          </span>
        ))}
        {extra > 0 ? (
          <span className="relative flex h-10 w-10 items-center justify-center rounded-full bg-muted text-xs font-semibold text-muted-foreground ring-2 ring-background"
            style={{ marginLeft: -10 }} aria-label={`and ${extra} more`}>
            +{extra}
          </span>
        ) : null}
      </div>
      <p aria-live="polite" className="text-sm text-muted-foreground">
        {hovered ? <span className="font-medium text-foreground">{hovered}</span> : label ?? `${people.length} people joined`}
      </p>
    </div>
  );
}
export default MaskedAvatars;
