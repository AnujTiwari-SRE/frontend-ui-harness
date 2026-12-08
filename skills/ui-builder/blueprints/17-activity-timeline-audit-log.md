# Blueprint 17: Structured Event Timeline & Audit Feed

## 1. Scope & Auto-Trigger Conditions
- Triggers on: "timeline", "activity feed", "audit log", "event stream", "history", "recent activity" — and inside Blueprints 01, 02, 07, 09, 23 wherever events are listed.
- Pairs with Baseline 00 (always), plus 30 (actor avatars), 23 (raw detail rendering), 21 (severity surfaces).

## 2. Default Theme, Surface Ladder & Color Allocation
- Event cards on `--card`; rail line `--border`; node dots take semantic token colors (success/warning/destructive/info/primary) at full strength only as 8px dots.
- Severity rows: warning = `bg-warning-subtle border-warning-border` + 3px left bar; verdict pass/fail = success/destructive tints. Routine rows may dim to `opacity-80` at rest, full opacity on hover/focus.
- Raw detail wells sit on `--surface` inside the card — one ladder step down, never a black code flood.

## 3. Typography, Hierarchy & Concentric Geometry
- Timestamps: `font-mono text-xs tabular-nums text-muted-foreground`, right-aligned in a fixed 64px gutter.
- Summaries: `text-sm font-medium text-foreground` with `min-w-0` truncation rules; metadata `text-xs text-muted-foreground`; resource chips `font-mono text-xs`.
- Concentric: cards `rounded-xl` → detail wells `rounded-lg`; badges `rounded-full`; chips `rounded-md`.

## 4. Exact Layout Architecture & Spatial Rhythm
- Item: `flex gap-3 sm:gap-4 group` — gutter (64px) → rail column (16px, centered dot + 1px line) → card (`flex-1 min-w-0`).
- The rail line is continuous across items (`flex-1 w-px bg-border` below each dot; last item's line fades out).
- Feed container scrolls independently where embedded (`max-h-[380px] overflow-y-auto` in dashboard cards; full-pane scroll in rooms).
- Vertical rhythm: `space-y-3` between cards in dense feeds, `space-y-4` in audit views.

## 5. Sub-Component Anatomy (Element-by-Element Spec)
- THE 2-LINE PARSED CARD (single-line string dumps are banned):
  - Top row (`flex items-center justify-between gap-2`): category Badge (Snapshot / Deploy / Warning / Audit / Note / Verdict) + concise human summary + trailing action (Fork / Inspect / View) — hover/focus-revealed on routine rows, always visible on warning/error rows.
  - Bottom row (`mt-1.5 flex flex-wrap items-center gap-2`): truncated mono resource chip (`bg-surface border rounded-md px-1.5 py-0.5 font-mono max-w-[260px] truncate`) + CopyButton + "Details" disclosure toggle.
- Disclosure content: `mt-2.5 rounded-lg bg-surface border p-3 font-mono text-xs overflow-x-auto` with full UUIDs, log lines, or JSON.
- Actor variant (social/audit feeds): swap the badge for a size-6 avatar (Blueprint 30) + actor name in the summary line.
- Filter header (when standalone): concentric segmented tabs (All | Warnings | Notes) + a "Hide routine" toggle pill with hidden count + Reset.

## 6. Keyboard, Pointer & Micro-Interaction Contract
- Disclosure toggles are real buttons with `aria-expanded`; CopyButton follows the 1500ms swap contract.
- Trailing actions are reachable via Tab and revealed on `group-focus-within` — never hover-only.
- New live events prepend with a 180ms opacity fade and an `aria-live="polite"` summary ("New warning: queue depth exceeded") — no scroll hijack if the user has scrolled up; a "N new events" pill appears instead.
- Transitions: background/opacity 150ms only.

## 7. Complete 5-State Pass & Mobile Ergonomics
- Live: 8+ parsed events with mixed categories, severities, actors, and resources.
- Loading: skeleton cards (badge bar + two lines) matched to card height; the rail renders immediately.
- Empty: filtered-to-zero → icon disc + "No warnings in this window" + "Show all events" CTA; virgin feed → "No activity yet" + the action that creates the first event.
- Error: feed failure = one tinted AlertSurface card in the stream position with Retry; previously loaded events stay visible above it.
- Mobile: gutter shrinks to 52px, cards `p-3.5`, trailing actions become always-visible icon buttons (no hover on touch).

## 8. Explicit Anti-Patterns & Verification Gate
- NEVER one-line raw dumps ("#10 Warning step 10 Warning: BackOff...") → ALWAYS the parsed 2-line card.
- NEVER solid severity rows → ALWAYS tint + border + dot/bar language.
- NEVER hover-only actions → ALWAYS focus-within parity and touch-visible actions.
- NEVER proportional timestamp figures → ALWAYS mono `tabular-nums` gutter.
- NEVER an unbounded page-growing feed in a card → ALWAYS the scroll-capped container.
- Verified by: lint-ui PASS; verify.mjs spatial audit (timeline card padding), CLS ≤ 0.05 on prepend.
- NEVER relative times in audit contexts → ALWAYS absolute mono timestamps where the feed is evidence (security, billing, deploys).
- NEVER actor-less audit entries → ALWAYS an actor (person, system, or automation) named in the summary or chip row.
- Cross-references: severity surfaces in Blueprint 21, actors in 30, raw rendering in 23.
- Delivery check: filter the feed to warnings only; routine rows must hide with the count shown on the toggle, and Reset must restore all.
- Delivery check: expand every Details disclosure; none may overflow the card horizontally at 390px.
- Delivery check: switch the theme and repeat the primary flow; every rule in this blueprint must hold identically in light and dark.
- Delivery check: replace the demo data with the longest realistic strings (names, IDs, titles); nothing may overflow or push actions off-screen.
- Delivery check: throttle the network to slow 3G; skeletons must appear within 200ms and resolve without layout shift.
