// Clean-room pattern (21st.dev categories: Alerts, Empty States). Original implementation.
import { AlertTriangle, RotateCcw } from "lucide-react";
import { cn } from "../../../lib/utils";

export type ErrorStatePanelProps = {
  title?: string;
  description?: string;
  onRetry?: () => void;
  retryLabel?: string;
  className?: string;
};

export function ErrorStatePanel({ title = "Something went wrong", description = "The content could not be loaded. Check your connection and try again.", onRetry, retryLabel = "Try again", className }: ErrorStatePanelProps) {
  return (
    <section role="alert" aria-label={title} className={cn("flex flex-col items-center gap-3 rounded-xl border border-destructive-border bg-destructive-subtle px-6 py-12 text-center", className)}>
      <span className="rounded-full border border-destructive-border bg-card p-3 text-destructive"><AlertTriangle aria-hidden className="size-6" /></span>
      <h2 className="text-base font-medium text-foreground">{title}</h2>
      <p className="max-w-sm text-sm text-pretty text-muted-foreground">{description}</p>
      {onRetry ? (
        <button type="button" onClick={onRetry} className="mt-2 inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none">
          <RotateCcw aria-hidden className="size-4" />{retryLabel}
        </button>
      ) : null}
    </section>
  );
}
export default ErrorStatePanel;
