"use client"
import * as React from "react"
// Dev-only click-to-source (react-grab): dynamic import behind the NODE_ENV gate, never in production bundles.
export function DevGrab() {
  React.useEffect(() => { if (process.env.NODE_ENV === "development") { void import("react-grab") } }, [])
  return null
}
