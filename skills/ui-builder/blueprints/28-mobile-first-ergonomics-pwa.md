# Blueprint 28: Mobile Ergonomics, Touch Targets & Safe Areas

## 1. Scope & Auto-Trigger Conditions
- Triggers on: "mobile", "responsive", "PWA", "touch", "tablet", "small screens" — and AUTOMATICALLY as the ergonomics layer of every blueprint (the < 768px rules are not optional).
- Pairs with Baseline 00 (always), plus 19 (bottom sheets), 27 (touch feedback), 13 (mobile select sheets).

## 2. Default Theme, Surface Ladder & Color Allocation
- Mobile uses the same ladder; no separate mobile palette. Bottom bars and sheets sit on `--card`/`--popover` with top hairlines so they read as anchored surfaces over the canvas.
- Touch state colors reuse hover tokens (there is no hover on touch — `:active` uses the hover step).
- The mobile browser chrome (`theme-color` meta) matches `--background` per mode (Blueprint 26).

## 3. Typography, Hierarchy & Concentric Geometry
- Mobile body stays 14px (UI) / 16px (prose); headings step down via the fluid clamps — never below H2 16px.
- Form controls render at 16px on mobile (`text-base md:text-sm`) — this is a zoom-prevention law, not a style choice.
- Numbers stay `tabular-nums`; mono chips may truncate with `min-w-0` before they may shrink.

## 4. Exact Layout Architecture & Spatial Rhythm
- Viewport law: `min-h-dvh` / `h-dvh` everywhere; `100vh` and `min-h-screen` are banned (lint dvh rule).
- Safe areas: sticky bottom composers, tab bars, and drawers use `padding-bottom: max(1rem, env(safe-area-inset-bottom))`; notched landscape keeps `env(safe-area-inset-left/right)` on full-bleed bars.
- Reflow: multi-column workspaces collapse to a single scroll column; split views switch to the swap pattern (Blueprint 07); rails stack below content (Blueprint 02); docs rails collapse (Blueprint 10).
- Page padding on mobile: `p-4`; section rhythm `space-y-6` holds; grids go 1-col → 2-col at `sm` before any desktop multi-col.

## 5. Sub-Component Anatomy (Element-by-Element Spec)
- Touch targets: every button, tab, link-row, checkbox row, and select trigger ≥ 40px tall (`min-h-10`), with ≥ 8px (`gap-2`) separation between adjacent targets.
- Mobile tab bars (when used): fixed bottom, 4–5 destinations max, icon + 11px label, active = `--primary` icon + label, safe-area padded.
- Toolbars wrap: `flex flex-wrap items-center gap-2` — controls never squeeze into illegibility or overflow.
- Tables: `overflow-x-auto` shell OR column shedding (`hidden md:table-cell`) OR card-list transformation — chosen per Blueprint 15; the page itself never scrolls horizontally.
- Sticky headers stay `h-14`; sticky footers/composers are `shrink-0` siblings of scroll regions.

## 6. Keyboard, Pointer & Micro-Interaction Contract
- Touch targets also satisfy external-keyboard focus on tablets: visible `focus-visible` rings, logical order after reflow (DOM order = visual order in single-column mode).
- Tap feedback: `:active` scale/opacity (Blueprint 27); no hover-dependent reveals — hover-revealed actions become always-visible or menu-based on touch (timelines, tables, cards).
- Inputs: correct `inputmode` / `autocomplete` / `type` (email, tel, numeric) so mobile keyboards match the field's job.
- Gestures: swipe is an enhancement only (lane switching, drawer dismissal); every gesture has a button equivalent.

## 7. Complete 5-State Pass & Mobile Ergonomics
- Live: full functionality at 390×844 — nothing is "desktop only" unless the blueprint says so explicitly.
- Loading: skeletons sized for the mobile layout (not scaled-down desktop ghosts); CLS ≤ 0.1 at mobile viewport.
- Empty/Error: state blocks go full-width with `p-4`, CTAs full-width `h-10`+.
- Disabled states remain legible outdoors: muted text still clears 4.5:1 on its surface (Blueprint 26 matrix).
- PWA notes: installable shells keep the app frame (`h-dvh` + safe areas) in standalone mode; offline shows the Blueprint 25 holding screen with Retry.

## 8. Explicit Anti-Patterns & Verification Gate
- NEVER `100vh` / `min-h-screen` → ALWAYS `dvh` units (lint rule).
- NEVER sub-40px touch targets → ALWAYS `min-h-10` interactive rows (verify.mjs tap-target audit ≥ 36px hard floor, 40px target).
- NEVER 14px mobile inputs → ALWAYS 16px (verify.mjs input-font audit).
- NEVER page-level horizontal scroll → ALWAYS internal scroll containers (verify.mjs overflow audit: `scrollWidth <= innerWidth`).
- NEVER hover-only actions → ALWAYS touch-visible equivalents.
- Verified by: verify.mjs mobile combo (390×844) on every route: overflow, tap targets, input font, CLS, composer clipping.
- NEVER shrinking desktop layouts by percentage → ALWAYS the defined reflow patterns per blueprint.
- NEVER gesture-only actions → ALWAYS a visible button equivalent for every swipe.
- Cross-references: bottom sheets in Blueprint 19, mobile select behavior in 13, touch feedback in 27.
- Delivery check: run the full core flow one-handed on a 390px viewport; every primary action must be reachable in the bottom two-thirds.
- Delivery check: rotate to landscape on a phone; shells must keep headers and composers anchored without overlap.
- Delivery check: switch the theme and repeat the primary flow; every rule in this blueprint must hold identically in light and dark.
- Delivery check: navigate the entire surface with keyboard only; no action may be mouse-exclusive and no focus may be lost.
- Delivery check: replace the demo data with the longest realistic strings (names, IDs, titles); nothing may overflow or push actions off-screen.
- Delivery check: throttle the network to slow 3G; skeletons must appear within 200ms and resolve without layout shift.
