# Blueprint 02: Real-Time Incident / SRE Console & Replay Room

## 1. Scope & Auto-Trigger Conditions
- Triggers on: "incident room", "war room", "SRE console", "replay room", "on-call", "postmortem timeline", "live debugging session".
- The reference build is a Wexra-style room: live event timeline on the left, presence + prove-it workflow rail on the right.
- Pairs with Baseline 00 (always), plus 13 (custom select), 17 (timeline), 30 (presence), 31 (approval pipeline stepper).

## 2. Default Theme, Surface Ladder & Color Allocation
- Preset `precision-slate`, Dark Mode default and locked unless the user asks otherwise.
- Canvas `--background: oklch(0.125 0.012 255)`; rail `--surface: oklch(0.155 0.014 255)`; cards `--card: oklch(0.185 0.015 255)`; hairlines `--border: oklch(0.265 0.015 255)`. Chalky 0.19 canvases and loud 0.385 borders are banned outright.
- Severity is tint-only: warnings `bg-warning-subtle border-warning-border` + 3px left bar; verdict PASS success tint; FAIL destructive tint. Solid orange/red/green floods are banned.
- `--primary` appears on: the live indicator pulse ring, the Run prove CTA, active filter tab, focus rings. Nothing else.

## 3. Typography, Hierarchy & Concentric Geometry
- Room title 18px `font-semibold tracking-[-0.015em]`; section headings ("Timeline", "Who is here", "Prove the fix") 16px `font-semibold` — never 14px.
- Timestamps, counts, and health figures are `tabular-nums`; resource IDs and namespaces are `JetBrains Mono` chips.
- Concentric: filter bar shell `rounded-xl bg-surface p-1` → tabs `rounded-lg`; event cards `rounded-xl p-3.5 sm:p-4`; raw-detail wells inside cards `rounded-lg bg-surface`.

## 4. Exact Layout Architecture & Spatial Rhythm
- Top bar: `h-14 sticky top-0 border-b bg-card/85 backdrop-blur px-4 sm:px-6` — left: pulsing 8px live dot + title + live-connection pill + mono context chips (`ns: <name>`, `fault: <type>`); right: Copy join link, Search (Ctrl K kbd), ThemeToggle.
- Workspace: `lg:grid-cols-[minmax(0,1fr)_380px] h-[calc(100dvh-3.5rem)]`. The right inspector rail runs flush from under the header to the viewport bottom (`border-l bg-surface`) — an empty top-right quadrant is a build failure.
- Left pane: `flex flex-col min-h-0` — scrollable body `flex-1 overflow-y-auto p-5 sm:p-6 space-y-5`, then the sticky composer as a `shrink-0` sibling.
- Right rail: `p-5 space-y-5 overflow-y-auto` with the presence card and the prove-it card stacked.

## 5. Sub-Component Anatomy (Element-by-Element Spec)
- Summary strip: 4 compact tiles `grid-cols-2 sm:grid-cols-4 gap-3`, `p-3.5 rounded-xl bg-card border` — Events (count), Warnings (count in `--warning` text), Target Health (state word + count), Sandbox Prove (Idle / Running / PASS / FAIL), all figures `tabular-nums`.
- Timeline header row: 16px "Timeline" heading + concentric segmented tabs (All | Warnings | Notes) + "Hide routine events" toggle pill showing the hidden count ("2 routine") + Reset button.
- Event cards (Blueprint 17 anatomy): Line 1 = semantic Badge (Snapshot / Rollout / Warning / Verdict / Note) + concise human summary + right-aligned "Fork from here" (hover/focus-revealed on routine rows, always-visible outline on warning rows). Line 2 = truncated mono resource chip + CopyButton + collapsible "Raw details" disclosure with full UUIDs/logs. Raw one-line Kubernetes dumps are banned.
- Sticky composer: uppercase 11px label "Add a hypothesis / note" + `h-10` input (`text-base md:text-sm`) + Post button; Enter submits; container `border-t bg-card p-4 pb-[max(1rem,env(safe-area-inset-bottom))]`, never clipped below the fold.
- Presence card (Blueprint 30): live count pill, avatar rows with ringed green dots and Driver / You pills, full-width "Take over as driver" outline button.
- Prove card (Blueprint 31): 3-step vertical stepper — custom ARIA select for the candidate fix, Run prove CTA + tinted verdict surface, locked Approve → Apply flow.

## 6. Keyboard, Pointer & Micro-Interaction Contract
- `Ctrl+K` / `Cmd+K` focuses search; `/` focuses the composer input when not typing elsewhere; Enter posts a hypothesis.
- Fork buttons are reachable by Tab and revealed on `group-focus-within` as well as hover — keyboard users never lose actions.
- Copy join link swaps Copy → Copied for 1500ms (Blueprint 23 CopyButton contract).
- Live dot pulses via `opacity` only (GPU), frozen under `prefers-reduced-motion`. All transitions 150ms `cubic-bezier(0.2, 0, 0, 1)`.

## 7. Complete 5-State Pass & Mobile Ergonomics
- Live: streaming-style populated timeline with parsed events, real pod names, plausible counts.
- Loading: skeleton event cards + rail cards matched to geometry; connection pill shows "Connecting" info tint.
- Empty: filtered-to-zero timeline shows icon disc + "No warnings in this window" + "Show all events" CTA.
- Error: disconnected state = destructive-tint banner with Retry; prove FAIL = destructive verdict surface with the failing step named.
- Mobile (< 1024px): rail stacks below the timeline as full-width cards; composer stays pinned; targets ≥ 40px; inputs 16px.

## 8. Explicit Anti-Patterns & Verification Gate
- NEVER a native `<select>` anywhere → ALWAYS Blueprint 13 listbox (lint raw-select rule).
- NEVER solid orange warning rows → ALWAYS warning tint + border + 3px bar.
- NEVER plain-text `<li>` presence rows → ALWAYS Blueprint 30 avatar rows.
- NEVER 14px section headings → ALWAYS 16px semibold.
- NEVER raw unparsed event dumps → ALWAYS the 2-line parsed card.
- NEVER an empty top-right quadrant → the rail is flush header-to-viewport-bottom by construction.
- Verified by: lint-ui PASS; verify.mjs dark-canvas L ≤ 0.165 gate, h2 hierarchy gate, composer-clipping spatial audit = 0 issues.
- NEVER a prove workflow whose verdict is hard-coded text → ALWAYS the 4-state verdict machine (Idle, Running, PASS, FAIL) from Blueprint 31.
- NEVER timestamps in proportional fonts → ALWAYS the mono tabular gutter from Blueprint 17.
- Cross-references: select mechanics in Blueprint 13, presence rows in 30, stepper states in 18 and 31, timeline anatomy in 17.
- Delivery check: shrink to 390px wide; the rail must stack below the timeline and the composer must stay pinned and fully visible.
- Delivery check: switch the candidate fix after a PASS; stages 2 and 3 must reset exactly as Blueprint 31 specifies.
