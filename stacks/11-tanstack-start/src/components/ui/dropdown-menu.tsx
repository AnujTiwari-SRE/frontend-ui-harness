"use client"
import * as React from "react"
import * as MenuPrimitive from "@radix-ui/react-dropdown-menu"
import { cn } from "../../lib/utils"
export const DropdownMenu = MenuPrimitive.Root
export const DropdownMenuTrigger = MenuPrimitive.Trigger
export const DropdownMenuGroup = MenuPrimitive.Group
export function DropdownMenuContent({ className, sideOffset = 4, ...p }: React.ComponentPropsWithoutRef<typeof MenuPrimitive.Content>) { return <MenuPrimitive.Portal><MenuPrimitive.Content sideOffset={sideOffset} className={cn("z-50 min-w-48 overflow-hidden rounded-md border border-border bg-popover p-1 text-popover-foreground shadow-md focus:outline-none", className)} {...p} /></MenuPrimitive.Portal> }
export function DropdownMenuItem({ className, ...p }: React.ComponentPropsWithoutRef<typeof MenuPrimitive.Item>) { return <MenuPrimitive.Item className={cn("relative flex cursor-default select-none items-center gap-2 rounded-sm px-2 py-1.5 text-sm text-foreground focus:bg-accent focus:text-accent-foreground focus:outline-none data-[disabled]:opacity-50", className)} {...p} /> }
export function DropdownMenuLabel({ className, ...p }: React.ComponentPropsWithoutRef<typeof MenuPrimitive.Label>) { return <MenuPrimitive.Label className={cn("px-2 py-1.5 text-sm font-medium text-foreground", className)} {...p} /> }
export function DropdownMenuSeparator({ className, ...p }: React.ComponentPropsWithoutRef<typeof MenuPrimitive.Separator>) { return <MenuPrimitive.Separator className={cn("my-1 h-px bg-border", className)} {...p} /> }
