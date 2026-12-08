"use client"
import { Button } from "@/components/ui/button"
import { HoldingState } from "@/components/golden/HoldingState"
import { ShieldAlert } from "lucide-react"

// ForbiddenState: branded 403 — signed in, but this workspace/role has no
// access. Built on HoldingState so holding and denied screens stay one shape.
export function ForbiddenState() {
  return <HoldingState icon={<ShieldAlert className="h-5 w-5" />} title="403 — you do not have access" description="Your account is signed in, but this workspace is restricted to its owners and admins. Ask a workspace owner to invite you, or switch accounts.">
    <Button asChild variant="outline"><a href="/">Back to overview</a></Button>
  </HoldingState>
}
