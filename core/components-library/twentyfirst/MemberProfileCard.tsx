// Clean-room pattern (21st.dev categories: Profiles, Avatars). Original implementation.
import type { ReactNode } from "react";
import { cn } from "../../../lib/utils";

export type MemberProfileCardProps = {
  name: string;
  role?: string;
  bio?: string;
  avatar?: ReactNode;
  stats?: { label: string; value: string }[];
  primaryAction?: { label: string; href?: string; onClick?: () => void };
  secondaryAction?: { label: string; href: string };
  assumed?: boolean;
  className?: string;
};

export function MemberProfileCard({ name, role, bio, avatar, stats = [], primaryAction, secondaryAction, assumed = false, className }: MemberProfileCardProps) {
  return (
    <article data-assumed={assumed ? "profile" : undefined} className={cn("rounded-xl border border-border bg-card p-5 shadow-xs", className)}>
      <div className="flex items-center gap-4">
        {avatar ?? (
          <span aria-hidden className="flex size-14 shrink-0 items-center justify-center rounded-full bg-primary-subtle text-base font-medium text-primary">
            {name.split(" ").map((part) => part[0]).slice(0, 2).join("")}
          </span>
        )}
        <div className="min-w-0">
          <h2 className="min-w-0 truncate text-base font-medium text-foreground">{name}</h2>
          {role ? <p className="min-w-0 truncate text-sm text-muted-foreground">{role}</p> : null}
        </div>
      </div>
      {bio ? <p className="mt-4 text-sm text-pretty text-muted-foreground">{bio}</p> : null}
      {stats.length ? (
        <dl className="mt-5 grid grid-cols-3 gap-4 border-y border-border py-4 text-center">
          {stats.map((stat) => (
            <div key={stat.label}>
              <dd className="text-base font-semibold text-foreground tabular-nums">{stat.value}</dd>
              <dt className="mt-0.5 text-xs text-muted-foreground">{stat.label}</dt>
            </div>
          ))}
        </dl>
      ) : null}
      {primaryAction || secondaryAction ? (
        <div className="mt-5 flex gap-2">
          {primaryAction ? (
            primaryAction.href ? (
              <a href={primaryAction.href} className="flex-1 rounded-lg bg-primary px-4 py-2 text-center text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none">{primaryAction.label}</a>
            ) : (
              <button type="button" onClick={primaryAction.onClick} className="flex-1 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none">{primaryAction.label}</button>
            )
          ) : null}
          {secondaryAction ? (
            <a href={secondaryAction.href} className="flex-1 rounded-lg border border-border px-4 py-2 text-center text-sm font-medium text-foreground transition-colors hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none">{secondaryAction.label}</a>
          ) : null}
        </div>
      ) : null}
      {assumed ? <p data-assumed-badge className="mt-4 text-xs text-muted-foreground">Sample content — replace before launch</p> : null}
    </article>
  );
}
export default MemberProfileCard;
