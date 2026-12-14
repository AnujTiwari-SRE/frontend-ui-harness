import { useRef, useState } from "react";
import { Moon, Sun } from "lucide-react";
import { cn } from "../../../lib/utils";

export type ViewTransitionThemeToggleProps = { dark?: boolean; onToggle?: (dark: boolean) => void; variant?: "circle" | "circle-blur" | "rectangle"; className?: string };

type DocWithVT = Document & { startViewTransition?: (cb: () => void) => { ready: Promise<void> } };

/** Theme toggle that reveals the new theme from the button via the View Transition API (falls back to an instant flip). */
export function ViewTransitionThemeToggle({ dark, onToggle, variant = "circle", className }: ViewTransitionThemeToggleProps) {
  const [internal, setInternal] = useState(false);
  const btnRef = useRef<HTMLButtonElement>(null);
  const isDark = dark ?? internal;
  const apply = (next: boolean) => {
    setInternal(next);
    document.documentElement.classList.toggle("dark", next);
    onToggle?.(next);
  };
  const toggle = () => {
    const next = !isDark;
    const doc = document as DocWithVT;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!doc.startViewTransition || reduce || !btnRef.current) { apply(next); return; }
    const rect = btnRef.current.getBoundingClientRect();
    const x = rect.left + rect.width / 2, y = rect.top + rect.height / 2;
    const radius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
    const transition = doc.startViewTransition(() => apply(next));
    void transition.ready.then(() => {
      const clip = variant === "rectangle"
        ? [`inset(0 0 100% 0)`, `inset(0 0 0 0)`]
        : [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`];
      document.documentElement.animate(
        { clipPath: clip, filter: variant === "circle-blur" ? ["blur(6px)", "blur(0px)"] : undefined },
        { duration: 550, easing: "ease-in-out", pseudoElement: "::view-transition-new(root)" },
      );
    }).catch(() => undefined);
  };
  return (
    <button ref={btnRef} type="button" onClick={toggle} aria-pressed={isDark} aria-label={`Switch to ${isDark ? "light" : "dark"} theme`}
      className={cn("flex h-11 w-11 items-center justify-center rounded-full border border-border bg-card text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring", className)}>
      <span className={cn("transition-transform duration-500 motion-reduce:transition-none", isDark ? "rotate-[360deg]" : "rotate-0")}>
        {isDark ? <Moon aria-hidden className="h-5 w-5" /> : <Sun aria-hidden className="h-5 w-5" />}
      </span>
    </button>
  );
}
export default ViewTransitionThemeToggle;
