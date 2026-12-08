"use client"
import type { ReactNode } from "react"
import { CircleCheck, Info, OctagonAlert, TriangleAlert } from "lucide-react"

export type AlertVariant = "info" | "warning" | "destructive" | "success"
const STYLES: Record<AlertVariant, { box: string; bar: string; icon: typeof Info; iconClass: string }> = {
  info: { box: "bg-info-subtle border-info-border", bar: "bg-info", icon: Info, iconClass: "text-info" },
  warning: { box: "bg-warning-subtle border-warning-border", bar: "bg-warning", icon: TriangleAlert, iconClass: "text-warning" },
  destructive: { box: "bg-destructive-subtle border-destructive-border", bar: "bg-destructive", icon: OctagonAlert, iconClass: "text-destructive" },
  success: { box: "bg-success-subtle border-success-border", bar: "bg-success", icon: CircleCheck, iconClass: "text-success" },
}

export function AlertSurface({ variant, title, children, actions }: { variant: AlertVariant; title: string; children?: ReactNode; actions?: ReactNode }) {
  const s = STYLES[variant]
  const Icon = s.icon
  return (
    <div role={variant === "destructive" ? "alert" : "status"} className={"relative flex gap-3 overflow-hidden rounded-xl border p-4 pl-5 " + s.box}>
      <span aria-hidden="true" className={"absolute inset-y-0 left-0 w-[3px] " + s.bar} />
      <Icon className={"mt-0.5 h-5 w-5 shrink-0 " + s.iconClass} aria-hidden="true" />
      <div className="min-w-0 flex-1 space-y-1">
        <p className="text-sm font-medium text-foreground">{title}</p>
        {children ? <div className="text-sm text-muted-foreground">{children}</div> : null}
      </div>
      {actions ? <div className="flex shrink-0 items-start gap-2">{actions}</div> : null}
    </div>
  )
}
