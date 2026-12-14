import { useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { ChevronLeft, ChevronRight, Shield } from "lucide-react";
import { cn } from "../../../lib/utils";

export type BracketSide = { name: string; score?: number; penalties?: number } | null;
export type BracketMatch = { id: string; home: BracketSide; away: BracketSide; winner?: "home" | "away"; note?: string };
export type BracketRound = { name: string; matches: BracketMatch[] };
export type TournamentBracketProps = { rounds: BracketRound[]; initialRound?: number; className?: string };

const CARD_H = 92, GAP = 16;

function SideRow({ side, isWinner, dimmed }: { side: BracketSide; isWinner: boolean; dimmed: boolean }) {
  return (
    <div className={cn("flex items-center gap-2.5 px-3.5 py-2", dimmed && "opacity-45")}>
      <span aria-hidden className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-muted text-xs font-semibold text-muted-foreground">
        {side ? side.name.slice(0, 2).toUpperCase() : <Shield className="h-3.5 w-3.5" />}
      </span>
      <span className={cn("min-w-0 flex-1 truncate text-sm", isWinner ? "font-semibold text-foreground" : "text-foreground")}>{side?.name ?? "TBD"}</span>
      {side?.score !== undefined && (
        <span className="shrink-0 text-sm font-semibold tabular-nums text-foreground">
          {side.score}{side.penalties !== undefined ? ` (${side.penalties})` : ""}
        </span>
      )}
    </div>
  );
}

/** Knockout bracket that pages a three-round window; later matches centre between their feeders. */
export function TournamentBracket({ rounds, initialRound = 0, className }: TournamentBracketProps) {
  const maxStart = Math.max(0, rounds.length - 3);
  const [start, setStart] = useState(Math.min(initialRound, maxStart));
  const reduce = useReducedMotion();
  const visible = rounds.slice(start, start + 3);
  const baseCount = visible[0]?.matches.length ?? 0;
  const height = baseCount * (CARD_H + GAP);
  const centerY = (roundOffset: number, matchIndex: number) => {
    const span = Math.pow(2, roundOffset);
    return (matchIndex * span + span / 2) * (CARD_H + GAP) - GAP / 2;
  };
  return (
    <div className={cn("rounded-[var(--radius-card)] border border-border bg-card p-5", className)}>
      <div className="flex items-center justify-between gap-4">
        <h2 className="font-semibold text-foreground">Knockout bracket</h2>
        <div className="flex items-center gap-2">
          <button type="button" disabled={start === 0} onClick={() => setStart((s) => Math.max(0, s - 1))} aria-label="Earlier rounds"
            className="rounded-full border border-border p-2 text-foreground transition-opacity hover:bg-muted disabled:opacity-35 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
            <ChevronLeft aria-hidden className="h-4 w-4" />
          </button>
          <span className="text-xs tabular-nums text-muted-foreground" aria-live="polite">{visible[0]?.name} – {visible[visible.length - 1]?.name}</span>
          <button type="button" disabled={start >= maxStart} onClick={() => setStart((s) => Math.min(maxStart, s + 1))} aria-label="Later rounds"
            className="rounded-full border border-border p-2 text-foreground transition-opacity hover:bg-muted disabled:opacity-35 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
            <ChevronRight aria-hidden className="h-4 w-4" />
          </button>
        </div>
      </div>
      <div className="mt-5 grid gap-10 overflow-x-auto pb-2" style={{ gridTemplateColumns: `repeat(${visible.length}, minmax(13rem, 1fr))` }}>
        {visible.map((round, roundOffset) => (
          <div key={round.name}>
            <h3 className="mb-3 text-center text-xs font-medium uppercase tracking-widest text-muted-foreground">{round.name}</h3>
            <div className="relative" style={{ height }}>
              {round.matches.map((match, matchIndex) => {
                const top = centerY(roundOffset, matchIndex) - CARD_H / 2;
                const pens = match.home?.penalties !== undefined && match.away?.penalties !== undefined;
                return (
                  <motion.article key={match.id} layout initial={false}
                    animate={{ top }} transition={reduce ? { duration: 0 } : { duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                    className="absolute inset-x-0 overflow-hidden rounded-[var(--radius-card)] border border-border bg-surface"
                    style={{ height: CARD_H, boxShadow: "var(--shadow-sm)" }}
                    aria-label={`${match.home?.name ?? "TBD"} versus ${match.away?.name ?? "TBD"}`}>
                    <div className="flex items-center justify-between px-3.5 pt-2">
                      <span className="text-[11px] text-muted-foreground">{match.note ?? ""}</span>
                      {(match.home?.score !== undefined || match.away?.score !== undefined) && (
                        <span className="rounded bg-muted px-1.5 py-0.5 text-[11px] font-medium text-muted-foreground">{pens ? "FT (P)" : "FT"}</span>
                      )}
                    </div>
                    <SideRow side={match.home} isWinner={match.winner === "home"} dimmed={Boolean(match.winner && match.winner !== "home")} />
                    <div aria-hidden className="mx-3.5 border-t border-border" />
                    <SideRow side={match.away} isWinner={match.winner === "away"} dimmed={Boolean(match.winner && match.winner !== "away")} />
                  </motion.article>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
export default TournamentBracket;
