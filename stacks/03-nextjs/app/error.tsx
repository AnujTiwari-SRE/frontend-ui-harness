"use client"
import { StateViews } from "@/components/golden/StateViews"
export default function ErrorPage({ reset }: { error: Error; reset: () => void }) { return <main className="mx-auto max-w-7xl p-6"><StateViews.Error onRetry={reset} /></main> }
