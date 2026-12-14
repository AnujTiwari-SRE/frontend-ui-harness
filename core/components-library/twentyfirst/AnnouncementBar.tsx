// Clean-room pattern (21st.dev category: Announcements). Original implementation.
import { useState } from "react";
import { ArrowRight, X } from "lucide-react";
import { cn } from "../../../lib/utils";

export type AnnouncementBarProps = {
  message: string;
  action?: { label: string; href: string };
  dismissible?: boolean;
  onDismiss?: () => void;
  className?: string;
};

export function AnnouncementBar({ message, action, dismissible = true, onDismiss, className }: AnnouncementBarProps) {
  const [visible, setVisible] = useState(true);
  if (!visible) return null;
  return (
    <div role="region" aria-label="Announcement" className={cn("bg-primary px-4 py-2 text-primary-foreground", className)}>
      <div className="mx-auto flex max-w-6xl items-center justify-center gap-3 text-center text-sm">
        <p className="min-w-0">{message}</p>
        {action ? (
          <a href={action.href} className="inline-flex shrink-0 items-center gap-1 font-medium underline underline-offset-4 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none">
            {action.label}<ArrowRight aria-hidden className="size-3.5" />
          </a>
        ) : null}
        {dismissible ? (
          <button type="button" aria-label="Dismiss announcement" onClick={() => { setVisible(false); onDismiss?.(); }}
            className="shrink-0 rounded-md p-1 transition-opacity hover:opacity-80 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none">
            <X aria-hidden className="size-4" />
          </button>
        ) : null}
      </div>
    </div>
  );
}
export default AnnouncementBar;
