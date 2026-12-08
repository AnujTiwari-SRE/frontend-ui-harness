"use client"
import * as React from "react"
import { FileText, UploadCloud, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { AlertSurface } from "@/components/golden/AlertSurface"

type PickedFile = { id: number; name: string; size: number; progress: number; error?: string }
const MAX_BYTES = 10 * 1024 * 1024
const ACCEPTED = [".pdf", ".csv", ".png", ".jpg", ".jpeg"]
const fmt = (b: number) => (b > 1024 * 1024 ? (b / (1024 * 1024)).toFixed(1) + " MB" : Math.max(1, Math.round(b / 1024)) + " KB")
// FileDropzone: keyboard-accessible drag-and-drop uploader with extension
// and max-size validation, per-file progress, and removable preview cards.
export function FileDropzone({ onFiles }: { onFiles?: (files: File[]) => void }) {
  const [files, setFiles] = React.useState<PickedFile[]>([])
  const [dragging, setDragging] = React.useState(false)
  const inputRef = React.useRef<HTMLInputElement>(null)
  const idRef = React.useRef(0)
  const add = (list: FileList | File[]) => {
    const accepted: File[] = []
    Array.from(list).forEach((file) => {
      const ext = "." + (file.name.split(".").pop() || "").toLowerCase()
      const error = !ACCEPTED.includes(ext) ? "Only PDF, CSV, PNG or JPG files are accepted." : file.size > MAX_BYTES ? "File is larger than the 10 MB limit." : undefined
      const id = ++idRef.current
      setFiles((xs) => [...xs, { id, name: file.name, size: file.size, progress: error ? 0 : 5, error }])
      if (!error) {
        accepted.push(file)
        const timer = window.setInterval(() => {
          setFiles((xs) => xs.map((x) => { if (x.id !== id) return x; const next = Math.min(100, x.progress + 25); if (next >= 100) window.clearInterval(timer); return { ...x, progress: next } }))
        }, 120)
      }
    })
    if (accepted.length && onFiles) onFiles(accepted)
  }
  const errors = files.filter((f) => f.error)
  return <div className="space-y-3">
    <div role="button" tabIndex={0} aria-label="Upload files: press Enter to browse, or drop files here"
      onClick={() => inputRef.current?.click()}
      onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); inputRef.current?.click() } }}
      onDragOver={(e) => { e.preventDefault(); setDragging(true) }} onDragLeave={() => setDragging(false)}
      onDrop={(e) => { e.preventDefault(); setDragging(false); add(e.dataTransfer.files) }}
      className={"flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border border-dashed px-4 py-8 text-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring " + (dragging ? "border-primary bg-primary-subtle" : "border-border-strong bg-surface")}>
      <span className="grid size-10 place-items-center rounded-full border border-border bg-card text-muted-foreground" aria-hidden="true"><UploadCloud className="h-5 w-5" /></span>
      <p className="text-sm font-medium text-foreground">Drop files here, or press Enter to browse</p>
      <p className="text-xs text-muted-foreground">PDF, CSV, PNG or JPG, up to 10 MB each</p>
      <input ref={inputRef} type="file" multiple accept={ACCEPTED.join(",")} className="sr-only" aria-label="Choose files to upload" onChange={(e) => { if (e.target.files) add(e.target.files); e.target.value = "" }} />
    </div>
    {errors.map((f) => <AlertSurface key={f.id} variant="destructive" title={f.name}>{f.error}</AlertSurface>)}
    {files.filter((f) => !f.error).map((f) => <div key={f.id} className="flex items-center gap-3 rounded-xl border border-border bg-card p-4">
      <FileText className="h-5 w-5 shrink-0 text-muted-foreground" aria-hidden="true" />
      <div className="min-w-0 flex-1"><p className="truncate text-sm font-medium text-foreground">{f.name}</p><p className="text-xs tabular-nums text-muted-foreground">{fmt(f.size)} · {f.progress >= 100 ? "Ready" : "Uploading"}</p><Progress value={f.progress} className="mt-2" aria-label={"Upload progress for " + f.name} /></div>
      <Button variant="ghost" size="icon" className="h-9 w-9 shrink-0" aria-label={"Remove " + f.name} onClick={(e) => { e.stopPropagation(); setFiles((xs) => xs.filter((x) => x.id !== f.id)) }}><X className="h-4 w-4" /></Button>
    </div>)}
  </div>
}
