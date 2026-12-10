import type { ReactNode } from "react";
import { BadgeCheck, Heart, MessageCircle, Repeat2, Share } from "lucide-react";
import { cn } from "../../../lib/utils";
export type TweetCardProps = { name: string; handle: string; time?: string; body: string; avatar?: ReactNode; media?: ReactNode; verified?: boolean; likes?: string; replies?: string; reposts?: string; className?: string };
export function TweetCard({ name, handle, time, body, avatar, media, verified = false, likes = "0", replies = "0", reposts = "0", className }: TweetCardProps) {
  return (
    <article className={cn("w-full max-w-xl rounded-[var(--radius-card)] border border-border bg-card p-5 text-card-foreground shadow-sm", className)}>
      <header className="flex items-center gap-3">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full bg-primary-subtle text-sm font-semibold text-primary">{avatar ?? name.slice(0, 1)}</span>
        <div className="min-w-0 flex-1">
          <p className="flex min-w-0 items-center gap-1 text-sm font-semibold text-foreground"><span className="min-w-0 truncate">{name}</span>{verified ? <BadgeCheck size={15} className="shrink-0 text-primary" aria-label="Verified account" /> : null}</p>
          <p className="min-w-0 truncate text-sm text-muted-foreground">@{handle}{time ? ` · ${time}` : ""}</p>
        </div>
      </header>
      <p className="mt-3 whitespace-pre-wrap text-[15px] leading-relaxed text-foreground">{body}</p>
      {media ? <div className="mt-3 overflow-hidden rounded-[var(--radius-card)] border border-border">{media}</div> : null}
      <footer className="mt-4 flex items-center gap-6 text-sm text-muted-foreground">
        <span className="inline-flex items-center gap-1.5"><MessageCircle size={16} aria-hidden="true" />{replies}</span>
        <span className="inline-flex items-center gap-1.5"><Repeat2 size={16} aria-hidden="true" />{reposts}</span>
        <span className="inline-flex items-center gap-1.5"><Heart size={16} aria-hidden="true" />{likes}</span>
        <span className="ml-auto inline-flex"><Share size={16} aria-label="Share" /></span>
      </footer>
    </article>
  );
}
export default TweetCard;
