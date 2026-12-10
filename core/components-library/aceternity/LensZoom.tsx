import * as React from "react"
import { cn } from "../../../lib/utils"

export function LensZoom({
  imageSrc,
  alt = "",
  children,
  className,
  zoom = 2,
  lensSize = 160,
}: {
  imageSrc?: string
  alt?: string
  children?: React.ReactNode
  className?: string
  zoom?: number
  lensSize?: number
}) {
  const ref = React.useRef<HTMLDivElement>(null)
  const [lens, setLens] = React.useState<{ x: number; y: number; on: boolean }>({ x: 0, y: 0, on: false })
  const onMove = (event: React.PointerEvent) => {
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return
    const rect = ref.current?.getBoundingClientRect()
    if (!rect) return
    setLens({ x: event.clientX - rect.left, y: event.clientY - rect.top, on: true })
  }
  const rect = ref.current?.getBoundingClientRect()
  const bgX = rect ? (lens.x / rect.width) * 100 : 50
  const bgY = rect ? (lens.y / rect.height) * 100 : 50
  return (
    <div
      ref={ref}
      onPointerMove={onMove}
      onPointerLeave={() => setLens((l) => ({ ...l, on: false }))}
      className={cn("relative overflow-hidden rounded-[var(--radius-card)] border border-border bg-card", className)}
      role="img"
      aria-label={alt}
    >
      {children}
      {imageSrc && lens.on ? (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute z-10 rounded-full border-2 border-border-strong shadow-lg"
          style={{
            width: lensSize,
            height: lensSize,
            transform: `translate(${lens.x - lensSize / 2}px, ${lens.y - lensSize / 2}px) scale(1)`,
            left: 0,
            top: 0,
            backgroundImage: `url("${imageSrc}")`,
            backgroundSize: `${zoom * 100}%`,
            backgroundPosition: `${bgX}% ${bgY}%`,
          }}
        />
      ) : null}
    </div>
  )
}
