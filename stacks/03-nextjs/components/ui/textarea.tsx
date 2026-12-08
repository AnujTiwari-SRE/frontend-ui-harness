"use client"
import * as React from "react"
import { cn } from "@/lib/utils"
export function Textarea({ className, ...p }: React.TextareaHTMLAttributes<HTMLTextAreaElement>) { return <textarea className={cn("flex min-h-20 w-full rounded-md border border-input bg-background px-3 py-2 text-base text-foreground md:text-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50 aria-[invalid=true]:border-destructive", className)} {...p} /> }
