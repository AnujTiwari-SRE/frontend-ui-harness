// Watermelon UI pattern, re-implemented token-only (MIT, github.com/WatermelonCorp/watermelon-platform).
"use client";
import { useId, useState } from "react";
import { cn } from "../../../lib/utils";
export type WaveformScrubProps = {
  heading: string;
  description?: string;
  title: string;
  duration?: number;
  className?: string;
};
/** Waveform scrubber for audio timelines. */
export function WaveformScrub({ heading, description, title, duration = 60, className }: WaveformScrubProps) {
  const [playing, setPlaying] = useState(false); const [at, setAt] = useState(0); const id = useId();
  return (<div className={cn("rounded-xl border border-border bg-card p-5", className)} aria-label={heading}>
    <h2 className="text-lg font-semibold text-foreground">{heading}</h2>
    {description ? <p className="mt-1 text-sm text-muted-foreground">{description}</p> : null}
    <div className="mt-4 flex items-center gap-4">
      <button type="button" aria-pressed={playing} aria-label={playing ? `Pause ${title}` : `Play ${title}`}
        onClick={() => setPlaying(!playing)} className="min-h-12 min-w-12 rounded-full bg-primary text-primary-foreground transition-opacity motion-reduce:transition-none hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">{playing ? "❚❚" : "▶"}</button>
      <div className="min-w-0 flex-1">
        <p className="min-w-0 truncate font-medium text-foreground">{title}</p>
        <label htmlFor={id} className="sr-only">Seek in {title}</label>
        <input id={id} type="range" min={0} max={duration} value={at} onChange={(e) => setAt(Number(e.target.value))}
          className="min-h-11 w-full accent-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" />
        <p className="text-xs tabular-nums text-muted-foreground">{at}s / {duration}s{playing ? " · playing" : ""}</p>
      </div></div>
    <div aria-hidden className="mt-2 flex h-10 items-end gap-1">
      {Array.from({ length: 32 }, (_, i) => (<span key={i} className={cn("w-full rounded-sm transition-colors motion-reduce:transition-none", i / 32 <= at / Math.max(1, duration) ? "bg-primary" : "bg-muted")}
        style={{ height: `${25 + ((i * 37) % 70)}%` }} />))}
    </div>
  </div>);
}
export default WaveformScrub;
