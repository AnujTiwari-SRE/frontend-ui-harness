// Vengeance UI pattern, re-implemented token-only (MIT, github.com/Ashutoshx11/VengeanceUI).
"use client";
import type { ReactNode } from "react";
import { Share2 } from "lucide-react";
import { cn } from "../../../lib/utils";
export type SocialFlipButtonProps = { label?: string; icon?: ReactNode; href?: string; onClick?: () => void; className?: string };
/** Social button whose icon flips over to reveal the label on hover/focus. */
export function SocialFlipButton({ label = "Share", icon, href, onClick, className }: SocialFlipButtonProps) {
  const inner = (
    <span className="relative block h-11 w-11 [perspective:400px]">
      <span className="absolute inset-0 flex items-center justify-center rounded-full border border-border bg-card text-foreground shadow-xs transition-transform duration-500 [transform-style:preserve-3d] group-hover:[transform:rotateX(180deg)] group-focus-visible:[transform:rotateX(180deg)] motion-reduce:transition-none motion-reduce:group-hover:[transform:none]">
        <span className="absolute inset-0 flex items-center justify-center [backface-visibility:hidden]">{icon ?? <Share2 aria-hidden className="h-5 w-5" />}</span>
        <span aria-hidden className="absolute inset-0 flex items-center justify-center rounded-full bg-primary px-1 text-center text-[10px] font-semibold leading-tight text-primary-foreground [backface-visibility:hidden] [transform:rotateX(180deg)]">{label}</span>
      </span>
    </span>
  );
  const cls = cn("group inline-block rounded-full outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background", className);
  return href
    ? <a href={href} onClick={onClick} aria-label={label} className={cls}>{inner}</a>
    : <button type="button" onClick={onClick} aria-label={label} className={cls}>{inner}</button>;
}
export default SocialFlipButton;
