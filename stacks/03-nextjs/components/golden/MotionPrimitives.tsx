"use client"
// lint-ui-allow-svg : VectorPathDraw is a motion-graphic primitive, not an icon — strokes use tokens only.
import * as React from "react"
import { motion, useReducedMotion, animate } from "motion/react"
const EASE = [0.2, 0, 0, 1] as const
export function MotionReveal({ children, immediate = false, className }: { children: React.ReactNode; immediate?: boolean; className?: string }) {
  const base = { initial: { opacity: 0, y: 16 }, transition: { duration: 0.25, ease: EASE } }
  if (immediate) return <motion.div data-motion-reveal className={className} {...base} animate={{ opacity: 1, y: 0 }}>{children}</motion.div>
  return <motion.div data-motion-reveal className={className} {...base} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: "some" }}>{children}</motion.div>
}
const container = { hidden: {}, show: { transition: { staggerChildren: 0.06, delayChildren: 0.05 } } }
const item = { hidden: { opacity: 0, y: 12 }, show: { opacity: 1, y: 0, transition: { duration: 0.25, ease: EASE } } }
export function MotionStagger({ children, className }: { children: React.ReactNode; className?: string }) { return <motion.div className={className} variants={container} initial="hidden" whileInView="show" viewport={{ once: true, amount: "some" }}>{children}</motion.div> }
export function MotionStaggerItem({ children, className }: { children: React.ReactNode; className?: string }) { return <motion.div className={className} variants={item}>{children}</motion.div> }
export function KineticCounter({ value, format = (n: number) => Math.round(n).toLocaleString("en-IN"), className }: { value: number; format?: (n: number) => string; className?: string }) {
  const reduced = useReducedMotion(); const [display, setDisplay] = React.useState(reduced ? value : 0)
  React.useEffect(() => { if (reduced) { setDisplay(value); return } const controls = animate(0, value, { duration: 0.8, ease: [0.2, 0, 0, 1], onUpdate: (v) => setDisplay(v) }); return () => controls.stop() }, [value, reduced])
  return <span className={("tabular-nums " + (className || "")).trim()}>{format(display)}</span>
}
export function VectorPathDraw({ className }: { className?: string }) {
  return <svg viewBox="0 0 80 52" className={className} role="img" aria-label="Collections trend rising over the week" fill="none">
    <motion.path d="M4 44 C 20 44, 24 12, 40 20 S 60 36, 76 8" stroke="var(--chart-1)" strokeWidth="2.5" strokeLinecap="round" initial={{ pathLength: 0 }} whileInView={{ pathLength: 1 }} viewport={{ once: true, amount: "some" }} transition={{ duration: 0.8, ease: [0.2, 0, 0, 1] }} />
    <motion.path d="M4 48 C 24 48, 30 30, 44 32 S 64 42, 76 26" stroke="hsl(var(--primary))" strokeWidth="1.5" strokeLinecap="round" initial={{ pathLength: 0 }} whileInView={{ pathLength: 1 }} viewport={{ once: true, amount: "some" }} transition={{ duration: 0.8, delay: 0.15, ease: [0.2, 0, 0, 1] }} />
  </svg>
}
