// Original gap-fill component (Frontend UI Harness v20). Token-only; no third-party code.
import { useState } from "react";
import { ArrowRight, X } from "lucide-react";
import { cn } from "../../../lib/utils";

export type AnnouncementBarProps = { message: string; action?: { label: string; href: string }; tone?: "primary" | "subtle" | "warning"; dismissible?: boolean; onDismiss?: () => void; assumed?: boolean; className?: string };

const tones = {
  primary: "bg-primary text-primary-foreground",
  subtle: "border-b border-border bg-surface text-foreground",
  warning: "border-b border-warning-border bg-warning-subtle text-foreground",
} as const;

/** Dismissible top announcement bar with tone variants. Sections-suite version (see also twentyfirst clean-room bar). */
export function AnnouncementBar({ message, action, tone = "primary", dismissible = true, onDismiss, assumed = false, className }: AnnouncementBarProps) {
  const [visible, setVisible] = useState(true);
  if (!visible) return null;
  return (
    <div role="region" aria-label="Announcement" data-assumed={assumed ? "announcement" : undefined} className={cn("px-4 py-2", tones[tone], className)}>
      <div className="mx-auto flex max-w-[var(--container-content)] items-center justify-center gap-3 text-center text-sm">
        <p className="min-w-0">{message}
          {assumed ? <span data-assumed-badge className="ml-2 rounded-full border border-warning-border bg-warning-subtle px-2 py-0.5 text-xs font-medium text-foreground">Sample content</span> : null}
        </p>
        {action ? <a href={action.href} className="inline-flex shrink-0 items-center gap-1 rounded-sm font-semibold underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">{action.label}<ArrowRight size={14} aria-hidden="true" /></a> : null}
        {dismissible ? (
          <button type="button" aria-label="Dismiss announcement" onClick={() => { setVisible(false); onDismiss?.(); }}
            className="shrink-0 rounded-md p-1 transition-opacity duration-[var(--duration-fast)] hover:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none">
            <X size={16} aria-hidden="true" />
          </button>
        ) : null}
      </div>
    </div>
  );
}
export default AnnouncementBar;
