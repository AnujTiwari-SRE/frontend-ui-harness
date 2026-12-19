import { useEffect, useState, type ReactNode } from "react";
import { Play, X } from "lucide-react";
import { cn } from "../../../lib/utils";
export type HeroVideoDialogProps = { children?: ReactNode; thumbnail?: ReactNode; src?: string; title?: string; className?: string };
export function HeroVideoDialog({ children, thumbnail, src, title = "Watch the video", className }: HeroVideoDialogProps) {
  const [open, setOpen] = useState(false);
  useEffect(() => { const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); }; if (open) window.addEventListener("keydown", onKey); return () => window.removeEventListener("keydown", onKey); }, [open ]);
  return (
    <div className={cn("relative", className)}>
      <style>{`@keyframes video-in { from { opacity: 0; transform: scale(0.96) translateY(8px); } to { opacity: 1; transform: scale(1) translateY(0); } }`}</style>
      <button type="button" onClick={() => setOpen(true)} aria-label={title} className="group relative block w-full overflow-hidden rounded-[var(--radius-card)] border border-border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
        <span className="block aspect-video bg-surface">{thumbnail}</span>
        <span className="absolute left-1/2 top-1/2 flex h-14 w-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg transition-transform duration-200 group-hover:scale-110"><Play size={22} aria-hidden="true" /></span>
      </button>
      {open ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-label={title}>
          <button type="button" aria-label="Close" onClick={() => setOpen(false)} className="absolute inset-0 bg-foreground/40 backdrop-blur-[var(--surface-blur)]" />
          <div className="relative w-full max-w-3xl overflow-hidden rounded-[var(--radius-card)] bg-card shadow-lg" style={{ animation: "video-in 260ms var(--ease-out) both" }}>
            <button type="button" onClick={() => setOpen(false)} aria-label="Close dialog" className="absolute right-3 top-3 z-10 flex h-11 w-11 items-center justify-center rounded-full bg-card text-foreground shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"><X size={16} aria-hidden="true" /></button>
            <div className="aspect-video w-full">{src ? <iframe src={src} title={title} className="h-full w-full" allow="autoplay; fullscreen" allowFullScreen /> : children}</div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
export default HeroVideoDialog;
