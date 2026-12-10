import * as React from "react"
import {
  AlertTriangle,
  CheckCircle2,
  Info,
  X,
  XCircle,
} from "lucide-react"
import { cn } from "../../../lib/utils"

export type ToastTone = "success" | "warning" | "destructive" | "info"

export interface StackedToast {
  id: string
  title: string
  body?: string
  tone: ToastTone
}

export interface StackedToastViewportProps {
  toasts: StackedToast[]
  onDismiss: (id: string) => void
  className?: string
}

const toneMeta: Record<
  ToastTone,
  { Icon: typeof Info; surface: string; iconClass: string }
> = {
  success: {
    Icon: CheckCircle2,
    surface: "border-success-border bg-success-subtle",
    iconClass: "text-success",
  },
  warning: {
    Icon: AlertTriangle,
    surface: "border-warning-border bg-warning-subtle",
    iconClass: "text-warning",
  },
  destructive: {
    Icon: XCircle,
    surface: "border-destructive-border bg-destructive-subtle",
    iconClass: "text-destructive",
  },
  info: {
    Icon: Info,
    surface: "border-info-border bg-info-subtle",
    iconClass: "text-info",
  },
}

function ToastCard({
  toast,
  onDismiss,
}: {
  toast: StackedToast
  onDismiss: (id: string) => void
}) {
  const [entered, setEntered] = React.useState(false)
  const meta = toneMeta[toast.tone]

  React.useEffect(() => {
    const frame = requestAnimationFrame(() => setEntered(true))
    return () => cancelAnimationFrame(frame)
  }, [])

  return (
    <div
      role="status"
      className={cn(
        "pointer-events-auto flex w-80 max-w-[calc(100dvw-2rem)] items-start gap-3 rounded-lg border p-4 shadow-md backdrop-blur-[var(--surface-blur)] transition-[transform,opacity] duration-200 motion-reduce:transition-none",
        meta.surface,
        entered ? "translate-y-0 opacity-100" : "translate-y-2 opacity-0"
      )}
    >
      <meta.Icon
        className={cn("mt-0.5 h-4 w-4 shrink-0", meta.iconClass)}
        aria-hidden
      />
      <div className="min-w-0 flex-1">
        <p className="text-sm font-medium text-foreground">{toast.title}</p>
        {toast.body ? (
          <p className="mt-0.5 text-sm text-muted-foreground">{toast.body}</p>
        ) : null}
      </div>
      <button
        type="button"
        onClick={() => onDismiss(toast.id)}
        aria-label={`Dismiss: ${toast.title}`}
        className="shrink-0 rounded-md p-1 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <X className="h-4 w-4" aria-hidden />
      </button>
    </div>
  )
}

export function StackedToastViewport({
  toasts,
  onDismiss,
  className,
}: StackedToastViewportProps) {
  return (
    <div
      aria-live="polite"
      aria-label="Notifications"
      className={cn(
        "pointer-events-none fixed bottom-4 right-4 z-50 flex flex-col items-end gap-2",
        className
      )}
    >
      {toasts.map((toast) => (
        <ToastCard key={toast.id} toast={toast} onDismiss={onDismiss} />
      ))}
    </div>
  )
}

export default StackedToastViewport
