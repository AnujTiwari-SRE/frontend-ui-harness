import { useEffect, useState, type ReactNode } from "react";
import { Sparkle } from "lucide-react";
import { cn } from "../../../lib/utils";
type Spark = { id: number; x: number; y: number; scale: number; chart: boolean };
export type SparklesTextProps = { children: ReactNode; className?: string; sparkleCount?: number };
export function SparklesText({ children, className, sparkleCount = 7 }: SparklesTextProps) {
  const [sparks, setSparks] = useState<Spark[]>([]);
  useEffect(() => {
    const make = () => setSparks(Array.from({ length: sparkleCount }, (_, i) => ({ id: Date.now() + i, x: Math.random() * 100, y: Math.random() * 100 - 12, scale: 0.5 + Math.random() * 0.9, chart: i % 2 === 0 })));
    make(); const t = setInterval(make, 1800); return () => clearInterval(t);
  }, [sparkleCount]);
  return (
    <span className={cn("relative inline-block", className)}>
      <style>{`@keyframes spark-pop { 0% { opacity: 0; transform: scale(0.2) rotate(0deg); } 40% { opacity: 1; } 100% { opacity: 0; transform: scale(1.1) rotate(70deg); } } @media (prefers-reduced-motion: reduce) { .spark-pop { display: none; } }`}</style>
      {sparks.map((s) => (<span key={s.id} aria-hidden="true" className="spark-pop pointer-events-none absolute" style={{ left: `${s.x}%`, top: `${s.y}%`, color: s.chart ? "var(--chart-3)" : "var(--primary)", animation: "spark-pop 1.7s var(--ease-out) both" }}><Sparkle size={Math.round(13 * s.scale)} fill="currentColor" /></span>))}
      <span className="relative">{children}</span>
    </span>
  );
}
export default SparklesText;
