import { useRef, useState, type FormEvent } from "react";
import { ArrowRight, Check } from "lucide-react";
import { cn } from "../../../lib/utils";

export type VanishingTextFormProps = { placeholder?: string; label?: string; onSubmit?: (value: string) => void; className?: string };

type Particle = { x: number; y: number; vx: number; vy: number; life: number };

/** On submit the typed text dissolves into canvas particles, then the field resets. */
export function VanishingTextForm({ placeholder = "Enter your email", label = "Email", onSubmit, className }: VanishingTextFormProps) {
  const [value, setValue] = useState("");
  const [sent, setSent] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const dissolve = (text: string) => {
    const canvas = canvasRef.current, input = inputRef.current;
    if (!canvas || !input || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const rect = input.getBoundingClientRect();
    canvas.width = rect.width; canvas.height = rect.height;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const style = getComputedStyle(input);
    ctx.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
    ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue("--foreground").trim();
    ctx.textBaseline = "middle";
    ctx.fillText(text, 0, rect.height / 2);
    const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
    const particles: Particle[] = [];
    for (let y = 0; y < canvas.height; y += 2) {
      for (let x = 0; x < canvas.width; x += 2) {
        if (data[(y * canvas.width + x) * 4 + 3] > 120) {
          particles.push({ x, y, vx: (Math.random() - 0.2) * 2.4, vy: (Math.random() - 0.5) * 2.4, life: 1 });
        }
      }
    }
    let raf = 0;
    const tick = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      let alive = false;
      for (const p of particles) {
        p.x += p.vx; p.y += p.vy; p.vy -= 0.02; p.life -= 0.022;
        if (p.life > 0) { alive = true; ctx.globalAlpha = Math.max(0, p.life); ctx.fillRect(p.x, p.y, 1.6, 1.6); }
      }
      ctx.globalAlpha = 1;
      if (alive) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    window.setTimeout(() => cancelAnimationFrame(raf), 1600);
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!value.trim()) return;
    dissolve(value);
    onSubmit?.(value);
    setValue("");
    setSent(true);
    window.setTimeout(() => setSent(false), 2400);
  };
  return (
    <form onSubmit={submit} className={cn("w-full max-w-md", className)}>
      <label htmlFor="vanish-input" className="text-sm font-medium text-foreground">{label}</label>
      <div className="relative mt-2 flex items-center gap-2 rounded-full border border-border bg-card p-1.5 pl-5" style={{ boxShadow: "var(--shadow-sm)" }}>
        <div className="relative min-w-0 flex-1">
          <input id="vanish-input" ref={inputRef} value={value} onChange={(e) => setValue(e.target.value)} placeholder={placeholder} autoComplete="email"
            className="w-full bg-transparent text-base text-foreground outline-none placeholder:text-muted-foreground md:text-sm" />
          <canvas ref={canvasRef} aria-hidden className="pointer-events-none absolute inset-0 h-full w-full" />
        </div>
        <button type="submit" aria-label="Submit" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground transition-transform hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
          {sent ? <Check aria-hidden className="h-4 w-4" /> : <ArrowRight aria-hidden className="h-4 w-4" />}
        </button>
      </div>
      <p aria-live="polite" className="mt-2 min-h-5 text-sm text-muted-foreground">{sent ? "Sent. Check your inbox." : ""}</p>
    </form>
  );
}
export default VanishingTextForm;
