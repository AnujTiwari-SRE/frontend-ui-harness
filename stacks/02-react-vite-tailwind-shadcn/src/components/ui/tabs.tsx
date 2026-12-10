"use client"
import * as React from "react"
import * as TabsPrimitive from "@radix-ui/react-tabs"
import { cn } from "../../lib/utils"
export const Tabs = TabsPrimitive.Root
/* v17: TabsList gains variant / density / radius props (token-driven); defaults unchanged. */
export interface TabsListProps extends React.ComponentPropsWithoutRef<typeof TabsPrimitive.List> { variant?: "default" | "hairline"; density?: "compact" | "comfortable"; radius?: "sharp" | "rounded" | "pill" }
const tabsListVariantClasses = { default: "", hairline: "border border-border bg-transparent" } as const
const tabsListDensityClasses = { compact: "h-8 p-0.5", comfortable: "h-12 p-1.5" } as const
const tabsListRadiusClasses = { sharp: "rounded-none", rounded: "rounded-[var(--radius-control)]", pill: "rounded-full" } as const
export function TabsList({ className, variant = "default", density, radius, ...p }: TabsListProps) { return <TabsPrimitive.List className={cn("inline-flex h-10 items-center gap-1 rounded-md bg-muted p-1 text-muted-foreground", tabsListVariantClasses[variant], density && tabsListDensityClasses[density], radius && tabsListRadiusClasses[radius], className)} {...p} /> }
export function TabsTrigger({ className, ...p }: React.ComponentPropsWithoutRef<typeof TabsPrimitive.Trigger>) { return <TabsPrimitive.Trigger className={cn("inline-flex h-9 items-center rounded-sm px-3 py-1.5 text-sm font-medium md:h-7 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring data-[state=active]:bg-background data-[state=active]:text-foreground data-[state=active]:shadow-sm", className)} {...p} /> }
export function TabsContent({ className, ...p }: React.ComponentPropsWithoutRef<typeof TabsPrimitive.Content>) { return <TabsPrimitive.Content className={cn("mt-4 focus-visible:outline-none", className)} {...p} /> }
