import { useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { Pause, Play, SkipBack, SkipForward } from "lucide-react";
import { cn } from "../../../lib/utils";

export type ExpandingPlayPillProps = { title?: string; artist?: string; playing?: boolean; onPlayingChange?: (p: boolean) => void; onNext?: () => void; onPrevious?: () => void; className?: string };

export function ExpandingPlayPill({ title = "Untitled track", artist = "Unknown artist", playing, onPlayingChange, onNext, onPrevious, className }: ExpandingPlayPillProps) {
  const [internal, setInternal] = useState(false);
  const isPlaying = playing ?? internal;
  const reduce = useReducedMotion();
  const toggle = () => { setInternal(!isPlaying); onPlayingChange?.(!isPlaying); };
  return (
    <motion.div layout animate={{ width: isPlaying ? 320 : 56 }} transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 300, damping: 30 }}
      className={cn("flex h-14 items-center gap-2 overflow-hidden rounded-full border border-border bg-card/90 px-2 text-foreground backdrop-blur-[var(--surface-blur)]", className)} style={{ boxShadow: "var(--shadow-md)" }}>
      <button type="button" onClick={toggle} aria-label={isPlaying ? "Pause" : "Play"} aria-pressed={isPlaying}
        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground transition-transform hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
        {isPlaying ? <Pause aria-hidden className="h-4 w-4" /> : <Play aria-hidden className="h-4 w-4" />}
      </button>
      {isPlaying && <>
        <div className="min-w-0 flex-1">
          <p className="min-w-0 truncate text-sm font-medium">{title}</p>
          <p className="min-w-0 truncate text-xs text-muted-foreground">{artist}</p>
        </div>
        <span aria-hidden className="flex items-end gap-0.5">{[8, 14, 10].map((h, i) => <span key={i} className="w-0.5 rounded bg-primary motion-safe:animate-pulse" style={{ height: h }} />)}</span>
        <button type="button" onClick={onPrevious} aria-label="Previous track" className="rounded-full p-2 hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"><SkipBack aria-hidden className="h-4 w-4" /></button>
        <button type="button" onClick={onNext} aria-label="Next track" className="rounded-full p-2 hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"><SkipForward aria-hidden className="h-4 w-4" /></button>
      </>}
    </motion.div>
  );
}
export default ExpandingPlayPill;
