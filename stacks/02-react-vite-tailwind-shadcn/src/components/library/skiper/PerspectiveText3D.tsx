import { useRef, useState, type PointerEvent } from "react";
import { cn } from "../../../lib/utils";

export type PerspectiveText3DProps = { text: string; layers?: number; className?: string };

/** Stacked offset copies of a word that tilt toward the pointer, giving extruded depth. */
export function PerspectiveText3D({ text, layers = 6, className }: PerspectiveText3DProps) {
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const ref = useRef<HTMLDivElement>(null);
  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!window.matchMedia("(pointer: fine)").matches || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const rect = ref.current?.getBoundingClientRect();
    if (!rect) return;
    setTilt({ x: ((e.clientY - rect.top) / rect.height - 0.5) * -18, y: ((e.clientX - rect.left) / rect.width - 0.5) * 24 });
  };
  return (
    <div ref={ref} onPointerMove={onMove} onPointerLeave={() => setTilt({ x: 0, y: 0 })} className={cn("relative select-none [perspective:800px]", className)}>
      <p className="sr-only">{text}</p>
      <div aria-hidden className="relative transition-transform duration-200 ease-out motion-reduce:transition-none" style={{ transform: `rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`, transformStyle: "preserve-3d" }}>
        {Array.from({ length: layers }).map((_, i) => (
          <span key={i} className={cn("block text-6xl font-semibold uppercase leading-none tracking-tight sm:text-8xl", i === layers - 1 ? "relative text-foreground" : "absolute inset-0 text-muted-foreground/40")}
            style={{ transform: `translateZ(${i * 6}px)` }}>{text}</span>
        ))}
      </div>
    </div>
  );
}
export default PerspectiveText3D;
