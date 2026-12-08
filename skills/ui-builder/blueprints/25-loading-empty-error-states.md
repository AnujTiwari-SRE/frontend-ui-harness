# Blueprint 25: Complete 5-State Polish & Branded Error Screens

## 1. Scope & Auto-Trigger Conditions
- Triggers on: "loading", "skeleton", "empty state", "error page", "404", "403", "500", "holding screen" — and AUTOMATICALLY as the state layer of every other blueprint.
- Defines the shared anatomy that Blueprints 01–24 reference as "the 3-part empty state", "geometry-matched skeleton", and "tinted error".
- Pairs with Baseline 00 (always), plus 19 (errors inside dialogs), 21 (error surfaces), 26 (holding screens inherit theme).

## 2. Default Theme, Surface Ladder & Color Allocation
- Skeletons use `--muted` blocks on the component's own surface; empty states are transparent on the canvas with a `--surface` icon disc.
- Error screens: card on `--card`; the status icon disc uses the matching tint pair (warning for 403/pending, destructive for 500, info/neutral for 404).
- Retry is the single primary on error screens; secondary actions are outline/ghost.

## 3. Typography, Hierarchy & Concentric Geometry
- Empty/error headings: `text-sm font-semibold` (in-component) or 18px–20px semibold (full screens); explanations `text-sm text-muted-foreground max-w-sm`.
- Correlation IDs and error codes are `font-mono text-xs` with a CopyButton.
- Concentric: full-screen card `rounded-2xl p-8` → icon disc `rounded-full`; in-component wells `rounded-xl`.

## 4. Exact Layout Architecture & Spatial Rhythm
- In-component empty state: `py-12 px-6 flex flex-col items-center text-center gap-3` inside the region it replaces (table body, feed, grid).
- Full-screen holding/error: centered `max-w-md w-full rounded-2xl border bg-card p-8 text-center space-y-4` on the canvas, vertically centered in `min-h-dvh` (minus header where a shell exists).
- Skeleton layouts replicate the target component's outer box, radius, padding, and internal grid exactly — measured, not approximated.

## 5. Sub-Component Anatomy (Element-by-Element Spec)
- Skeleton block language: `bg-muted animate-pulse rounded-md motion-reduce:animate-none`; composed per component (avatar circle + bars for rows, plot ghost for charts, tile ghosts for KPIs).
- 3-part empty state: (1) `size-11 rounded-full border border-border bg-surface flex items-center justify-center text-muted-foreground` icon disc, (2) heading + concrete explanation naming what is missing and why, (3) ONE recovery CTA (primary or outline: "Create first alert", "Reset filters", "Copy join link").
- Error screen: tinted icon disc (`size-12 rounded-full` with severity icon), plain-English heading ("This page didn't load"), reassurance line stating data safety ("Nothing was changed — your work is saved."), optional mono correlation ID + CopyButton, primary Retry / "Return to dashboard".
- 404 variant: neutral disc + "Page not found" + the path shown in mono + dashboard CTA. 403 variant: warning disc + who to ask for access, named by role. Pending/holding variant (HoldingState): info disc + what is being verified + expected next step.

## 6. Keyboard, Pointer & Micro-Interaction Contract
- Retry buttons are real buttons; on full-screen errors, focus lands on the heading (`tabIndex={-1}`) so screen readers announce the failure context.
- Skeleton regions carry `aria-busy="true"` and are removed atomically when content lands (no partial pop-in per element).
- Empty-state CTAs are the region's only primary action; secondary paths (docs link) are text links.
- Pulse animation is the only skeleton motion; it stops under `prefers-reduced-motion` (`motion-reduce:animate-none`).

## 7. Complete 5-State Pass & Mobile Ergonomics
- This blueprint IS the state layer: every component review checks Live (domain data), Interactive (hover/focus/active/disabled), Loading (matched skeleton, CLS < 0.05), Empty (3-part), Error (tinted + Retry).
- State demos: standalone previews include a state-switcher bar (Live | Loading | Empty | Error) toggling all regions together.
- Mobile: full-screen cards go `mx-4 p-6`; in-component empty states keep `py-10`; CTAs full-width `h-10` minimum.
- Error copy is tested at 390px: no clipped correlation IDs (they wrap or truncate with copy).

## 8. Explicit Anti-Patterns & Verification Gate
- NEVER a lone spinner on a blank page → ALWAYS geometry-matched skeletons.
- NEVER "No data" as the whole empty state → ALWAYS the 3-part anatomy with a recovery CTA.
- NEVER raw stack traces or framework error pages → ALWAYS the branded error screen with correlation ID.
- NEVER error text without a data-safety line on mutation failures → ALWAYS the reassurance sentence.
- NEVER skeletons that change layout on load → ALWAYS measured geometry (verify.mjs CLS ≤ 0.05 target, 0.1 hard fail).
- Verified by: verify.mjs CLS audits + state-switcher smoke where present; lint-ui PASS.
- NEVER an empty state whose CTA does nothing → ALWAYS wire it to the create/reset/share action it names.
- NEVER skeleton screens on instant (cached) loads → ALWAYS show skeletons only past a 200ms threshold to avoid flash.
- Cross-references: error surfaces in Blueprint 21, holding screens in 02 and 06 contexts, dialog errors in 19.
- Delivery check: toggle the state switcher through all four states twice; geometry must not shift by more than 2px in any region.
- Delivery check: read every error message aloud; each must say what happened, whether data is safe, and what to do next.
- Delivery check: switch the theme and repeat the primary flow; every rule in this blueprint must hold identically in light and dark.
- Delivery check: navigate the entire surface with keyboard only; no action may be mouse-exclusive and no focus may be lost.
- Delivery check: replace the demo data with the longest realistic strings (names, IDs, titles); nothing may overflow or push actions off-screen.
- Delivery check: throttle the network to slow 3G; skeletons must appear within 200ms and resolve without layout shift.
- Cross-check: every color in the built surface resolves to a ladder or tint token; every number renders in tabular figures.
- Cross-check: every overlay on the surface opens, closes with Escape, and restores focus to its trigger.
