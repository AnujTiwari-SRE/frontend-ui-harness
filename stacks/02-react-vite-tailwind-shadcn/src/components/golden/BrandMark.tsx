import { Layers } from "lucide-react"
import { cn } from "../../lib/utils"

// BrandMark: theme-adaptive brand lockup. Pass lightSrc/darkSrc for image
// logos (each shown only in its theme so contrast survives the toggle), or
// use the built-in vector mark, which is token-coloured in both themes.
// v18: the default name is a neutral placeholder, not a baked product —
// pass your brand name (SiteHeader/SiteFooter forward their `brand` prop).
export function BrandMark({ name = "Your brand", lightSrc, darkSrc, className }: { name?: string; lightSrc?: string; darkSrc?: string; className?: string }) {
  if (lightSrc || darkSrc) {
    return <span className={cn("inline-flex items-center gap-2", className)}>
      {lightSrc ? <img src={lightSrc} alt={name + " logo"} className="h-8 w-auto dark:hidden" /> : null}
      {darkSrc ? <img src={darkSrc} alt={name + " logo"} className="hidden h-8 w-auto dark:block" /> : null}
      <span className="text-base font-semibold text-foreground">{name}</span>
    </span>
  }
  return <span className={cn("inline-flex items-center gap-2", className)}>
    <span className="grid h-8 w-8 place-items-center rounded-lg bg-primary text-primary-foreground" aria-hidden="true"><Layers className="h-4 w-4" /></span>
    <span className="text-base font-semibold text-foreground">{name}</span>
  </span>
}
