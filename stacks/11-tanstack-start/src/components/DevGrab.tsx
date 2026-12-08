import * as React from "react"
// Dev-only click-to-source (react-grab): dynamic import behind the DEV guard, never in production bundles.
export function DevGrab() {
  React.useEffect(() => { if (import.meta.env.DEV) { void import("react-grab") } }, [])
  return null
}
