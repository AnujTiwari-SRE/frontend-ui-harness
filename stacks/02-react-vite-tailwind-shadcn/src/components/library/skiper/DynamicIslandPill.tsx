import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Bell, Mic, Music, Phone, Timer, Wifi } from "lucide-react";
import { cn } from "../../../lib/utils";

export type IslandState = "idle" | "call" | "timer" | "music" | "record" | "share" | "alert";
export type DynamicIslandPillProps = { state?: IslandState; label?: string; detail?: string; onStateChange?: (s: IslandState) => void; showControls?: boolean; className?: string };

const META: Record<IslandState, { icon: typeof Phone; title: string; sub: string; wide: number }> = {
  idle: { icon: Wifi, title: "", sub: "", wide: 120 },
  call: { icon: Phone, title: "Incoming call", sub: "Tap to answer", wide: 300 },
  timer: { icon: Timer, title: "04:59", sub: "Timer running", wide: 260 },
  music: { icon: Music, title: "Now playing", sub: "Ambient mix", wide: 320 },
  record: { icon: Mic, title: "Recording", sub: "00:12", wide: 240 },
  share: { icon: Wifi, title: "Sharing nearby", sub: "Waiting for device", wide: 300 },
  alert: { icon: Bell, title: "Reminder", sub: "Starts in 10 minutes", wide: 300 },
};

export function DynamicIslandPill({ state, label, detail, onStateChange, showControls = true, className }: DynamicIslandPillProps) {
  const [internal, setInternal] = useState<IslandState>("idle");
  const current = state ?? internal;
  const reduce = useReducedMotion();
  const meta = META[current];
  const Icon = meta.icon;
  const pick = (s: IslandState) => { setInternal(s); onStateChange?.(s); };
  return (
    <div className={cn("flex flex-col items-center gap-4", className)}>
      <motion.div layout role="status" aria-live="polite" animate={{ width: meta.wide }} transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 320, damping: 28 }}
        className="flex h-11 items-center justify-center gap-3 overflow-hidden rounded-full bg-foreground px-4 text-background" style={{ boxShadow: "var(--shadow-lg)" }}>
        <AnimatePresence mode="wait" initial={false}>
          <motion.span key={current} initial={{ opacity: 0, scale: 0.85 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.85 }} transition={{ duration: reduce ? 0 : 0.18 }} className="flex min-w-0 items-center gap-2">
            {current === "idle" ? <span aria-hidden className="h-2.5 w-2.5 rounded-full bg-muted-foreground" /> : <>
              <Icon aria-hidden className="h-4 w-4 shrink-0" />
              <span className="min-w-0 truncate text-sm font-medium">{label ?? meta.title}</span>
              <span className="min-w-0 truncate text-xs opacity-70">{detail ?? meta.sub}</span>
              {current === "music" && <span aria-hidden className="flex items-end gap-0.5">{[6, 12, 8, 14].map((h, i) => <span key={i} className="w-0.5 rounded bg-background motion-safe:animate-pulse" style={{ height: h }} />)}</span>}
            </>}
          </motion.span>
        </AnimatePresence>
      </motion.div>
      {showControls && (
        <div className="flex flex-wrap justify-center gap-2" role="group" aria-label="Island state">
          {(Object.keys(META) as IslandState[]).map((s) => (
            <button key={s} type="button" aria-pressed={current === s} onClick={() => pick(s)}
              className={cn("rounded-full border border-border px-3 py-1.5 text-xs capitalize transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring", current === s ? "bg-primary text-primary-foreground" : "bg-card text-foreground hover:bg-muted")}>{s}</button>
          ))}
        </div>
      )}
    </div>
  );
}
export default DynamicIslandPill;
