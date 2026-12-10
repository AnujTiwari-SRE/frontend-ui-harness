"use client"
import * as React from "react"
import * as SelectPrimitive from "@radix-ui/react-select"
import { Check, ChevronDown } from "lucide-react"
import { cn } from "../../lib/utils"
export const Select = SelectPrimitive.Root
export const SelectValue = SelectPrimitive.Value
/* v17: SelectTrigger gains density / radius props (token-driven); defaults unchanged. */
export interface SelectTriggerProps extends React.ComponentPropsWithoutRef<typeof SelectPrimitive.Trigger> { density?: "compact" | "comfortable"; radius?: "sharp" | "rounded" | "pill" }
const selectDensityClasses = { compact: "h-9 md:h-8", comfortable: "h-11" } as const
const selectRadiusClasses = { sharp: "rounded-none", rounded: "rounded-[var(--radius-control)]", pill: "rounded-full" } as const
export function SelectTrigger({ className, children, density, radius, ...p }: SelectTriggerProps) { return <SelectPrimitive.Trigger className={cn("flex h-10 w-full items-center justify-between rounded-md border border-input bg-background px-3 py-2 text-base text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50 md:text-sm", density && selectDensityClasses[density], radius && selectRadiusClasses[radius], className)} {...p}>{children}<SelectPrimitive.Icon asChild><ChevronDown className="h-4 w-4 text-muted-foreground" /></SelectPrimitive.Icon></SelectPrimitive.Trigger> }
export function SelectContent({ className, children, ...p }: React.ComponentPropsWithoutRef<typeof SelectPrimitive.Content>) { return <SelectPrimitive.Portal><SelectPrimitive.Content position="popper" className={cn("z-50 min-w-32 overflow-hidden rounded-md border border-border bg-popover text-popover-foreground shadow-md", className)} {...p}><SelectPrimitive.Viewport className="p-1">{children}</SelectPrimitive.Viewport></SelectPrimitive.Content></SelectPrimitive.Portal> }
export function SelectItem({ className, children, ...p }: React.ComponentPropsWithoutRef<typeof SelectPrimitive.Item>) { return <SelectPrimitive.Item className={cn("relative flex cursor-default select-none items-center rounded-sm py-1.5 pl-8 pr-2 text-sm text-foreground focus:bg-accent focus:text-accent-foreground focus:outline-none data-[disabled]:opacity-50", className)} {...p}><span className="absolute left-2 flex items-center"><SelectPrimitive.ItemIndicator><Check className="h-4 w-4" /></SelectPrimitive.ItemIndicator></span><SelectPrimitive.ItemText>{children}</SelectPrimitive.ItemText></SelectPrimitive.Item> }
export function SelectLabel({ className, ...p }: React.ComponentPropsWithoutRef<typeof SelectPrimitive.Label>) { return <SelectPrimitive.Label className={cn("px-2 py-1.5 text-sm font-medium text-muted-foreground", className)} {...p} /> }
