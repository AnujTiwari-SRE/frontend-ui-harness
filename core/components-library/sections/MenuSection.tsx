// Original gap-fill component (Frontend UI Harness v20). Token-only; no third-party code.
import { useId } from "react";
import { cn } from "../../../lib/utils";
import { assumedBadge } from "./HeroSplitProof";

export type MenuItem = { name: string; description?: string; price: string; tags?: string[]; unavailable?: boolean };
export type MenuGroup = { title: string; note?: string; items: MenuItem[] };
export type MenuSectionProps = { heading: string; subcopy?: string; groups: MenuGroup[]; footnote?: string; headingId?: string; assumed?: boolean; className?: string };

/** Price list for restaurants, salons and clinics. Prices are caller-supplied strings — never invented here. */
export function MenuSection({ heading, subcopy, groups, footnote, headingId, assumed = false, className }: MenuSectionProps) {
  const autoId = useId(); const id = headingId ?? autoId;
  return (
    <section aria-labelledby={id} data-assumed={assumed ? "menu-prices" : undefined} className={cn("bg-background text-foreground", className)}>
      <div className="mx-auto w-full max-w-[var(--container-content)] px-[var(--container-gutter)] py-[var(--space-section-lg)]">
        <h2 id={id} className="font-[family-name:var(--font-display)] text-[length:var(--text-h1)] font-bold tracking-tight">{heading}</h2>
        {subcopy ? <p className="max-w-2xl pt-3 leading-7 text-muted-foreground">{subcopy}</p> : null}
        {assumed ? <div className="pt-4">{assumedBadge}</div> : null}
        <div className="mt-10 grid gap-x-12 gap-y-12 lg:grid-cols-2">
          {groups.map((g) => (
            <div key={g.title}>
              <h3 className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">{g.title}</h3>
              {g.note ? <p className="pt-1 text-sm text-muted-foreground">{g.note}</p> : null}
              <ul className="pt-4">
                {g.items.map((item) => (
                  <li key={item.name} className={cn("py-3", item.unavailable && "opacity-60")}>
                    <div className="flex items-baseline gap-3">
                      <span className="font-medium">{item.name}</span>
                      <span aria-hidden="true" className="flex-1 border-b border-dotted border-border-strong" />
                      <span className="shrink-0 font-semibold tabular-nums">{item.price}</span>
                    </div>
                    {item.description ? <p className="max-w-md pt-1 text-sm leading-6 text-muted-foreground">{item.description}</p> : null}
                    {item.tags?.length || item.unavailable ? (
                      <p className="flex flex-wrap gap-2 pt-2">
                        {item.unavailable ? <span className="rounded-full border border-warning-border bg-warning-subtle px-2 py-0.5 text-xs font-medium">Currently unavailable</span> : null}
                        {item.tags?.map((t) => <span key={t} className="rounded-full border border-border bg-surface px-2 py-0.5 text-xs text-muted-foreground">{t}</span>)}
                      </p>
                    ) : null}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        {footnote ? <p className="pt-10 text-sm text-muted-foreground">{footnote}</p> : null}
      </div>
    </section>
  );
}
export default MenuSection;
