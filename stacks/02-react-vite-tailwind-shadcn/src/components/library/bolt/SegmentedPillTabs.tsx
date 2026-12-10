import * as React from "react"
import { cn } from "../../../lib/utils"

export interface SegmentedOption {
  value: string
  label: string
}

export interface SegmentedPillTabsProps {
  options: SegmentedOption[]
  value: string
  onValueChange: (value: string) => void
  ariaLabel?: string
  className?: string
}

export function SegmentedPillTabs({
  options,
  value,
  onValueChange,
  ariaLabel = "Options",
  className,
}: SegmentedPillTabsProps) {
  const trackRef = React.useRef<HTMLDivElement>(null)
  const buttonRefs = React.useRef(new Map<string, HTMLButtonElement>())
  const [indicator, setIndicator] = React.useState<{
    x: number
    w: number
  } | null>(null)

  const measure = React.useCallback(() => {
    const track = trackRef.current
    const btn = buttonRefs.current.get(value)
    if (!track || !btn) {
      setIndicator(null)
      return
    }
    const trackBox = track.getBoundingClientRect()
    const btnBox = btn.getBoundingClientRect()
    setIndicator({ x: btnBox.left - trackBox.left, w: btnBox.width })
  }, [value])

  React.useLayoutEffect(() => {
    measure()
  }, [measure, options])

  React.useEffect(() => {
    window.addEventListener("resize", measure)
    return () => window.removeEventListener("resize", measure)
  }, [measure])

  return (
    <div
      ref={trackRef}
      role="tablist"
      aria-label={ariaLabel}
      className={cn(
        "relative inline-flex items-center gap-1 rounded-xl bg-muted p-1",
        className
      )}
    >
      {indicator ? (
        <span
          aria-hidden
          className="absolute left-0 top-1 rounded-lg bg-card shadow-sm transition-transform duration-200 ease-out motion-reduce:transition-none"
          style={{
            height: "calc(100% - 0.5rem)",
            width: indicator.w,
            transform: `translateX(${indicator.x}px)`,
          }}
        />
      ) : null}
      {options.map((option) => {
        const active = option.value === value
        return (
          <button
            key={option.value}
            ref={(el) => {
              if (el) buttonRefs.current.set(option.value, el)
              else buttonRefs.current.delete(option.value)
            }}
            role="tab"
            type="button"
            aria-selected={active}
            onClick={() => onValueChange(option.value)}
            className={cn(
              "relative z-10 rounded-lg px-3.5 py-1.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
              active
                ? "text-foreground"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            {option.label}
          </button>
        )
      })}
    </div>
  )
}

export default SegmentedPillTabs
