import { useState } from "react";
import { RotateCcw } from "lucide-react";
import { cn } from "../../../lib/utils";

export type SquirclePlaygroundProps = { className?: string };

/** Tune a superellipse ("squircle") corner with sliders; shape drawn as a token-coloured clip-path. */
export function SquirclePlayground({ className }: SquirclePlaygroundProps) {
  const [width, setWidth] = useState(300);
  const [height, setHeight] = useState(200);
  const [exponent, setExponent] = useState(4);
  const points: string[] = [];
  for (let i = 0; i < 64; i++) {
    const t = (i / 64) * Math.PI * 2;
    const cos = Math.cos(t), sin = Math.sin(t);
    const x = 50 + 50 * Math.sign(cos) * Math.pow(Math.abs(cos), 2 / exponent);
    const y = 50 + 50 * Math.sign(sin) * Math.pow(Math.abs(sin), 2 / exponent);
    points.push(`${x.toFixed(2)}% ${y.toFixed(2)}%`);
  }
  const slider = (label: string, value: number, set: (n: number) => void, min: number, max: number, step = 1, unit = "px") => (
    <label className="flex items-center gap-3 text-sm text-foreground">
      <span className="w-20 shrink-0 text-muted-foreground">{label}</span>
      <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => set(Number(e.target.value))}
        aria-label={label} className="min-w-0 flex-1 accent-[var(--primary)]" />
      <span className="w-16 shrink-0 text-right tabular-nums">{value}{unit}</span>
    </label>
  );
  return (
    <div className={cn("rounded-[var(--radius-card)] border border-border bg-card p-5", className)}>
      <div className="flex min-h-56 items-center justify-center rounded-[var(--radius-media)] bg-surface p-6">
        <div aria-hidden className="flex items-center justify-center bg-primary text-sm font-medium text-primary-foreground transition-[width,height] duration-200 motion-reduce:transition-none"
          style={{ width, height, clipPath: `polygon(${points.join(", ")})` }}>Squircle</div>
      </div>
      <div className="mt-5 space-y-3">
        {slider("Width", width, setWidth, 140, 420)}
        {slider("Height", height, setHeight, 100, 320)}
        {slider("Exponent", exponent, setExponent, 2, 8, 0.5, "")}
      </div>
      <button type="button" onClick={() => { setWidth(300); setHeight(200); setExponent(4); }}
        className="mt-4 flex items-center gap-1.5 rounded-full border border-border px-3 py-1.5 text-xs text-foreground hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
        <RotateCcw aria-hidden className="h-3.5 w-3.5" />Reset
      </button>
    </div>
  );
}
export default SquirclePlayground;
