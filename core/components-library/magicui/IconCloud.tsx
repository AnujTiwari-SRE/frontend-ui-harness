import { useEffect, useRef, type ComponentType } from "react";
import { cn } from "../../../lib/utils";

export type IconCloudProps = { icons: ComponentType<{ size?: number; className?: string }>[]; className?: string; size?: number };

export function IconCloud({ icons, className, size = 300 }: IconCloudProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const list = icons.slice(0, 24);
  useEffect(() => {
    const wrap = wrapRef.current; if (!wrap) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0, angle = 0, visible = true;
    const nodes = Array.from(wrap.querySelectorAll<HTMLElement>("[data-cloud-icon]"));
    const pts = list.map((_, i) => {
      const y = 1 - (i / Math.max(list.length - 1, 1)) * 2, r = Math.sqrt(Math.max(0, 1 - y * y)), t = i * 2.399963;
      return { x: Math.cos(t) * r, y, z: Math.sin(t) * r };
    });
    const frame = () => {
      if (!reduced) angle += 0.0035;
      nodes.forEach((node, i) => {
        const p = pts[i]; if (!p) return;
        const cos = Math.cos(angle), sin = Math.sin(angle);
        const x = p.x * cos - p.z * sin, z = p.x * sin + p.z * cos;
        const scale = (z + 2.2) / 3.2, px = size / 2 + x * size * 0.36, py = size / 2 + p.y * size * 0.36;
        node.style.transform = `translate(${px}px, ${py}px) translate(-50%, -50%) scale(${scale.toFixed(3)})`;
        node.style.opacity = String(0.35 + scale * 0.65);
      });
      if (visible && !reduced) raf = requestAnimationFrame(frame);
    };
    frame();
    const io = new IntersectionObserver((e) => { const v = e[0]?.isIntersecting ?? true; if (v && !visible && !reduced) raf = requestAnimationFrame(frame); visible = v; }, { threshold: 0.1 });
    io.observe(wrap);
    return () => { cancelAnimationFrame(raf); io.disconnect(); };
  }, [list.length, size]);
  return (
    <div ref={wrapRef} className={cn("relative", className)} style={{ width: size, height: size }} aria-hidden="true">
      {list.map((Icon, i) => (<span key={i} data-cloud-icon className="absolute left-0 top-0 flex items-center justify-center rounded-full border border-border bg-card p-2 text-primary shadow-sm"><Icon size={20} /></span>))}
    </div>
  );
}
export default IconCloud;
