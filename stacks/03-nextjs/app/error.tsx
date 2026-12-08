"use client"
import { RouteErrorFallback } from "@/components/golden/RouteErrorBoundary"
export default function ErrorPage({ error, reset }: { error: Error; reset: () => void }) { return <RouteErrorFallback error={error} reset={reset} /> }
