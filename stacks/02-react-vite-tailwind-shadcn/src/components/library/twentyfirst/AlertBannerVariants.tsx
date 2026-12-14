// Clean-room pattern (21st.dev category: Alerts). Original implementation.
import { useState, type ReactNode } from "react";
import { AlertTriangle, CheckCircle2, Info, X, XCircle } from "lucide-react";
import { cn } from "../../../lib/utils";

export type AlertBannerVariant = "info" | "success" | "warning" | "destructive";
export type AlertBannerVariantsProps = {
  variant?: AlertBannerVariant;
  title: string;
  description?: ReactNode;
  action?: { label: string; href: string };
  dismissible?: boolean;
  className?: string;
};

const STYLES: Record<AlertBannerVariant, { box: string; icon: typeof Info }> = {
  info: { box: "border-info-border bg-info-subtle text-info", icon: Info },
  success: { box: "border-success-border bg-success-subtle text-success", icon: CheckCircle2 },
  warning: { box: "border-warning-border bg-warning-subtle text-warning", icon: AlertTriangle },
  destructive: { box: "border-destructive-border bg-destructive-subtle text-destructive", icon: XCircle },
};

export function AlertBannerVariants({ variant = "info", title, description, action, dismissible = false, className }: AlertBannerVariantsProps) {
  const [visible, setVisible] = useState(true);
  if (!visible) return null;
  const { box, icon: Icon } = STYLES[variant];
  return (
    <div role={variant === "destructive" ? "alert" : "status"} className={cn("flex items-start gap-3 rounded-xl border px-4 py-3", box, className)}>
      <Icon aria-hidden className="mt-0.5 size-5 shrink-0" />
      <div className="min-w-0 flex-1">
        <p className="text-sm font-medium">{title}</p>
        {description ? <p className="mt-1 text-sm text-pretty opacity-90">{description}</p> : null}
        {action ? (
          <a href={action.href} className="mt-2 inline-block text-sm font-medium underline underline-offset-4 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none">{action.label}</a>
        ) : null}
      </div>
      {dismissible ? (
        <button type="button" aria-label="Dismiss alert" onClick={() => setVisible(false)}
          className="shrink-0 rounded-md p-1 transition-opacity hover:opacity-80 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none">
          <X aria-hidden className="size-4" />
        </button>
      ) : null}
    </div>
  );
}
export default AlertBannerVariants;
