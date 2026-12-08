"use client"
import * as React from "react"
import { Button } from "@/components/ui/button"
import { AlertSurface } from "@/components/golden/AlertSurface"

// RouteErrorBoundary: branded error boundary for a route subtree. Catches a
// render error, surfaces the real message in an AlertSurface, and offers a
// retry that remounts the subtree. Framework adapters: Next.js error.tsx
// and TanStack defaultErrorComponent render RouteErrorFallback (same UI).
export class RouteErrorBoundary extends React.Component<{ children: React.ReactNode }, { error: Error | null }> {
  state: { error: Error | null } = { error: null }
  static getDerivedStateFromError(error: Error) { return { error } }
  render() {
    if (this.state.error) return <RouteErrorFallback error={this.state.error} reset={() => this.setState({ error: null })} />
    return this.props.children
  }
}
export function RouteErrorFallback({ error, reset }: { error: Error; reset: () => void }) {
  return <div className="mx-auto w-full max-w-lg px-4 py-12">
    <AlertSurface variant="destructive" title="This page failed to load">{error.message || "An unexpected error interrupted this page. Your data is unchanged."}</AlertSurface>
    <Button className="mt-4" onClick={reset}>Try again</Button>
  </div>
}
