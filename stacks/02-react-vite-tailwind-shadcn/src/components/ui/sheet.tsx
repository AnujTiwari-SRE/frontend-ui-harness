"use client"
import * as React from "react"
import * as SheetPrimitive from "@radix-ui/react-dialog"
import { X } from "lucide-react"
import { cn } from "../../lib/utils"
export const Sheet = SheetPrimitive.Root
export const SheetTrigger = SheetPrimitive.Trigger
export const SheetClose = SheetPrimitive.Close
/* v17: SheetContent gains variant / radius props (token-driven); defaults unchanged. */
export interface SheetContentProps extends React.ComponentPropsWithoutRef<typeof SheetPrimitive.Content> { side?: "left" | "right"; variant?: "default" | "glass"; radius?: "sharp" | "rounded" }
const sheetVariantClasses = { default: "", glass: "bg-popover/80 backdrop-blur-[var(--surface-blur)]" } as const
export function SheetContent({ className, children, side = "left", variant = "default", radius, ...props }: SheetContentProps) {
  return <SheetPrimitive.Portal><SheetPrimitive.Overlay className="fixed inset-0 z-50 bg-foreground/40" />
  <SheetPrimitive.Content aria-describedby={undefined} className={cn("fixed inset-y-0 z-50 flex w-72 max-w-[85vw] flex-col gap-4 border-border bg-popover p-6 text-popover-foreground shadow-lg focus-visible:outline-none", side === "left" ? "left-0 border-r" : "right-0 border-l", sheetVariantClasses[variant], radius === "rounded" && (side === "left" ? "rounded-r-[var(--radius-card)]" : "rounded-l-[var(--radius-card)]"), className)} {...props}>
  <SheetPrimitive.Title className="sr-only">Navigation drawer</SheetPrimitive.Title>{children}
  <SheetPrimitive.Close aria-label="Close drawer" className="absolute right-4 top-4 rounded-md p-1 text-muted-foreground hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"><X className="h-4 w-4" /></SheetPrimitive.Close>
  </SheetPrimitive.Content></SheetPrimitive.Portal>
}

export function SheetHeader({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("flex flex-col gap-1.5 p-6 text-left", className)} {...props} />
}
export function SheetFooter({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("mt-auto flex flex-col gap-2 p-6", className)} {...props} />
}
export function SheetTitle({ className, ...props }: React.ComponentPropsWithoutRef<typeof SheetPrimitive.Title>) {
  return <SheetPrimitive.Title className={cn("text-lg font-semibold text-foreground", className)} {...props} />
}
export function SheetDescription({ className, ...props }: React.ComponentPropsWithoutRef<typeof SheetPrimitive.Description>) {
  return <SheetPrimitive.Description className={cn("text-sm text-muted-foreground", className)} {...props} />
}
