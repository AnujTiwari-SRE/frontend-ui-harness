import { useEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "../../../lib/utils";

export type TrailImage = { src: string; alt: string };
export type ImageCursorTrailProps = { images: TrailImage[]; children?: ReactNode; maxVisible?: number; distance?: number; className?: string };

type Spawn = { id: number; x: number; y: number; img: TrailImage; rotate: number };

/** Spawns fading thumbnails along the pointer path. Fine-pointer + motion-safe only. */
export function ImageCursorTrail({ images, children, maxVisible = 8, distance = 90, className }: ImageCursorTrailProps) {
  const [spawns, setSpawns] = useState<Spawn[]>([]);
  const hostRef = useRef<HTMLDivElement>(null);
  const last = useRef({ x: -999, y: -999, n: 0 });
  const enabled = useRef(false);
  useEffect(() => {
    enabled.current = window.matchMedia("(pointer: fine)").matches && !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }, []);
  const onMove = (e: React.PointerEvent) => {
    if (!enabled.current || images.length === 0 || !hostRef.current) return;
    const rect = hostRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left, y = e.clientY - rect.top;
    if (Math.hypot(x - last.current.x, y - last.current.y) < distance) return;
    last.current = { x, y, n: last.current.n + 1 };
    const spawn: Spawn = { id: last.current.n, x, y, img: images[last.current.n % images.length], rotate: (last.current.n % 5 - 2) * 4 };
    setSpawns((s) => [...s.slice(-(maxVisible - 1)), spawn]);
    window.setTimeout(() => setSpawns((s) => s.filter((p) => p.id !== spawn.id)), 1100);
  };
  return (
    <div ref={hostRef} onPointerMove={onMove} className={cn("relative overflow-hidden rounded-[var(--radius-card)] border border-border bg-surface", className)}>
      {spawns.map((s) => (
        <img key={s.id} src={s.img.src} alt="" aria-hidden className="pointer-events-none absolute h-28 w-20 rounded-[var(--radius-media)] object-cover"
          style={{ left: s.x, top: s.y, transform: `translate(-50%,-50%) rotate(${s.rotate}deg)`, boxShadow: "var(--shadow-md)", animation: "trail-fade 1.1s ease-out forwards" }} />
      ))}
      <style>{`@keyframes trail-fade { 0% { opacity: 0; scale: .8; } 18% { opacity: 1; scale: 1; } 100% { opacity: 0; scale: .92; } }`}</style>
      <div className="relative">{children}</div>
    </div>
  );
}
export default ImageCursorTrail;
