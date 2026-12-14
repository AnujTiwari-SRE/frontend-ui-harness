// Clean-room pattern (21st.dev category: Empty States). Original implementation.
import type { LucideIcon } from "lucide-react";
import { Inbox } from "lucide-react";
import { cn } from "../../../lib/utils";

export type EmptyStatePanelProps = {
  icon?: LucideIcon;
  title: string;
  description?: string;
  action?: { label: string; href?: string; onClick?: () => void };
  className?: string;
};

export function EmptyStatePanel({ icon: Icon = Inbox, title, description, action, className }: EmptyStatePanelProps) {
  return (
    <section aria-label={title} className={cn("flex flex-col items-center gap-3 rounded-xl border border-dashed border-border-strong bg-surface px-6 py-12 text-center", className)}>
      <span className="rounded-full border border-border bg-card p-3 text-muted-foreground"><Icon aria-hidden className="size-6" /></span>
      <h2 className="text-base font-medium text-foreground">{title}</h2>
      {description ? <p className="max-w-sm text-sm text-pretty text-muted-foreground">{description}</p> : null}
      {action ? (
        action.href ? (
          <a href={action.href} className="mt-2 inline-flex items-center rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none">{action.label}</a>
        ) : (
          <button type="button" onClick={action.onClick} className="mt-2 inline-flex items-center rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none">{action.label}</button>
        )
      ) : null}
    </section>
  );
}
export default EmptyStatePanel;
