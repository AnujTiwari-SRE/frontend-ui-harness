"use client"
import * as React from "react"
import * as DialogPrimitive from "@radix-ui/react-dialog"
import { X } from "lucide-react"
import { cn } from "../../lib/utils"
export const Dialog = DialogPrimitive.Root
export const DialogTrigger = DialogPrimitive.Trigger
export const DialogClose = DialogPrimitive.Close
/* v17: DialogContent gains variant / radius props (token-driven); defaults unchanged. */
export interface DialogContentProps extends React.ComponentPropsWithoutRef<typeof DialogPrimitive.Content> { variant?: "default" | "glass"; radius?: "sharp" | "rounded" | "pill" }
const dialogVariantClasses = { default: "", glass: "bg-popover/80 backdrop-blur-[var(--surface-blur)]" } as const
const dialogRadiusClasses = { sharp: "rounded-none", rounded: "rounded-[var(--radius-card)]", pill: "rounded-3xl" } as const
export function DialogContent({ className, children, variant = "default", radius, ...props }: DialogContentProps) {
  return <DialogPrimitive.Portal><DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-foreground/40" />
  <DialogPrimitive.Content className={cn("fixed left-1/2 top-1/2 z-50 grid w-full max-w-lg -translate-x-1/2 -translate-y-1/2 gap-4 border border-border bg-popover p-6 text-popover-foreground shadow-lg rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring", dialogVariantClasses[variant], radius && dialogRadiusClasses[radius], className)} {...props}>{children}
  <DialogPrimitive.Close aria-label="Close dialog" className="absolute right-4 top-4 rounded-md p-1 text-muted-foreground hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"><X className="h-4 w-4" /></DialogPrimitive.Close>
  </DialogPrimitive.Content></DialogPrimitive.Portal>
}
export function DialogHeader(p: React.HTMLAttributes<HTMLDivElement>) { return <div className="flex flex-col space-y-1.5" {...p} /> }
export function DialogFooter({ className, ...p }: React.HTMLAttributes<HTMLDivElement>) { return <div className={cn("flex justify-end gap-2", className)} {...p} /> }
export function DialogTitle({ className, ...p }: React.ComponentPropsWithoutRef<typeof DialogPrimitive.Title>) { return <DialogPrimitive.Title className={cn("text-lg font-semibold text-foreground", className)} {...p} /> }
export function DialogDescription({ className, ...p }: React.ComponentPropsWithoutRef<typeof DialogPrimitive.Description>) { return <DialogPrimitive.Description className={cn("text-sm text-muted-foreground", className)} {...p} /> }
