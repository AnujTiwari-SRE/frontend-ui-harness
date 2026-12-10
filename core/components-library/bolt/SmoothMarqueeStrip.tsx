import * as React from "react"
import { cn } from "../../../lib/utils"

export interface SmoothMarqueeStripProps {
  children: React.ReactNode
  durationSeconds?: number
  ariaLabel?: string
  className?: string
}

const marqueeCss = `
.ui-marquee-track {
  animation: ui-marquee-scroll var(--marquee-duration, 30s) linear infinite;
}
.ui-marquee:hover .ui-marquee-track {
  animation-play-state: paused;
}
@keyframes ui-marquee-scroll {
  from { transform: translateX(0); }
  to { transform: translateX(-50%); }
}
@media (prefers-reduced-motion: reduce) {
  .ui-marquee-track { animation: none; }
  .ui-marquee-duplicate { display: none; }
}
`

export function SmoothMarqueeStrip({
  children,
  durationSeconds = 30,
  ariaLabel = "Highlights",
  className,
}: SmoothMarqueeStripProps) {
  const [visible, setVisible] = React.useState(true)
  const rootRef = React.useRef<HTMLDivElement>(null)

  React.useEffect(() => {
    const el = rootRef.current
    if (!el || typeof IntersectionObserver === "undefined") return
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) setVisible(entry.isIntersecting)
      },
      { threshold: 0.05 }
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  return (
    <div
      ref={rootRef}
      role="region"
      aria-label={ariaLabel}
      className={cn("ui-marquee group overflow-hidden", className)}
    >
      <style>{marqueeCss}</style>
      <div
        className="ui-marquee-track flex w-max items-center gap-8 pr-8"
        style={
          {
            "--marquee-duration": `${durationSeconds}s`,
            animationPlayState: visible ? undefined : "paused",
          } as React.CSSProperties
        }
      >
        <div className="flex items-center gap-8">{children}</div>
        <div className="ui-marquee-duplicate flex items-center gap-8" aria-hidden>
          {children}
        </div>
      </div>
    </div>
  )
}

export default SmoothMarqueeStrip
