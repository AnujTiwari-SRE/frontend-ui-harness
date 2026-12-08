# Blueprint 31: Sandbox Prove, Review & Prod Approval Pipelines

## 1. Scope & Auto-Trigger Conditions
- Triggers on: "approval", "review pipeline", "prove", "verify then apply", "deploy gate", "promote", "sign-off" — and as Card 2 of the Blueprint 02 inspector rail.
- Any workflow where an action must be configured → proven/verified → approved → applied, with later stages locked until earlier ones pass.
- Pairs with Baseline 00 (always), plus 13 (stage-1 select), 18 (stepper states), 21 (verdict AlertSurface).

## 2. Default Theme, Surface Ladder & Color Allocation
- The pipeline lives inside a `--card` (rail) or `--surface` (page section); stage bodies are transparent with the shared left rail in `--border`.
- Verdict tints: Idle = `bg-surface border-border` muted; Running = info pair + subtle pulse; PASS = success pair; FAIL = destructive pair.
- Approve uses an outline-success treatment (`border-success-border text-success hover:bg-success-subtle`); Apply uses outline-destructive; the stage-2 CTA is the pipeline's only solid primary.

## 3. Typography, Hierarchy & Concentric Geometry
- Card/stage headings 16px semibold (rail) or Baseline H2 (page); stage titles `text-sm font-semibold`; hints `text-xs text-muted-foreground`.
- Audit lines are `tabular-nums` ("Approved by Anuj · 22:54:08"); option risk hints `text-xs`.
- Step badges: `size-7 rounded-full text-xs font-semibold tabular-nums` (Blueprint 18 states); verdict box `rounded-xl`; select and buttons `rounded-lg`.

## 4. Exact Layout Architecture & Spatial Rhythm
- Vertical rail: stages stack `space-y-5` inside `p-5`, connected by a 1px vertical line running through the badge column (`relative` wrapper, line `absolute left-[13px] top-2 bottom-2 w-px bg-border`, badges and content `relative` above it).
- Stage anatomy: badge column (28px) + content column (`flex-1 min-w-0 space-y-3`: heading row, control/verdict, hint or audit line).
- Page variant: the same rail inside a `max-w-2xl` card, or horizontal across the top for ≤ 3 short stages (Blueprint 18 horizontal stepper) — vertical is the default for evidence-heavy pipelines.

## 5. Sub-Component Anatomy (Element-by-Element Spec)
- Stage 1 — Configure/Select: badge 1 + heading ("Select candidate fix") + Blueprint 13 custom select (NEVER a native `<select>`) showing the option label + a safety subtitle under it ("Restarts 2 pods · rollback ready").
- Stage 2 — Prove/Verify: badge 2 + single full-width primary CTA ("Run prove") → while running: spinner + "Proving in sandbox..." + the verdict box in Running state → verdict box resolves to PASS (Check icon + one-line evidence summary + "View evidence" disclosure) or FAIL (alert icon + failing step named + "View logs" disclosure).
- Stage 3 — Approve & Apply: badge 3 + locked body (`opacity-60`, hint "Pass the sandbox prove to unlock approval") until stage 2 = PASS; unlocked: Approve (outline-success) records the audit line; then Apply to prod (outline-destructive) opens a Blueprint 19 confirmation dialog naming the target namespace/environment; after apply, the stage shows the applied audit line + a Rollback outline button.
- Changing the stage-1 selection after a PASS resets stages 2–3 to Idle/locked with a muted note ("Selection changed — prove again").

## 6. Keyboard, Pointer & Micro-Interaction Contract
- Stages are sequential by construction: locked controls are `disabled` (not just visually dimmed) with the unlock hint as their `aria-describedby`.
- The verdict box is `role="status"` (PASS/Running) or `role="alert"` (FAIL) so resolutions are announced.
- Confirmation dialog for Apply follows Blueprint 19 (focus trap, verb-explicit button "Apply to prod", focus restore).
- Transitions: verdict state swaps fade 180ms opacity; the Running pulse is opacity-only and stops on resolution and under reduced motion.

## 7. Complete 5-State Pass & Mobile Ergonomics
- Live demo state: stage 1 populated with 2–3 candidate options, stage 2 Idle, stage 3 locked — the full journey must be clickable end-to-end (Run prove resolves to PASS after a simulated delay; a second candidate option resolves to FAIL so both verdicts are reachable).
- Loading: the Running verdict state IS the loading state; the CTA disables with spinner.
- Empty: no candidates available → stage 1 shows a muted empty line + "Refresh candidates" text button; stages 2–3 locked with the reason.
- Error: prove infrastructure failure (distinct from FAIL) = info/warning tint "Sandbox unavailable" + Retry — never recorded as a FAIL verdict.
- Mobile: the rail goes full-width; buttons stack full-width `h-10`; the audit line wraps under the buttons.

## 8. Explicit Anti-Patterns & Verification Gate
- NEVER flat button dumps (Select + Run + Approve + Apply in one row) → ALWAYS the numbered rail with locked progression.
- NEVER a native `<select>` for the candidate → ALWAYS Blueprint 13 (lint raw-select rule).
- NEVER Apply enabled before a PASS → ALWAYS the lock contract with a plain-English hint.
- NEVER infra failures recorded as FAIL → ALWAYS the distinct unavailable state.
- NEVER silent approvals → ALWAYS the `tabular-nums` audit line (who + time).
- Verified by: lint-ui PASS; manual state walk (Idle → Running → PASS → unlocked → confirmed apply) in the demo; verify.mjs dialog smoke for the confirm.
- NEVER a prove step that runs against production data → ALWAYS sandbox-scoped, with the scope named in the stage subtitle.
- NEVER an Apply that hides its target → ALWAYS namespace/environment named in the button's confirmation dialog.
- Cross-references: select in Blueprint 13, stepper states in 18, verdict surfaces in 21, rail context in 02.
- Delivery check: fail a prove on purpose; stage 3 must stay locked and the FAIL evidence disclosure must name the failing step.
- Delivery check: complete a full pass; the audit lines for approve and apply must both show who and the tabular-nums time.
- Delivery check: switch the theme and repeat the primary flow; every rule in this blueprint must hold identically in light and dark.
- Delivery check: navigate the entire surface with keyboard only; no action may be mouse-exclusive and no focus may be lost.
- Delivery check: replace the demo data with the longest realistic strings (names, IDs, titles); nothing may overflow or push actions off-screen.
- Delivery check: throttle the network to slow 3G; skeletons must appear within 200ms and resolve without layout shift.
- Cross-check: every color in the built surface resolves to a ladder or tint token; every number renders in tabular figures.
