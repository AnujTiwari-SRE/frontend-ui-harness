import { useEffect, useRef, useState } from "react";
import { Captions, Maximize, Pause, PictureInPicture2, Play, Volume2, VolumeX } from "lucide-react";
import { cn } from "../../../lib/utils";

export type ScrubVideoPlayerProps = { src: string; poster?: string; title?: string; captionsSrc?: string; variant?: "scrub" | "full"; className?: string };

const fmt = (s: number) => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

export function ScrubVideoPlayer({ src, poster, title = "Video", captionsSrc, variant = "scrub", className }: ScrubVideoPlayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [buffered, setBuffered] = useState(0);
  const [muted, setMuted] = useState(false);
  const [volume, setVolume] = useState(0.8);
  const [captionsOn, setCaptionsOn] = useState(false);
  const [hoverTime, setHoverTime] = useState<number | null>(null);

  useEffect(() => { if (videoRef.current) { videoRef.current.volume = volume; videoRef.current.muted = muted; } }, [volume, muted]);

  const toggle = () => {
    const v = videoRef.current;
    if (!v) return;
    if (v.paused) { void v.play().catch(() => undefined); } else v.pause();
  };
  const seek = (value: number) => { if (videoRef.current) videoRef.current.currentTime = value; setTime(value); };
  const progress = duration ? (time / duration) * 100 : 0;
  const ctrl = "rounded-full p-2 text-background transition-colors motion-reduce:transition-none hover:bg-background/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

  return (
    <figure className={cn("group relative overflow-hidden rounded-[var(--radius-card)] border border-border bg-foreground", className)}>
      <video ref={videoRef} src={src} poster={poster} playsInline preload="metadata" aria-label={title}
        onClick={toggle} onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)}
        onLoadedMetadata={(e) => setDuration(e.currentTarget.duration || 0)}
        onTimeUpdate={(e) => setTime(e.currentTarget.currentTime)}
        onProgress={(e) => { const v = e.currentTarget; if (v.buffered.length && v.duration) setBuffered((v.buffered.end(v.buffered.length - 1) / v.duration) * 100); }}
        className="aspect-video w-full cursor-pointer object-cover">
        {captionsSrc && <track kind="captions" src={captionsSrc} srcLang="en" label="English" default={captionsOn} />}
      </video>
      {!playing && (
        <button type="button" onClick={toggle} aria-label={`Play ${title}`} className="absolute inset-0 flex items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
          <span className="flex h-16 w-16 items-center justify-center rounded-full bg-background text-foreground transition-transform motion-reduce:transition-none hover:scale-105" style={{ boxShadow: "var(--shadow-lg)" }}>
            <Play aria-hidden className="h-6 w-6" />
          </span>
        </button>
      )}
      <div className="absolute inset-x-0 bottom-0 p-3 opacity-100 transition-opacity duration-300 motion-reduce:transition-none sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100"
        style={{ background: "linear-gradient(to top, var(--foreground), transparent)" }}>
        <div className="relative">
          {hoverTime !== null && duration > 0 && (
            <span aria-hidden className="absolute -top-7 -translate-x-1/2 rounded bg-background px-1.5 py-0.5 text-xs tabular-nums text-foreground" style={{ left: `${(hoverTime / duration) * 100}%` }}>{fmt(hoverTime)}</span>
          )}
          <span aria-hidden className="absolute left-0 top-1/2 h-1 -translate-y-1/2 rounded-full bg-background/30" style={{ width: `${buffered}%` }} />
          <input type="range" min={0} max={duration || 0} step={0.1} value={time} onChange={(e) => seek(Number(e.target.value))}
            onPointerMove={(e) => { const rect = e.currentTarget.getBoundingClientRect(); setHoverTime(((e.clientX - rect.left) / rect.width) * duration); }}
            onPointerLeave={() => setHoverTime(null)}
            aria-label="Seek" aria-valuetext={`${fmt(time)} of ${fmt(duration)}`}
            className="relative h-4 w-full cursor-pointer appearance-none bg-transparent accent-[var(--primary)] [&::-webkit-slider-runnable-track]:h-1 [&::-webkit-slider-runnable-track]:rounded-full"
            style={{ background: `linear-gradient(to right, var(--primary) ${progress}%, transparent ${progress}%) center / 100% 4px no-repeat` }} />
        </div>
        <div className="flex items-center gap-1">
          <button type="button" onClick={toggle} aria-label={playing ? "Pause" : "Play"} className={ctrl}>{playing ? <Pause aria-hidden className="h-5 w-5" /> : <Play aria-hidden className="h-5 w-5" />}</button>
          <span className="text-xs tabular-nums text-background">{fmt(time)} / {fmt(duration)}</span>
          <span className="ml-auto flex items-center gap-1">
            {variant === "full" && (
              <>
                <button type="button" onClick={() => setMuted((m) => !m)} aria-label={muted ? "Unmute" : "Mute"} aria-pressed={muted} className={ctrl}>
                  {muted || volume === 0 ? <VolumeX aria-hidden className="h-5 w-5" /> : <Volume2 aria-hidden className="h-5 w-5" />}
                </button>
                <input type="range" min={0} max={1} step={0.05} value={muted ? 0 : volume} aria-label="Volume"
                  onChange={(e) => { setVolume(Number(e.target.value)); setMuted(false); }} className="hidden w-20 accent-[var(--primary)] sm:block" />
                {captionsSrc && (
                  <button type="button" aria-pressed={captionsOn} aria-label="Toggle captions" className={ctrl}
                    onClick={() => {
                      const next = !captionsOn; setCaptionsOn(next);
                      const track = videoRef.current?.textTracks[0];
                      if (track) track.mode = next ? "showing" : "hidden";
                    }}>
                    <Captions aria-hidden className="h-5 w-5" />
                  </button>
                )}
                <button type="button" aria-label="Picture in picture" className={ctrl}
                  onClick={() => { const v = videoRef.current as (HTMLVideoElement & { requestPictureInPicture?: () => Promise<void> }) | null; void v?.requestPictureInPicture?.().catch(() => undefined); }}>
                  <PictureInPicture2 aria-hidden className="h-5 w-5" />
                </button>
              </>
            )}
            <button type="button" aria-label="Fullscreen" className={ctrl}
              onClick={() => { void videoRef.current?.requestFullscreen?.().catch(() => undefined); }}>
              <Maximize aria-hidden className="h-5 w-5" />
            </button>
          </span>
        </div>
      </div>
    </figure>
  );
}
export default ScrubVideoPlayer;
