import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Play, X } from "lucide-react";
import { cn } from "../../../lib/utils";

export type VideoModalPlayerProps = { src: string; poster?: string; title?: string; className?: string };

export function VideoModalPlayer({ src, poster, title = "Video", className }: VideoModalPlayerProps) {
  const [open, setOpen] = useState(false);
  const [cursor, setCursor] = useState<{ x: number; y: number; w: number; h: number } | null>(null);
  const reduce = useReducedMotion();
  const closeRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!open) return;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open ]);
  return (
    <div className={cn("relative", className)}>
      <button type="button" onClick={() => setOpen(true)} aria-haspopup="dialog" aria-label={`Play ${title}`}
        onPointerMove={(e) => {
          if (!window.matchMedia("(pointer: fine)").matches || reduce) return;
          const rect = e.currentTarget.getBoundingClientRect();
          setCursor({ x: e.clientX - rect.left, y: e.clientY - rect.top, w: rect.width, h: rect.height });
        }}
        onPointerLeave={() => setCursor(null)}
        className="group relative block w-full overflow-hidden rounded-[var(--radius-card)] border border-border bg-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
        {poster
          ? <img src={poster} alt="" className="aspect-video w-full object-cover opacity-85 transition-opacity group-hover:opacity-100" />
          : <span aria-hidden className="block aspect-video w-full bg-surface" />}
        <span aria-hidden className="absolute left-1/2 top-1/2 flex items-center gap-2 rounded-full bg-background px-4 py-2 font-medium text-foreground transition-transform duration-150 ease-out motion-reduce:transition-none"
          style={{ transform: `translate(calc(-50% + ${cursor ? cursor.x - cursor.w / 2 : 0}px), calc(-50% + ${cursor ? cursor.y - cursor.h / 2 : 0}px))`, boxShadow: "var(--shadow-md)" }}>
          <Play className="h-4 w-4" />Play
        </span>
      </button>
      <AnimatePresence>
        {open && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: reduce ? 0 : 0.2 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/80 p-4" onClick={() => setOpen(false)}>
            <motion.div role="dialog" aria-modal="true" aria-label={title} initial={{ scale: reduce ? 1 : 0.94 }} animate={{ scale: 1 }} exit={{ scale: reduce ? 1 : 0.94 }}
              className="w-full max-w-4xl" onClick={(e) => e.stopPropagation()}>
              <div className="mb-3 flex items-center justify-between gap-4">
                <p className="font-medium text-background">{title}</p>
                <button ref={closeRef} type="button" onClick={() => setOpen(false)} aria-label="Close video"
                  className="rounded-full bg-background p-2 text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"><X aria-hidden className="h-4 w-4" /></button>
              </div>
              <video src={src} poster={poster} controls autoPlay playsInline className="aspect-video w-full rounded-[var(--radius-card)] bg-foreground" />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
export default VideoModalPlayer;
