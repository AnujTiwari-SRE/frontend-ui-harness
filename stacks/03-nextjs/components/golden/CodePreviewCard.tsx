"use client"
import type { ReactNode } from "react"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { CopyButton } from "@/components/golden/CopyButton"

// CodePreviewCard: tabbed Preview / Code container (segmented Tabs craft:
// bg-surface p-1 rounded-lg, rounded-md active trigger). The code pane is
// bg-surface with tabular-nums line numbers and a CopyButton.
export function CodePreviewCard({ code, language = "tsx", children }: { code: string; language?: string; children: ReactNode }) {
  const lines = code.replace(/\n$/, "").split("\n")
  return <div className="overflow-hidden rounded-xl border border-border bg-card">
    <Tabs defaultValue="preview">
      <div className="flex items-center justify-between border-b border-border px-3 py-2">
        <TabsList className="h-auto rounded-lg bg-surface p-1">
          <TabsTrigger value="preview" className="rounded-md">Preview</TabsTrigger>
          <TabsTrigger value="code" className="rounded-md">Code</TabsTrigger>
        </TabsList>
        <CopyButton value={code} label="Copy" />
      </div>
      <TabsContent value="preview" className="mt-0 p-4">{children}</TabsContent>
      <TabsContent value="code" className="mt-0">
        <div className="overflow-x-auto bg-surface p-4" role="region" aria-label={"Code sample in " + language}>
          <pre className="text-sm leading-relaxed"><code>{lines.map((line, i) => <span key={i} className="table-row"><span className="table-cell select-none pr-4 text-right tabular-nums text-muted-foreground">{i + 1}</span><span className="table-cell font-mono text-foreground">{line || " "}</span></span>)}</code></pre>
        </div>
      </TabsContent>
    </Tabs>
  </div>
}
