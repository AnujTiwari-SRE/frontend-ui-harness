"use client"
import type { ReactNode } from "react"
import { Hourglass } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"

// HoldingState: centered verification / waitlist / access-denied screen.
// Used for pending states and as the body of the 403 ForbiddenState.
export function HoldingState({ icon, title, description, children }: { icon?: ReactNode; title: string; description: string; children?: ReactNode }) {
  return <main className="mx-auto flex min-h-dvh w-full max-w-md items-center px-4 py-12">
    <Card className="w-full"><CardContent className="flex flex-col items-center space-y-3 py-10 text-center">
      <span className="grid size-10 place-items-center rounded-full border border-border bg-surface text-muted-foreground" aria-hidden="true">{icon || <Hourglass className="h-5 w-5" />}</span>
      <p className="text-lg font-medium text-foreground">{title}</p>
      <p className="max-w-sm text-sm text-muted-foreground">{description}</p>
      {children}
    </CardContent></Card>
  </main>
}
