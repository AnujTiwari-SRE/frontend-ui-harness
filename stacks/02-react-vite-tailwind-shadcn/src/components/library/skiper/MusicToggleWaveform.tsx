import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import { cn } from "../../../lib/utils";

export type MusicToggleWaveformProps = { src?: string; title?: string; className?: string };

const BARS = [10, 18, 26, 14, 30, 20, 12, 24, 16, 28, 18, 10];

export function MusicToggleWaveform({ src, title = "Ambient loop", className }: MusicToggleWaveformProps) {
  const [playing, setPlaying] = useState(false);
  const [tick, setTick] = useState(0);
  const audioRef = useRef<HTMLAudioElement>(null);
  useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(() => setTick((t) => t + 1), 180);
    return () => window.clearInterval(id);
  }, [playing]);
  const toggle = () => {
    const next = !playing;
    setPlaying(next);
    const audio = audioRef.current;
    if (audio && src) { if (next) { void audio.play().catch(() => setPlaying(false)); } else audio.pause(); }
  };
  return (
    <div className={cn("flex items-center gap-4 rounded-full border border-border bg-card py-2 pl-2 pr-5", className)} style={{ boxShadow: "var(--shadow-sm)" }}>
      {src && <audio ref={audioRef} src={src} loop preload="none" onEnded={() => setPlaying(false)} />}
      <button type="button" onClick={toggle} aria-pressed={playing} aria-label={playing ? `Pause ${title}` : `Play ${title}`}
        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground transition-transform hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
        {playing ? <Pause aria-hidden className="h-4 w-4" /> : <Play aria-hidden className="h-4 w-4" />}
      </button>
      <span aria-hidden className="flex h-8 items-center gap-1">
        {BARS.map((h, i) => (
          <span key={i} className={cn("h-[30px] w-1 origin-center rounded-full transition-transform duration-200 motion-reduce:transition-none", playing ? "bg-primary" : "bg-muted-foreground/50")}
            style={{ transform: `scaleY(${(playing ? 6 + ((h + tick * (i % 4 + 2)) % 24) : Math.max(6, h / 2)) / 30})` }} />
        ))}
      </span>
      <span className="min-w-0 truncate text-sm font-medium text-foreground">{title}</span>
    </div>
  );
}
export default MusicToggleWaveform;
