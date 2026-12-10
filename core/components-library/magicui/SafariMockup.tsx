import type { ReactNode } from "react";
import { Lock } from "lucide-react";
import { cn } from "../../../lib/utils";
export type SafariMockupProps = { children?: ReactNode; url?: string; className?: string };
export function SafariMockup({ children, url = "example.com", className }: SafariMockupProps) {
  return (
    <div className={cn("overflow-hidden rounded-[var(--radius-card)] border border-border bg-card shadow-md", className)}>
      <div className="flex items-center gap-3 border-b border-border bg-surface px-4 py-3">
        <span className="flex gap-1.5" aria-hidden="true"><span className="h-3 w-3 rounded-full bg-chart-4" /><span className="h-3 w-3 rounded-full bg-chart-3" /><span className="h-3 w-3 rounded-full bg-chart-2" /></span>
        <span className="mx-auto flex min-w-0 items-center gap-1.5 rounded-full bg-muted px-3 py-1 text-xs text-muted-foreground"><Lock size={11} aria-hidden="true" /><span className="min-w-0 truncate">{url}</span></span>
        <span className="w-12 shrink-0" aria-hidden="true" />
      </div>
      <div className="relative aspect-[16/10] bg-background">{children}</div>
    </div>
  );
}
export default SafariMockup;
