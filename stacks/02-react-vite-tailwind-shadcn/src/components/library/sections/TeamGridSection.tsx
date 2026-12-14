import { useId, type ReactNode } from "react";
import { cn } from "../../../lib/utils";
import { assumedBadge } from "./HeroSplitProof";

export type TeamMember = {
  name: string;
  role: string;
  bio?: string;
  photo?: ReactNode;
  links?: { label: string; href: string; icon?: ReactNode }[];
};

export type TeamGridSectionProps = {
  heading: string;
  subcopy?: string;
  members: TeamMember[];
  headingId?: string;
  assumed?: boolean;
  className?: string;
};

/**
 * Team grid. Real people only — invented team members are invented
 * proof. Without photos, initials render on a token surface; never use
 * stock faces as if they were the team.
 */
export function TeamGridSection({ heading, subcopy, members, headingId, assumed = false, className }: TeamGridSectionProps) {
  const autoId = useId();
  const id = headingId ?? autoId;
  const initials = (name: string) => name.split(/\s+/).slice(0, 2).map((w) => w[0]?.toUpperCase() ?? "").join("");
  return (
    <section aria-labelledby={id} data-assumed={assumed ? "team" : undefined} className={cn("bg-background text-foreground", className)}>
      <div className="mx-auto w-full max-w-[var(--container-content)] px-[var(--container-gutter)] py-[var(--space-section-lg)]">
        <div className="max-w-[var(--container-reading)]">
          <h2 id={id} className="font-[family-name:var(--font-display)] text-[length:var(--text-h1)] font-bold tracking-tight">{heading}</h2>
          {subcopy ? <p className="pt-3 text-base leading-7 text-muted-foreground">{subcopy}</p> : null}
          {assumed ? <div className="pt-4">{assumedBadge}</div> : null}
        </div>
        <ul className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {members.map((member) => (
            <li key={member.name} className="rounded-[var(--radius-card)] border border-border bg-card p-6 shadow-sm">
              <div aria-hidden="true" className="flex h-16 w-16 items-center justify-center overflow-hidden rounded-full bg-primary-subtle text-lg font-bold text-primary">
                {member.photo ?? initials(member.name)}
              </div>
              <h3 className="pt-4 text-base font-semibold">{member.name}</h3>
              <p className="text-sm text-muted-foreground">{member.role}</p>
              {member.bio ? <p className="pt-3 text-sm leading-6 text-muted-foreground">{member.bio}</p> : null}
              {member.links?.length ? (
                <ul className="flex flex-wrap gap-2 pt-4">
                  {member.links.map((l) => (
                    <li key={l.href}><a href={l.href} aria-label={`${member.name} — ${l.label}`} className="inline-flex items-center gap-1.5 rounded-full border border-border px-3 py-1 text-xs font-medium transition-colors duration-[var(--duration-fast)] hover:border-border-strong focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">{l.icon}{l.label}</a></li>
                  ))}
                </ul>
              ) : null}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
export default TeamGridSection;
