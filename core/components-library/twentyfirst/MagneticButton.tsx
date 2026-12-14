// Clean-room pattern (21st.dev categories: Buttons, Cursors). Original implementation.
import { useRef, useState, type MouseEvent, type ReactNode } from "react";
import { useReducedMotion } from "motion/react";
import { cn } from "../../../lib/utils";

export type MagneticButtonProps = {
  children: ReactNode;
  href?: string;
  onClick?: () => void;
  /** Maximum pull in pixels toward the cursor. */
  strength?: number;
  className?: string;
};

export function MagneticButton({ children, href, onClick, strength = 6, className }: MagneticButtonProps) {
  const ref = useRef<HTMLElement | null>(null);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const reduceMotion = useReducedMotion();
  const onMove = (event: MouseEvent) => {
    if (reduceMotion || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const dx = (event.clientX - (rect.left + rect.width / 2)) / rect.width;
    const dy = (event.clientY - (rect.top + rect.height / 2)) / rect.height;
    setOffset({ x: dx * strength * 2, y: dy * strength * 2 });
  };
  const shared = {
    onMouseMove: onMove,
    onMouseLeave: () => setOffset({ x: 0, y: 0 }),
    style: { transform: `translate(${offset.x}px, ${offset.y}px)` },
    className: cn("inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-medium text-primary-foreground shadow-sm transition-transform duration-200 ease-out hover:shadow-md focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none motion-reduce:transition-none", className),
  };
  return href ? (
    <a ref={(el) => { ref.current = el; }} href={href} {...shared}>{children}</a>
  ) : (
    <button ref={(el) => { ref.current = el; }} type="button" onClick={onClick} {...shared}>{children}</button>
  );
}
export default MagneticButton;
