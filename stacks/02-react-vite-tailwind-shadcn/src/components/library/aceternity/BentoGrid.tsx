import * as React from "react"
import { cn } from "../../../lib/utils"

export function BentoGrid({
  children,
  className,
}: {
  children?: React.ReactNode
  className?: string
}) {
  return <div className={cn("grid auto-rows-[16rem] gap-4 md:grid-cols-3", className)}>{children}</div>
}

export function BentoGridItem({
  title,
  description,
  header,
  icon,
  children,
  className,
}: {
  title: string
  description?: string
  header?: React.ReactNode
  icon?: React.ReactNode
  children?: React.ReactNode
  className?: string
}) {
  return (
    <article
      className={cn(
        "group relative flex flex-col justify-between overflow-hidden rounded-[var(--radius-card)] border border-border bg-card p-5 shadow-sm transition-transform duration-300 hover:-translate-y-0.5",
        className,
      )}
    >
      {header ? <div className="relative mb-4 min-h-0 flex-1 overflow-hidden rounded-[var(--radius-control)]">{header}</div> : null}
      <div className="relative">
        {icon ? <div className="mb-3 text-primary">{icon}</div> : null}
        <h3 className="font-sans text-base font-semibold text-foreground">{title}</h3>
        {description ? <p className="mt-1 text-sm text-muted-foreground">{description}</p> : null}
        {children}
      </div>
    </article>
  )
}
