import { useState } from "react";
import { Moon, Sun } from "lucide-react";
import { cn } from "../../../lib/utils";

export type ThemeToggleVariant = "spin" | "flip" | "slide" | "scale" | "rays";
export type AnimatedThemeTogglesProps = { dark?: boolean; onToggle?: (dark: boolean) => void; variants?: ThemeToggleVariant[]; className?: string };

function Toggle({ variant, dark, onClick }: { variant: ThemeToggleVariant; dark: boolean; onClick: () => void }) {
  const anim =
    variant === "spin" ? (dark ? "rotate-180" : "rotate-0") :
    variant === "flip" ? (dark ? "[transform:rotateY(180deg)]" : "") :
    variant === "slide" ? (dark ? "translate-y-0" : "translate-y-0") :
    variant === "scale" ? (dark ? "scale-90" : "scale-110") : (dark ? "rotate-45" : "rotate-0");
  return (
    <button type="button" onClick={onClick} aria-label={`Switch to ${dark ? "light" : "dark"} theme (${variant})`} aria-pressed={dark}
      className="relative flex h-11 w-11 items-center justify-center overflow-hidden rounded-full border border-border bg-card text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
      <span className={cn("transition-transform duration-500 motion-reduce:transition-none", anim)}>
        {dark ? <Moon aria-hidden className="h-5 w-5" /> : <Sun aria-hidden className="h-5 w-5" />}
      </span>
      {variant === "rays" && !dark && <span aria-hidden className="absolute inset-1 rounded-full border border-dashed border-border motion-safe:animate-spin [animation-duration:9s]" />}
      {variant === "slide" && <span aria-hidden className={cn("absolute bottom-1.5 h-1 w-1 rounded-full bg-primary transition-transform duration-300", dark ? "translate-x-2" : "-translate-x-2")} />}
    </button>
  );
}

export function AnimatedThemeToggles({ dark, onToggle, variants = ["spin", "flip", "slide", "scale", "rays"], className }: AnimatedThemeTogglesProps) {
  const [internal, setInternal] = useState(false);
  const isDark = dark ?? internal;
  const flip = () => { setInternal(!isDark); onToggle?.(!isDark); };
  return <div className={cn("flex flex-wrap items-center gap-3", className)} role="group" aria-label="Theme toggle styles">
    {variants.map((v) => <Toggle key={v} variant={v} dark={isDark} onClick={flip} />)}
  </div>;
}
export default AnimatedThemeToggles;
