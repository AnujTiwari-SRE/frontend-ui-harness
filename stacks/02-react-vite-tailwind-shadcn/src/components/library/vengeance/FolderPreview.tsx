// Vengeance UI pattern, re-implemented token-only (MIT, github.com/Ashutoshx11/VengeanceUI).
"use client";
import { useState } from "react";
import { Folder, FileText, Image as ImageIcon, File } from "lucide-react";
import { cn } from "../../../lib/utils";
export type FolderFile = { name: string; kind?: "doc" | "image" | "file" };
export type FolderPreviewProps = { name?: string; files?: FolderFile[]; className?: string };
const defaults: FolderFile[] = [
  { name: "Brief.pdf", kind: "doc" }, { name: "Moodboard.png", kind: "image" }, { name: "Notes.md", kind: "doc" },
];
const kindIcon = { doc: FileText, image: ImageIcon, file: File };
/** Folder whose files fan out of the pocket on hover/focus. */
export function FolderPreview({ name = "Project files", files = defaults, className }: FolderPreviewProps) {
  const [open, setOpen] = useState(false);
  return (
    <div className={cn("flex flex-col items-center gap-3", className)}>
      <button type="button" aria-expanded={open} aria-label={`${name}, ${files.length} files. ${open ? "Collapse" : "Preview"} folder.`}
        onPointerEnter={() => setOpen(true)} onPointerLeave={() => setOpen(false)}
        onFocus={() => setOpen(true)} onBlur={() => setOpen(false)}
        onClick={() => setOpen((o) => !o)}
        className="relative h-40 w-56 outline-none focus-visible:ring-2 focus-visible:ring-ring">
        <span aria-hidden className="absolute inset-x-2 bottom-0 top-8 rounded-[var(--radius-card)] border border-border bg-muted shadow-sm" />
        {files.slice(0, 3).map((file, i) => {
          const Icon = kindIcon[file.kind ?? "file"];
          const offset = i - (Math.min(files.length, 3) - 1) / 2;
          return (
            <span key={file.name} aria-hidden
              className="absolute left-1/2 top-6 flex h-28 w-32 flex-col items-center justify-center gap-1.5 rounded-md border border-border bg-card px-2 text-center shadow-md transition-transform duration-500 ease-[cubic-bezier(0.34,1.4,0.64,1)] motion-reduce:transition-none"
              style={{ transform: open
                ? `translateX(calc(-50% + ${offset * 52}px)) translateY(-34px) rotate(${offset * 9}deg)`
                : `translateX(-50%) translateY(${i * 3}px) rotate(${offset * 2}deg)`,
                zIndex: 3 - Math.abs(offset) }}>
              <Icon className="h-6 w-6 text-primary" />
              <span className="w-full min-w-0 truncate text-[11px] font-medium text-foreground">{file.name}</span>
            </span>
          );
        })}
        <span aria-hidden className={cn("absolute inset-x-0 bottom-0 z-10 flex h-24 flex-col justify-end rounded-[var(--radius-card)] border border-primary-border bg-gradient-to-b from-primary-subtle to-accent p-4 shadow-md transition-transform duration-500 ease-out motion-reduce:transition-none",
          open && "translate-y-1.5 [transform:perspective(600px)_rotateX(14deg)]")}
          style={{ transformOrigin: "bottom center" }}>
          <Folder className="h-5 w-5 text-primary" />
        </span>
      </button>
      <div className="text-center">
        <p className="text-sm font-semibold text-foreground">{name}</p>
        <p className="text-xs text-muted-foreground">{files.length} files</p>
      </div>
    </div>
  );
}
export default FolderPreview;
