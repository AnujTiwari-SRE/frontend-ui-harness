// Vengeance UI pattern, re-implemented token-only (MIT, github.com/Ashutoshx11/VengeanceUI).
"use client";
import { useEffect, useRef, useState } from "react";
import { Play, Pause } from "lucide-react";
import { cn } from "../../../lib/utils";
export type VoiceTestimonial = { name: string; role: string; transcript: string; src?: string; duration?: number };
export type VoiceTestimonialsProps = { items?: VoiceTestimonial[]; className?: string };
const defaults: VoiceTestimonial[] = [
  { name: "Asha Verma", role: "Studio owner", transcript: "We cut our weekly reporting from hours to minutes.", duration: 9 },
  { name: "Tom Becker", role: "Team lead", transcript: "It just works, and the team actually enjoys using it every day.", duration: 11 },
  { name: "Lena Fischer", role: "Consultant", transcript: "Clients noticed the difference before we even told them.", duration: 8 },
];
const bars = [0.4, 0.7, 0.5, 0.9, 0.6, 1, 0.45, 0.8, 0.55, 0.95, 0.65, 0.4, 0.75, 0.5, 0.85, 0.6];
/** Masonry wall of voice-note testimonials: play, scrub the waveform, words light up as spoken.
    Uses real audio when src is given, otherwise simulates timing from duration. */
export function VoiceTestimonials({ items = defaults, className }: VoiceTestimonialsProps) {
  const [playing, setPlaying] = useState<number | null>(null);
  const [progress, setProgress] = useState<Record<number, number>>({});
  const audioRef = useRef<HTMLAudioElement>(null);
  useEffect(() => {
    if (playing === null) return;
    const item = items[playing];
    if (item?.src && audioRef.current) {
      audioRef.current.src = item.src;
      audioRef.current.currentTime = (progress[playing] ?? 0) * (item.duration ?? 10);
      audioRef.current.play().catch(() => setPlaying(null));
      return;
    }
    const duration = item?.duration ?? 10;
    const id = setInterval(() => {
      setProgress((p) => {
        const next = (p[playing] ?? 0) + 0.1 / duration;
        if (next >= 1) { setPlaying(null); return { ...p, [playing]: 1 }; }
        return { ...p, [playing]: next };
      });
    }, 100);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playing, items]);
  const toggle = (i: number) => {
    if (playing === i) { audioRef.current?.pause(); setPlaying(null); }
    else { if ((progress[i] ?? 0) >= 1) setProgress((p) => ({ ...p, [i]: 0 })); setPlaying(i); }
  };
  return (
    <div className={cn("columns-1 gap-4 sm:columns-2 lg:columns-3", className)}>
      <audio ref={audioRef} preload="none"
        onTimeUpdate={(e) => { if (playing !== null && e.currentTarget.duration) setProgress((p) => ({ ...p, [playing]: e.currentTarget.currentTime / e.currentTarget.duration })); }}
        onEnded={() => setPlaying(null)} />
      {items.map((item, i) => {
        const p = progress[i] ?? 0;
        const words = item.transcript.split(" ");
        const lit = Math.floor(p * words.length);
        const isPlaying = playing === i;
        return (
          <article key={item.name} className="mb-4 break-inside-avoid rounded-[var(--radius-card)] border border-border bg-card p-5 shadow-xs">
            <div className="flex items-center gap-3">
              <span aria-hidden className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary-subtle text-sm font-semibold text-primary">
                {item.name.split(" ").map((w) => w[0]).join("")}
              </span>
              <div className="min-w-0">
                <p className="min-w-0 truncate text-sm font-semibold text-card-foreground">{item.name}</p>
                <p className="text-xs text-muted-foreground">{item.role}</p>
              </div>
              <button type="button" onClick={() => toggle(i)} aria-label={`${isPlaying ? "Pause" : "Play"} voice note from ${item.name}`} aria-pressed={isPlaying}
                className="ml-auto shrink-0 rounded-full bg-primary p-2.5 text-primary-foreground shadow-sm outline-none transition-transform duration-200 hover:scale-105 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card active:scale-95 motion-reduce:transition-none">
                {isPlaying ? <Pause aria-hidden className="h-4 w-4" /> : <Play aria-hidden className="h-4 w-4 translate-x-px" />}
              </button>
            </div>
            <div className="mt-4 flex h-9 items-center gap-[3px]" role="slider" tabIndex={0}
              aria-label={`Seek voice note from ${item.name}`} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(p * 100)}
              onClick={(e) => { const r = e.currentTarget.getBoundingClientRect(); setProgress((prev) => ({ ...prev, [i]: Math.min(Math.max((e.clientX - r.left) / r.width, 0), 1) })); }}
              onKeyDown={(e) => {
                if (e.key === "ArrowRight") setProgress((prev) => ({ ...prev, [i]: Math.min((prev[i] ?? 0) + 0.1, 1) }));
                if (e.key === "ArrowLeft") setProgress((prev) => ({ ...prev, [i]: Math.max((prev[i] ?? 0) - 0.1, 0) }));
              }}>
              {bars.map((h, b) => (
                <span key={b} aria-hidden className={cn("w-1 flex-1 rounded-full transition-colors duration-150", b / bars.length <= p ? "bg-primary" : "bg-border-strong")}
                  style={{ height: `${h * 100}%` }} />
              ))}
            </div>
            <p className="mt-3 text-sm leading-relaxed">
              {words.map((w, wi) => (
                <span key={wi} className={cn("transition-colors duration-200", wi < lit || p >= 1 ? "text-foreground" : "text-muted-foreground")}>{w} </span>
              ))}
            </p>
          </article>
        );
      })}
    </div>
  );
}
export default VoiceTestimonials;
