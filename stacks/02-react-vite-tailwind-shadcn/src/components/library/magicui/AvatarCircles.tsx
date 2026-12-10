import type { ReactNode } from "react";
import { cn } from "../../../lib/utils";
export type AvatarCirclesProps = { avatarUrls?: string[]; avatars?: ReactNode[]; extraCount?: number; className?: string };
export function AvatarCircles({ avatarUrls = [], avatars = [], extraCount = 0, className }: AvatarCirclesProps) {
  const totalExtra = extraCount + Math.max(avatars.length + avatarUrls.length - 5, 0);
  const urlSlice = avatarUrls.slice(0, 5);
  const nodeSlice = avatars.slice(0, Math.max(5 - urlSlice.length, 0));
  return (
    <div className={cn("flex -space-x-2.5", className)}>
      {urlSlice.map((url, i) => (<span key={i} className="relative flex h-10 w-10 shrink-0 overflow-hidden rounded-full border-2 border-background bg-muted shadow-sm"><img src={url} alt="" className="h-full w-full object-cover" loading="lazy" /></span>))}
      {nodeSlice.map((node, i) => (<span key={`n-${i}`} className="relative flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-background bg-muted text-xs font-medium text-muted-foreground shadow-sm">{node}</span>))}
      {totalExtra > 0 ? <span className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 border-background bg-secondary text-xs font-semibold text-secondary-foreground shadow-sm">+{totalExtra}</span> : null}
    </div>
  );
}
export default AvatarCircles;
