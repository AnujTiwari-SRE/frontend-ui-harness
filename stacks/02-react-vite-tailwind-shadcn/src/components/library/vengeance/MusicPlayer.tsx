// Vengeance UI pattern, re-implemented token-only (MIT, github.com/Ashutoshx11/VengeanceUI).
"use client";
import { useEffect, useRef, useState } from "react";
import { Play, Pause, SkipBack, SkipForward, ChevronDown, Music2 } from "lucide-react";
import { cn } from "../../../lib/utils";
export type Track = { title: string; artist: string; src?: string; duration?: number };
export type MusicPlayerProps = { tracks?: Track[]; className?: string };
const defaults: Track[] = [
  { title: "Morning Light", artist: "Studio Ensemble", duration: 214 },
  { title: "Night Drive", artist: "Studio Ensemble", duration: 187 },
  { title: "Slow Tide", artist: "Studio Ensemble", duration: 243 },
];
const fmt = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
/** Collapsible glass music player with equalizer bars and seekable progress.
    Plays real audio when a track src is given; otherwise simulates playback timing. */
export function MusicPlayer({ tracks = defaults, className }: MusicPlayerProps) {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [collapsed, setCollapsed] = useState(false);
  const audioRef = useRef<HTMLAudioElement>(null);
  const track = tracks[index] ?? defaults[0];
  const duration = track.duration ?? 200;
  useEffect(() => { setElapsed(0); }, [index]);
  useEffect(() => {
    const audio = audioRef.current;
    if (audio && track.src) { if (playing) audio.play().catch(() => setPlaying(false)); else audio.pause(); }
    if (!playing || track.src) return;
    const id = setInterval(() => setElapsed((e) => {
      if (e + 0.25 >= duration) { setIndex((i) => (i + 1) % tracks.length); return 0; }
      return e + 0.25;
    }), 250);
    return () => clearInterval(id);
  }, [playing, track, duration, tracks.length]);
  const seek = (value: number) => {
    setElapsed(value);
    if (audioRef.current && track.src) audioRef.current.currentTime = value;
  };
  const skip = (d: number) => setIndex((i) => (i + d + tracks.length) % tracks.length);
  return (
    <div className={cn("w-full max-w-sm rounded-[var(--radius-card)] border border-border bg-card/85 p-5 shadow-lg backdrop-blur", className)}>
      {track.src ? <audio ref={audioRef} src={track.src} preload="metadata"
        onTimeUpdate={(e) => setElapsed(e.currentTarget.currentTime)}
        onEnded={() => skip(1)} /> : null}
      <div className="flex items-center gap-4">
        <div aria-hidden className="flex h-14 w-14 shrink-0 items-center justify-center rounded-[var(--radius-media)] bg-gradient-to-br from-primary to-accent text-primary-foreground shadow-md">
          <Music2 className={cn("h-6 w-6", playing && "animate-pulse motion-reduce:animate-none")} />
        </div>
        <div className="min-w-0 flex-1">
          <p className="min-w-0 truncate text-sm font-semibold text-card-foreground">{track.title}</p>
          <p className="min-w-0 truncate text-xs text-muted-foreground">{track.artist}</p>
          <div aria-hidden className="mt-1.5 flex h-3 items-end gap-0.5">
            {[0.5, 0.9, 0.35, 1, 0.6, 0.8, 0.45].map((h, i) => (
              <span key={i} className={cn("h-full w-1 origin-bottom rounded-full bg-primary transition-transform duration-300 motion-reduce:transition-none", playing && "animate-pulse motion-reduce:animate-none")}
                style={{ transform: `scaleY(${playing ? h : 0.25})`, animationDelay: `${i * 90}ms` }} />
            ))}
          </div>
        </div>
        <button type="button" onClick={() => setCollapsed((c) => !c)} aria-expanded={!collapsed} aria-label={collapsed ? "Expand player" : "Collapse player"}
          className="rounded-full p-1.5 text-muted-foreground outline-none transition-transform hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none"
          style={{ transform: collapsed ? "rotate(180deg)" : "rotate(0deg)" }}>
          <ChevronDown aria-hidden className="h-4 w-4" />
        </button>
      </div>
      {!collapsed ? (
        <div className="mt-4">
          <input type="range" min={0} max={duration} step={0.1} value={Math.min(elapsed, duration)}
            onChange={(e) => seek(Number(e.target.value))}
            aria-label={`Seek in ${track.title}`} aria-valuetext={`${fmt(elapsed)} of ${fmt(duration)}`}
            className="w-full accent-[var(--primary)] outline-none focus-visible:ring-2 focus-visible:ring-ring" />
          <div className="flex justify-between text-xs tabular-nums text-muted-foreground"><span>{fmt(elapsed)}</span><span>{fmt(duration)}</span></div>
          <div className="mt-2 flex items-center justify-center gap-3">
            <button type="button" onClick={() => skip(-1)} aria-label="Previous track" className="rounded-full p-2 text-foreground outline-none transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring"><SkipBack aria-hidden className="h-5 w-5" /></button>
            <button type="button" onClick={() => setPlaying((p) => !p)} aria-label={playing ? "Pause" : "Play"} aria-pressed={playing}
              className="rounded-full bg-primary p-3.5 text-primary-foreground shadow-md outline-none transition-transform duration-200 hover:scale-105 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card active:scale-95 motion-reduce:transition-none">
              {playing ? <Pause aria-hidden className="h-5 w-5" /> : <Play aria-hidden className="h-5 w-5 translate-x-0.5" />}
            </button>
            <button type="button" onClick={() => skip(1)} aria-label="Next track" className="rounded-full p-2 text-foreground outline-none transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring"><SkipForward aria-hidden className="h-5 w-5" /></button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
export default MusicPlayer;
