import { useEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "../../../lib/utils";

export type ScratchToRevealProps = { children: ReactNode; className?: string; threshold?: number; onComplete?: () => void; label?: string; width?: number; height?: number };

export function ScratchToReveal({ children, className, threshold = 55, onComplete, label = "Scratch to reveal", width = 420, height = 240 }: ScratchToRevealProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const doneRef = useRef(false);
  const [done, setDone] = useState(false);
  useEffect(() => {
    const canvas = canvasRef.current; if (!canvas) return;
    const ctx = canvas.getContext("2d"); if (!ctx) return;
    const colour = getComputedStyle(document.documentElement).getPropertyValue("--muted").trim() || "currentColor";
    ctx.fillStyle = colour; ctx.fillRect(0, 0, width, height);
    ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue("--muted-foreground").trim();
    ctx.font = "600 15px sans-serif"; ctx.textAlign = "center"; ctx.fillText(label, width / 2, height / 2);
    let drawing = false, checked = 0;
    const scratch = (e: PointerEvent) => {
      if (!drawing) return;
      const rect = canvas.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * width, y = ((e.clientY - rect.top) / rect.height) * height;
      ctx.globalCompositeOperation = "destination-out"; ctx.beginPath(); ctx.arc(x, y, 26, 0, Math.PI * 2); ctx.fill();
      checked += 1;
      if (checked % 12 === 0 && !doneRef.current) {
        const data = ctx.getImageData(0, 0, width, height).data; let clear = 0, total = 0;
        for (let i = 3; i < data.length; i += 160) { total += 1; if (data[i] === 0) clear += 1; }
        if ((clear / Math.max(total, 1)) * 100 >= threshold) { doneRef.current = true; setDone(true); onComplete?.(); ctx.clearRect(0, 0, width, height); }
      }
    };
    const down = (e: PointerEvent) => { drawing = true; canvas.setPointerCapture(e.pointerId); scratch(e); };
    const up = () => { drawing = false; };
    canvas.addEventListener("pointerdown", down); canvas.addEventListener("pointermove", scratch); canvas.addEventListener("pointerup", up);
    return () => { canvas.removeEventListener("pointerdown", down); canvas.removeEventListener("pointermove", scratch); canvas.removeEventListener("pointerup", up); };
  }, [width, height, label, threshold, onComplete]);
  return (
    <div className={cn("relative overflow-hidden rounded-[var(--radius-card)] border border-border", className)} style={{ width, maxWidth: "100%", aspectRatio: `${width} / ${height}` }}>
      <div className="absolute inset-0">{children}</div>
      {!done ? <canvas ref={canvasRef} width={width} height={height} className="absolute inset-0 h-full w-full touch-none cursor-crosshair" aria-label={label} /> : null}
    </div>
  );
}
export default ScratchToReveal;
