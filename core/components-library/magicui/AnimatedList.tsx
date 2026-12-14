import { useEffect, useState, type ReactNode } from "react";
import { cn } from "../../../lib/utils";

export type AnimatedListProps = { items: ReactNode[]; interval?: number; maxVisible?: number; loop?: boolean; className?: string; delay?: number };

export function AnimatedList({ items, interval = 900, maxVisible = 6, loop = false, className, delay = 0 }: AnimatedListProps) {
  const [count, setCount] = useState(0);
  useEffect(() => {
    if (!items.length) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { setCount(items.length); return; }
    let idx = 0; let timer: ReturnType<typeof setInterval> | undefined;
    const start = setTimeout(() => {
      timer = setInterval(() => {
        idx += 1;
        if (idx > items.length) { if (loop) { idx = 1; } else if (timer) { clearInterval(timer); idx = items.length; } }
        setCount(idx);
      }, interval);
      setCount(1); idx = 1;
    }, delay);
    return () => { clearTimeout(start); if (timer) clearInterval(timer); };
  }, [items.length, interval, loop, delay]);
  const visible = items.slice(0, count).slice(-maxVisible).reverse();
  return (
    <div className={cn("flex flex-col gap-3", className)} aria-live="polite">
      <style>{`@keyframes list-in { from { opacity: 0; transform: translateY(-10px) scale(0.98); } to { opacity: 1; transform: translateY(0) scale(1); } } @media (prefers-reduced-motion: reduce) { @keyframes list-in { from { opacity: 1; } to { opacity: 1; } } }`}</style>
      {visible.map((item, i) => (<div key={`${count - i}`} style={i === 0 ? { animation: "list-in 350ms var(--ease-out) both" } : undefined}>{item}</div>))}
      {!visible.length ? <p className="text-sm text-muted-foreground">Nothing here yet.</p> : null}
    </div>
  );
}
export default AnimatedList;
