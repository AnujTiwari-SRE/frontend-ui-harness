import { useCallback, useRef, useState, type ReactNode, type MouseEvent } from "react";
import { cn } from "../../../lib/utils";

type Particle = { id: number; x: number; y: number; angle: number; dist: number; chart: number; size: number };

export function ConfettiTrigger({ children, className, count = 28 }: { children: ReactNode; className?: string; count?: number }) {
  const [parts, setParts] = useState<Particle[]>([]);
  const fire = useCallback((e: MouseEvent<HTMLButtonElement>) => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const next: Particle[] = Array.from({ length: count }, (_, i) => ({ id: Date.now() + i, x: rect.width / 2, y: rect.height / 2, angle: Math.random() * 360, dist: 48 + Math.random() * 90, chart: (i % 5) + 1, size: 5 + Math.random() * 6 }));
    setParts(next);
    setTimeout(() => setParts([]), 900);
  }, [count]);
  return (
    <button type="button" onClick={fire} className={cn("relative overflow-visible rounded-[var(--radius-control)] bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground shadow-sm transition-opacity motion-reduce:transition-none hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring", className)}>
      <style>{`@keyframes confetti-fly { from { opacity: 1; transform: translate(-50%, -50%) rotate(0deg) scale(1); } to { opacity: 0; transform: translate(calc(-50% + var(--dx)), calc(-50% + var(--dy))) rotate(220deg) scale(0.4); } }`}</style>
      {children}
      {parts.map((p) => { const rad = (p.angle * Math.PI) / 180; return (<span key={p.id} aria-hidden="true" className="pointer-events-none absolute rounded-sm" style={{ left: p.x, top: p.y, width: p.size, height: p.size * 0.6, background: `var(--chart-${p.chart})`, ["--dx" as string]: `${Math.cos(rad) * p.dist}px`, ["--dy" as string]: `${Math.sin(rad) * p.dist}px`, animation: "confetti-fly 850ms var(--ease-out) forwards" }} />); })}
    </button>
  );
}

export function CoolMode({ children, particle, className }: { children: ReactNode; particle?: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [floats, setFloats] = useState<{ id: number; x: number; y: number }[]>([]);
  const onDown = (e: React.PointerEvent) => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const rect = ref.current?.getBoundingClientRect(); if (!rect) return;
    const item = { id: Date.now() + Math.random(), x: e.clientX - rect.left, y: e.clientY - rect.top };
    setFloats((f) => [...f.slice(-12), item]);
    setTimeout(() => setFloats((f) => f.filter((x) => x.id !== item.id)), 1100);
  };
  return (
    <div ref={ref} onPointerDown={onDown} className={cn("relative", className)}>
      <style>{`@keyframes cool-float { from { opacity: 1; transform: translate(-50%, -50%) scale(1); } to { opacity: 0; transform: translate(-50%, -180%) scale(1.25); } }`}</style>
      {children}
      {floats.map((f) => (<span key={f.id} aria-hidden="true" className="pointer-events-none absolute z-10 flex items-center justify-center text-primary" style={{ left: f.x, top: f.y, animation: "cool-float 1050ms var(--ease-out) forwards" }}>{particle ?? <span className="block h-3 w-3 rounded-full bg-primary" />}</span>))}
    </div>
  );
}
export default ConfettiTrigger;
