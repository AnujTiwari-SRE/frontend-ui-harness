import { useEffect, useRef, useState, type RefObject } from "react";
import { cn } from "../../../lib/utils";

export type AnimatedBeamProps = {
  containerRef: RefObject<HTMLElement | null>;
  fromRef: RefObject<HTMLElement | null>;
  toRef: RefObject<HTMLElement | null>;
  curvature?: number;
  reverse?: boolean;
  duration?: number;
  className?: string;
};

export function AnimatedBeam({ containerRef, fromRef, toRef, curvature = 0, reverse = false, duration = 4, className }: AnimatedBeamProps) {
  const [path, setPath] = useState("");
  const [size, setSize] = useState({ w: 0, h: 0 });
  const idRef = useRef(`beam-${Math.random().toString(36).slice(2, 8)}`);
  useEffect(() => {
    const update = () => {
      const c = containerRef.current, a = fromRef.current, b = toRef.current;
      if (!c || !a || !b) return;
      const cr = c.getBoundingClientRect(), ar = a.getBoundingClientRect(), br = b.getBoundingClientRect();
      const x1 = ar.left - cr.left + ar.width / 2, y1 = ar.top - cr.top + ar.height / 2;
      const x2 = br.left - cr.left + br.width / 2, y2 = br.top - cr.top + br.height / 2;
      const mx = (x1 + x2) / 2;
      setSize({ w: cr.width, h: cr.height });
      setPath(`M ${x1} ${y1} C ${mx} ${y1 + curvature}, ${mx} ${y2 - curvature}, ${x2} ${y2}`);
    };
    update();
    const ro = new ResizeObserver(update);
    if (containerRef.current) ro.observe(containerRef.current);
    window.addEventListener("resize", update);
    return () => { ro.disconnect(); window.removeEventListener("resize", update); };
  }, [containerRef, fromRef, toRef, curvature]);
  const gid = idRef.current;
  return (
    <svg data-illustration viewBox={`0 0 ${Math.max(size.w, 1)} ${Math.max(size.h, 1)}`} className={cn("pointer-events-none absolute inset-0", className)} aria-hidden="true">
      <defs>
        <linearGradient id={gid} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="var(--primary)" />
          <stop offset="100%" stopColor="var(--chart-2)" />
        </linearGradient>
      </defs>
      <path d={path} fill="none" stroke="var(--border)" strokeWidth="1.5" />
      <path d={path} fill="none" stroke={`url(#${gid})`} strokeWidth="2" strokeLinecap="round" strokeDasharray="60 400" style={{ animation: `beam-dash ${duration}s linear infinite ${reverse ? "reverse" : "normal"}` }} />
      <style>{`@keyframes beam-dash { from { stroke-dashoffset: 460; } to { stroke-dashoffset: 0; } } @media (prefers-reduced-motion: reduce) { path { animation: none !important; } }`}</style>
    </svg>
  );
}

export function AnimatedBeamContainer({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={cn("relative", className)}>{children}</div>;
}
export default AnimatedBeam;
