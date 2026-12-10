import * as React from "react"
import { cn } from "../../../lib/utils"

const TiltContext = React.createContext(false)

export function ThreeDCard({
  children,
  className,
  intensity = 10,
}: {
  children?: React.ReactNode
  className?: string
  intensity?: number
}) {
  const ref = React.useRef<HTMLDivElement>(null)
  const [tilt, setTilt] = React.useState("rotateX(0deg) rotateY(0deg)")
  const onMove = (event: React.PointerEvent) => {
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    const rect = ref.current?.getBoundingClientRect()
    if (!rect) return
    const px = (event.clientX - rect.left) / rect.width - 0.5
    const py = (event.clientY - rect.top) / rect.height - 0.5
    setTilt(`rotateX(${(-py * intensity).toFixed(2)}deg) rotateY(${(px * intensity).toFixed(2)}deg)`)
  }
  return (
    <div style={{ perspective: "900px" }} className="w-fit max-w-full">
      <div
        ref={ref}
        onPointerMove={onMove}
        onPointerLeave={() => setTilt("rotateX(0deg) rotateY(0deg)")}
        className={cn("relative rounded-[var(--radius-card)] border border-border bg-card shadow-md transition-transform duration-300", className)}
        style={{ transform: tilt, transformStyle: "preserve-3d" }}
      >
        <TiltContext.Provider value={true}>{children}</TiltContext.Provider>
      </div>
    </div>
  )
}

export function ThreeDItem({
  children,
  className,
  translateZ = 40,
  as: Tag = "div",
}: {
  children?: React.ReactNode
  className?: string
  translateZ?: number
  as?: "div" | "span" | "p" | "h3"
}) {
  void React.useContext(TiltContext)
  return (
    <Tag className={className} style={{ transform: `translateZ(${translateZ}px)`, transformStyle: "preserve-3d" }}>
      {children}
    </Tag>
  )
}
