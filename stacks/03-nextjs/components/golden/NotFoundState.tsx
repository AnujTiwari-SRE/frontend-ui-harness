"use client"
import { Button } from "@/components/ui/button"
import { HoldingState } from "@/components/golden/HoldingState"
import { SearchX } from "lucide-react"

// NotFoundState: branded 404 — the address is wrong or the page has moved.
export function NotFoundState() {
  return <HoldingState icon={<SearchX className="h-5 w-5" />} title="404 — this page does not exist" description="The link may be out of date, or the page moved when we reorganised the workspace. Check the address, or head back to the overview.">
    <Button asChild><a href="/">Back to overview</a></Button>
  </HoldingState>
}
