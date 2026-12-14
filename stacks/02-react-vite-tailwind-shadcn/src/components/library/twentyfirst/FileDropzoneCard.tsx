// Clean-room pattern (21st.dev category: File Uploads). Original implementation.
import { useId, useRef, useState, type DragEvent } from "react";
import { FileUp, X } from "lucide-react";
import { cn } from "../../../lib/utils";

export type FileDropzoneCardProps = {
  label?: string;
  hint?: string;
  accept?: string;
  multiple?: boolean;
  onFiles?: (files: File[]) => void;
  className?: string;
};

export function FileDropzoneCard({ label = "Drop files here or browse", hint, accept, multiple = true, onFiles, className }: FileDropzoneCardProps) {
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [dragging, setDragging] = useState(false);
  const [files, setFiles] = useState<File[]>([]);
  const acceptFiles = (list: FileList | null) => {
    if (!list?.length) return;
    const next = multiple ? [...files, ...Array.from(list)] : [list[0]];
    setFiles(next);
    onFiles?.(next);
  };
  const onDrop = (event: DragEvent) => {
    event.preventDefault();
    setDragging(false);
    acceptFiles(event.dataTransfer.files);
  };
  const remove = (index: number) => {
    const next = files.filter((_, i) => i !== index);
    setFiles(next);
    onFiles?.(next);
  };
  return (
    <div className={className}>
      <div onDragOver={(e) => { e.preventDefault(); setDragging(true); }} onDragLeave={() => setDragging(false)} onDrop={onDrop}
        className={cn("flex flex-col items-center gap-3 rounded-xl border border-dashed px-6 py-10 text-center transition-colors",
          dragging ? "border-primary bg-primary-subtle" : "border-border-strong bg-surface")}>
        <span className="rounded-full border border-border bg-card p-3 text-primary"><FileUp aria-hidden className="size-6" /></span>
        <label htmlFor={inputId} className="cursor-pointer text-sm font-medium text-foreground underline-offset-4 hover:underline">{label}</label>
        {hint ? <p className="text-xs text-muted-foreground">{hint}</p> : null}
        <input ref={inputRef} id={inputId} type="file" accept={accept} multiple={multiple} className="sr-only"
          onChange={(e) => { acceptFiles(e.target.files); e.target.value = ""; }} />
        <button type="button" onClick={() => inputRef.current?.click()}
          className="rounded-lg border border-border bg-card px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none">
          Browse files
        </button>
      </div>
      {files.length ? (
        <ul aria-label="Selected files" className="mt-3 flex flex-col gap-2">
          {files.map((file, index) => (
            <li key={`${file.name}-${index}`} className="flex items-center justify-between gap-4 rounded-lg border border-border bg-card px-4 py-2 text-sm">
              <span className="min-w-0 truncate text-foreground">{file.name}</span>
              <span className="flex shrink-0 items-center gap-2 text-xs text-muted-foreground tabular-nums">
                {(file.size / 1024).toFixed(0)} KB
                <button type="button" aria-label={`Remove ${file.name}`} onClick={() => remove(index)}
                  className="rounded-md p-1 text-muted-foreground transition-colors hover:bg-accent hover:text-destructive focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none">
                  <X aria-hidden className="size-4" />
                </button>
              </span>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
export default FileDropzoneCard;
