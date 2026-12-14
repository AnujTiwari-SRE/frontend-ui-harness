// Clean-room pattern (21st.dev category: Team Sections). Original implementation.
import { useId, type ReactNode } from "react";
import { cn } from "../../../lib/utils";

export type TeamMember = { name: string; role: string; bio?: string; photo?: ReactNode; href?: string };
export type TeamGridCardsProps = {
  heading: ReactNode;
  description?: string;
  members: TeamMember[];
  assumed?: boolean;
  className?: string;
};

export function TeamGridCards({ heading, description, members, assumed = false, className }: TeamGridCardsProps) {
  const headingId = useId();
  return (
    <section aria-labelledby={headingId} data-assumed={assumed ? "team" : undefined}
      className={cn("bg-background px-4 py-16 sm:px-6 lg:px-8 lg:py-24", className)}>
      <div className="mx-auto max-w-6xl">
        <div className="mx-auto flex max-w-2xl flex-col items-center gap-4 text-center">
          <h2 id={headingId} className="text-3xl font-semibold tracking-tight text-balance text-foreground sm:text-4xl">{heading}</h2>
          {description ? <p className="text-base text-pretty text-muted-foreground">{description}</p> : null}
        </div>
        <ul className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {members.map((member) => {
            const body = (
              <>
                {member.photo ? (
                  <span className="block overflow-hidden rounded-lg">{member.photo}</span>
                ) : (
                  <span aria-hidden className="flex aspect-square items-center justify-center rounded-lg bg-primary-subtle text-2xl font-medium text-primary">
                    {member.name.split(" ").map((part) => part[0]).slice(0, 2).join("")}
                  </span>
                )}
                <h3 className="mt-4 text-base font-medium text-foreground">{member.name}</h3>
                <p className="text-sm text-primary">{member.role}</p>
                {member.bio ? <p className="mt-2 text-sm text-pretty text-muted-foreground">{member.bio}</p> : null}
              </>
            );
            return (
              <li key={member.name} className="rounded-xl border border-border bg-card p-5 shadow-xs transition-shadow hover:shadow-sm">
                {member.href ? (
                  <a href={member.href} className="block rounded-md focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none">{body}</a>
                ) : body}
              </li>
            );
          })}
        </ul>
        {assumed ? <p data-assumed-badge className="mt-6 text-center text-xs text-muted-foreground">Sample content — replace before launch</p> : null}
      </div>
    </section>
  );
}
export default TeamGridCards;
