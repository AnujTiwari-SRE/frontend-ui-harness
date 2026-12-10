import { useEffect, useRef, useState } from "react";
import { cn } from "../../../lib/utils";
export type TypingAnimationProps = { text: string; className?: string; speed?: number; loop?: boolean; deleteSpeed?: number };
export function TypingAnimation({ text, className, speed = 55, loop = false, deleteSpeed = 28 }: TypingAnimationProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const [out, setOut] = useState("");
  const [started, setStarted] = useState(false);
  useEffect(() => { const el = ref.current; if (!el) return; const io = new IntersectionObserver((e) => { if (e[0]?.isIntersecting) { setStarted(true); io.disconnect(); } }, { threshold: 0.3 }); io.observe(el); return () => io.disconnect(); }, []);
  useEffect(() => {
    if (!started) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) { setOut(text); return; }
    let i = 0, deleting = false, timer: ReturnType<typeof setTimeout>;
    const step = () => {
      if (!deleting) { i += 1; setOut(text.slice(0, i)); if (i >= text.length) { if (!loop) return; deleting = true; timer = setTimeout(step, 1400); return; } timer = setTimeout(step, speed); }
      else { i -= 1; setOut(text.slice(0, Math.max(i, 0))); if (i <= 0) { deleting = false; timer = setTimeout(step, 400); return; } timer = setTimeout(step, deleteSpeed); }
    };
    timer = setTimeout(step, speed);
    return () => clearTimeout(timer);
  }, [started, text, speed, loop, deleteSpeed]);
  return (<span ref={ref} className={cn("font-sans", className)}><span>{out}</span><span aria-hidden="true" className="ml-0.5 inline-block h-[1em] w-[2px] animate-pulse bg-primary align-middle" /></span>);
}
export default TypingAnimation;
