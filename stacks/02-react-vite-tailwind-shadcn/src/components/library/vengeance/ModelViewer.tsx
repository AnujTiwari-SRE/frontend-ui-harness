// Vengeance UI pattern, re-implemented token-only (MIT, github.com/Ashutoshx11/VengeanceUI).
"use client";
import { useRef, useState, type PointerEvent, type ReactNode } from "react";
import { Rotate3d, ZoomIn, ZoomOut } from "lucide-react";
import { cn } from "../../../lib/utils";
export type ModelViewerProps = { label?: string; faces?: ReactNode[]; className?: string };
/** Interactive 3D viewer (CSS-3D re-implementation of the WebGL original): drag to orbit,
    scroll/buttons to zoom, arrow keys rotate when focused. Pass up to 6 face contents. */
export function ModelViewer({ label = "3D model", faces, className }: ModelViewerProps) {
  const [rot, setRot] = useState({ x: -18, y: 32 });
  const [zoom, setZoom] = useState(1);
  const drag = useRef<{ x: number; y: number } | null>(null);
  const size = 150, half = size / 2;
  const faceTransforms = [
    `rotateY(0deg) translateZ(${half}px)`, `rotateY(180deg) translateZ(${half}px)`,
    `rotateY(90deg) translateZ(${half}px)`, `rotateY(-90deg) translateZ(${half}px)`,
    `rotateX(90deg) translateZ(${half}px)`, `rotateX(-90deg) translateZ(${half}px)`,
  ];
  const onMove = (e: PointerEvent) => {
    if (!drag.current) return;
    const dx = e.clientX - drag.current.x, dy = e.clientY - drag.current.y;
    drag.current = { x: e.clientX, y: e.clientY };
    setRot((r) => ({ x: Math.min(Math.max(r.x - dy * 0.5, -85), 85), y: r.y + dx * 0.5 }));
  };
  return (
    <div className={cn("rounded-[var(--radius-card)] border border-border bg-surface p-5", className)}>
      <div tabIndex={0} role="application" aria-label={`${label}. Drag to rotate, arrow keys rotate, plus and minus zoom.`}
        onPointerDown={(e) => { drag.current = { x: e.clientX, y: e.clientY }; e.currentTarget.setPointerCapture(e.pointerId); }}
        onPointerMove={onMove} onPointerUp={() => { drag.current = null; }}
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft") setRot((r) => ({ ...r, y: r.y - 12 }));
          if (e.key === "ArrowRight") setRot((r) => ({ ...r, y: r.y + 12 }));
          if (e.key === "ArrowUp") setRot((r) => ({ ...r, x: Math.max(r.x - 12, -85) }));
          if (e.key === "ArrowDown") setRot((r) => ({ ...r, x: Math.min(r.x + 12, 85) }));
          if (e.key === "+" || e.key === "=") setZoom((z) => Math.min(z + 0.15, 1.8));
          if (e.key === "-") setZoom((z) => Math.max(z - 0.15, 0.5));
        }}
        className="flex h-64 cursor-grab touch-none items-center justify-center outline-none [perspective:900px] focus-visible:ring-2 focus-visible:ring-ring active:cursor-grabbing">
        <div aria-hidden className="relative [transform-style:preserve-3d] transition-transform duration-150 ease-out motion-reduce:transition-none"
          style={{ width: size, height: size, transform: `scale(${zoom}) rotateX(${rot.x}deg) rotateY(${rot.y}deg)` }}>
          {faceTransforms.map((t, i) => (
            <div key={i} className={cn("absolute inset-0 flex items-center justify-center border border-primary-border text-sm font-semibold text-foreground",
              i % 2 === 0 ? "bg-primary-subtle/90" : "bg-accent/90")} style={{ transform: t }}>
              {faces?.[i] ?? <Rotate3d className="h-8 w-8 text-primary" />}
            </div>
          ))}
        </div>
      </div>
      <div className="mt-2 flex items-center justify-between">
        <p className="text-sm font-medium text-foreground">{label}</p>
        <div className="flex gap-2">
          <button type="button" aria-label="Zoom out" onClick={() => setZoom((z) => Math.max(z - 0.15, 0.5))}
            className="rounded-full border border-border bg-card p-1.5 text-foreground shadow-xs outline-none hover:border-border-strong focus-visible:ring-2 focus-visible:ring-ring"><ZoomOut aria-hidden className="h-4 w-4" /></button>
          <button type="button" aria-label="Zoom in" onClick={() => setZoom((z) => Math.min(z + 0.15, 1.8))}
            className="rounded-full border border-border bg-card p-1.5 text-foreground shadow-xs outline-none hover:border-border-strong focus-visible:ring-2 focus-visible:ring-ring"><ZoomIn aria-hidden className="h-4 w-4" /></button>
        </div>
      </div>
    </div>
  );
}
export default ModelViewer;
