# Blueprint 27: GPU-Only Micro-Interactions & Motion Choreography

## 1. Scope & Auto-Trigger Conditions
- Triggers on: "animation", "motion", "transitions", "micro-interactions", "hover effects", "page transitions" — and as the motion layer inside every other blueprint (ui-motion skill governs library choice).
- Pairs with Baseline 00 (always), plus 03 (marketing reveals), 08 (streaming), 19 (overlay entrances).

## 2. Default Theme, Surface Ladder & Color Allocation
- Motion never changes the color system; it animates between token states only (hover bg = the ladder's next step, never a new color).
- Skeleton shimmer uses `--muted` → `--elevated` pulses; focus and active states reuse `--ring` and tint tokens.
- A motion effect that introduces a non-token color (glow shadows in brand hues, gradient sweeps) is out of system and banned.

## 3. Typography, Hierarchy & Concentric Geometry
- Text never animates layout: no letter-spacing tweens, no font-size transitions, no line-height morphs.
- Number changes in metrics crossfade (opacity) or swap instantly — counting animations that reflow `tabular-nums` figures are banned on ops surfaces.
- Moving elements keep their radius/geometry; a scaling card scales its concentric children uniformly (transform on the parent only).

## 4. Exact Layout Architecture & Spatial Rhythm
- Timing tokens: `--duration-fast: 150ms` (micro-feedback), overlay entrances 180ms, page/section fades 250ms, cinematic marketing moments ≤ 450ms and rare.
- Easing: `cubic-bezier(0.2, 0, 0, 1)` standard; exits are 20% faster than entrances.
- Stagger: 30ms per item, capped at 350ms total, only for grid/list entrances on marketing and empty-state compositions — never on data-dense ops screens.
- Choreography rule: one moving focal element at a time per viewport region; simultaneous competing animations are a defect.

## 5. Sub-Component Anatomy (Element-by-Element Spec)
- Press feedback: `active:scale-[0.99]` on buttons and clickable cards; release returns over 150ms.
- Hover lifts: data surfaces change border color only; marketing cards may add `translateY(-2px)` + shadow step (transform + shadow, 180ms).
- Overlay entrances (Blueprint 19/14): opacity 0 → 1 + `translateY(4px) → 0` or `scale(0.97) → 1`; drawers slide from their anchored edge.
- Live indicators: pulse via opacity (1 → 0.35) at 1.6s ease-in-out infinite; spinners rotate (transform) at 0.8s linear; progress bars use `transform: scaleX` with `transform-origin: left`.
- Reveal-on-scroll (marketing only): IntersectionObserver adds a class once; elements start at `opacity: 0 translateY(8px)` ONLY below the fold — above-the-fold content starts at opacity 1 (Blueprint 03).

## 6. Keyboard, Pointer & Micro-Interaction Contract
- GPU-only allowlist: `transform`, `opacity`, `clip-path`, `filter`, and paint colors (`color`, `background-color`, `border-color`). Animating `width`, `height`, `top`, `left`, `margin`, or `padding` is banned; `transition-all` is banned (lint rule).
- Focus changes are never animated into view with smooth scrolling under reduced motion; instant jumps instead.
- Pointer-driven effects (magnetic buttons, tilt) are marketing-only, disabled on touch, and never attached to data controls.
- React: wrap apps in `<MotionConfig reducedMotion="user">`; GSAP scoped with `useGSAP()` + `gsap.matchMedia()`; CSS `@media (prefers-reduced-motion: reduce)` clamps all durations to 0.01ms and disables pulses/smooth scroll.

## 7. Complete 5-State Pass & Mobile Ergonomics
- Live: every interactive element demonstrates its hover/focus/active motion in the built demo (no dead-feeling controls).
- Loading: skeleton pulse + spinner language only; content swaps never slide or bounce.
- Empty/Error: state surfaces fade in at 150ms; error surfaces do NOT shake or bounce (alarm motion is banned).
- Mobile: touch feedback is the `:active` scale/opacity (no hover-dependent motion); long-press gestures are never required.
- Battery/perf: no infinite animations off-screen (pause via IntersectionObserver); blur filters animate only on overlays ≤ 180ms.

## 8. Explicit Anti-Patterns & Verification Gate
- NEVER `transition-all` → ALWAYS explicit property lists (lint rule).
- NEVER layout-property keyframes → ALWAYS the GPU allowlist.
- NEVER hero content hidden until scroll → ALWAYS opacity 1 above the fold.
- NEVER shake/bounce error feedback → ALWAYS a calm tint + focus move.
- NEVER parallax on data screens → ALWAYS static, scannable ops surfaces.
- Verified by: verify.mjs motion audits (reduced-motion pass, transition sampling), lint transition rules.
- NEVER animating a list reorder with FLIP on data-dense screens → ALWAYS instant swaps with an opacity fade.
- NEVER infinite decorative loops in app shells → ALWAYS motion with a job (feedback, state, attention).
- Cross-references: overlay entrances in Blueprints 14 and 19, streaming in 08, reduced-motion law in 28.
- Delivery check: enable reduced motion at the OS level and repeat the core flow; nothing may move except instant state changes.
- Delivery check: profile a route transition; no long tasks may be attributed to animation code.
- Delivery check: switch the theme and repeat the primary flow; every rule in this blueprint must hold identically in light and dark.
- Delivery check: navigate the entire surface with keyboard only; no action may be mouse-exclusive and no focus may be lost.
- Delivery check: replace the demo data with the longest realistic strings (names, IDs, titles); nothing may overflow or push actions off-screen.
- Delivery check: throttle the network to slow 3G; skeletons must appear within 200ms and resolve without layout shift.

## 9. Default layer law (v20.8.0 B2)
- Micro-interactions are the DEFAULT LAYER across everything, not an opt-in effect: every interactive element implements its family spec from `core/micro-interactions.json` (18 families — button, toggle-switch, menu, tabs, accordion, dialog-sheet, toast, input, card-press, nav, table-row, slider, checkbox-radio, tooltip, pagination, list, value-change, page-transition), each with press/hover/focus/state-change timing+easing+spring tokens, a touch equivalent (press feedback, never hover-dependent), a reduced-motion fallback, and an Expo Reanimated/haptics mapping. Catalogue entries name their family in `micro_interaction.spec`.
- Perf budget: movement transform/opacity only (clip-path/filter/paint colours for state tints); micro-feedback <=250ms, exits ~20% faster, page transitions <=450ms, stagger capped 350ms; one engine per element per property.
- Enforcement: check-catalogue FAILs micro/new interactive entries without spec+transition evidence and WARNs the 43 legacy evidence gaps via the ratchet baseline (count only shrinks); lint warns `micro-interaction:` on interactive files with no evidence; `scripts/check-micro-interactions.mjs --strict` gates project code tag-by-tag. Opt-out only recorded (`lint-ui-allow-micro`, `data-micro-interaction="none"` + reason). Detail: `docs/MICRO-INTERACTIONS.md`.
