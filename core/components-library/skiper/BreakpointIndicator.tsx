import { useEffect, useState } from "react";
import { Monitor, Smartphone, Tablet } from "lucide-react";
import { cn } from "../../../lib/utils";

export type BreakpointIndicatorProps = { className?: string };

function current(width: number) {
  if (width < 640) return { name: "base", Icon: Smartphone };
  if (width < 768) return { name: "sm", Icon: Smartphone };
  if (width < 1024) return { name: "md", Icon: Tablet };
  if (width < 1280) return { name: "lg", Icon: Monitor };
  if (width < 1536) return { name: "xl", Icon: Monitor };
  return { name: "2xl", Icon: Monitor };
}

export function BreakpointIndicator({ className }: BreakpointIndicatorProps) {
  const [width, setWidth] = useState(0);
  useEffect(() => {
    const update = () => setWidth(window.innerWidth);
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);
  const { name, Icon } = current(width);
  return (
    <div role="status" aria-label={`Viewport ${width} pixels, breakpoint ${name}`}
      className={cn("pointer-events-none fixed bottom-4 left-4 z-50 flex items-center gap-2 rounded-full border border-border bg-card/90 px-3 py-1.5 text-xs font-medium text-foreground backdrop-blur-[var(--surface-blur)]", className)}
      style={{ boxShadow: "var(--shadow-md)" }}>
      <Icon aria-hidden className="h-3.5 w-3.5 text-muted-foreground" />
      <span className="tabular-nums">{name} · {width}px</span>
    </div>
  );
}
export default BreakpointIndicator;
