// Clean-room pattern (21st.dev categories: Videos, Cards). Original implementation.
import { useState, type ReactNode } from "react";
import { Play } from "lucide-react";
import { cn } from "../../../lib/utils";

export type VideoThumbnailCardProps = {
  title: string;
  durationLabel?: string;
  /** Poster image node shown before playback. */
  poster: ReactNode;
  /** Player node (video element or embed) revealed on activation. */
  player: ReactNode;
  className?: string;
};

export function VideoThumbnailCard({ title, durationLabel, poster, player, className }: VideoThumbnailCardProps) {
  const [playing, setPlaying] = useState(false);
  return (
    <article className={cn("overflow-hidden rounded-xl border border-border bg-card shadow-xs", className)}>
      {playing ? (
        <div className="aspect-video">{player}</div>
      ) : (
        <button type="button" onClick={() => setPlaying(true)} aria-label={`Play video: ${title}`}
          className="group relative block aspect-video w-full focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none">
          <span className="absolute inset-0">{poster}</span>
          <span aria-hidden className="absolute inset-0 flex items-center justify-center">
            <span className="flex size-14 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-md transition-transform group-hover:scale-105 motion-reduce:transition-none">
              <Play className="size-6 fill-current" />
            </span>
          </span>
          {durationLabel ? (
            <span className="absolute right-3 bottom-3 rounded-md bg-foreground/80 px-2 py-0.5 text-xs font-medium text-background tabular-nums">{durationLabel}</span>
          ) : null}
        </button>
      )}
      <h3 className="p-4 text-sm font-medium text-pretty text-foreground">{title}</h3>
    </article>
  );
}
export default VideoThumbnailCard;
