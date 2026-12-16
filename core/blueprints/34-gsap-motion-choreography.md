# Blueprint 34: GSAP/Motion Scroll & Kinetic Choreography

> **Opt-in blueprint (inside the router cap):** counts toward the 1–3 component blueprints and loads ONLY on an explicit scroll/kinetic trigger below. Ordinary micro-interactions stay Blueprint 27; 34 never loads just because a page has animation.

## 1. Scope & Auto-Trigger Conditions
- Triggers on: "scroll story", "pinned section", "scrub", "parallax story", "kinetic type", "text reveal animation", "GSAP", "ScrollTrigger", "SplitText", "timeline animation" — or a validated brief whose `art_direction.orchestrated_moment` is a scroll/kinetic moment.
- Pairs with Baseline 00 (always) and the page blueprint (usually 03 landing or 12 showcase). Blueprint 27 still governs micro-interactions; if both are active, both count against the cap and ownership (Section 6) decides who animates what.
- Marketing/showcase surfaces only. Data-dense ops screens, dashboards, and app shells with internal scroll regions never pin or scrub (Blueprint 27 law stands).
- One choreography budget per page: at most ONE pinned stage (Tier-2 law), and that pinned stage IS the brief's one orchestrated moment. A kinetic-type hero counts as the moment. Multi-section scrub storytelling beyond one pinned stage needs the user's explicit override, recorded in the brief.

## 2. Default Theme, Surface Ladder & Color Allocation
- Choreography animates between token states only; it introduces no colors. Gradient sweeps, glows, and hue shifts in brand colors are out of system (Blueprint 27).
- Pinned stages sit on the normal ladder (`--background` / `--surface` bands); the pin changes position, never the surface system. Palette selection is v18 behaviour and untouched.
- Scroll progress indicators use `--primary` or a chart token at 90/8/2 discipline — an accent, never a section wash.

## 3. Typography, Hierarchy & Concentric Geometry
- Kinetic type animates `transform`/`opacity`/`clip-path` on SplitText lines/words/chars with the mask pattern (`mask: "lines"` or equivalent overflow-hidden line wrappers) and `autoSplit` so re-splits on resize/font-load stay correct.
- Text layout never tweens: no letter-spacing, font-size, or line-height animation (Blueprint 27). SplitText splits must revert cleanly, restoring the original DOM text.
- Accessibility: split text keeps the original string available to assistive tech (aria-label on the container, split fragments `aria-hidden`); a headline must never read as single letters to a screen reader.
- Moving elements keep their concentric geometry; transforms apply to the parent, children scale uniformly.

## 4. Exact Layout Architecture & Spatial Rhythm
- No pinning below 1024px. Under 1024px the pinned stage degrades to a normal stacked section with a once-only stagger/fade reveal; content order and copy are identical, nothing is hidden.
- Pin only against page scroll. Never pin inside an AppShell/internal scroll container, a dialog, or a horizontal scroller.
- ScrollTrigger `refresh()` after fonts and images settle; pin-spacer must not create horizontal overflow at 1440px or 390px, and CLS stays within the verify budget (≤ 0.1) during scripted scroll.
- Scrubbed timelines map scroll distance to progress with `scrub` smoothing ≤ 1s; the page must remain fully readable with the timeline at any progress value, including 0.
- Above-the-fold hero content renders at opacity 1 immediately; choreography enhances, never gates (Blueprints 03/27). No-JS and pre-hydration states show final content.

## 5. Sub-Component Anatomy (Element-by-Element Spec)
- One choreography component per pinned/kinetic stage, owning its timeline in one place; sections it animates are passed as refs/children, not reached into globally.
- Engine ownership (merged ui-motion + Blueprint 27 law — one rule, stated once here): CSS for hover/focus/theme/state transitions; Motion (`motion/react`) for React UI micro-interactions, enter/exit, layout indicators, and gestures; GSAP for scroll timelines, pin/scrub, kinetic type, and SVG draw/morph. **One engine per element per property** — never GSAP and Motion tweening the same element, and never Motion layout animation inside a GSAP-pinned container.
- Motion bundle discipline: `LazyMotion` with lazy-loaded features (`domAnimation` by default, `domMax` only when layout/drag is used) and `m` components, inside the single `<MotionConfig reducedMotion="user">`. Importing full `motion` for a fade is a bundle defect.
- GSAP enters only as the user project's npm dependency (`gsap` + `@gsap/react`), route-split/dynamic-imported where the stack allows. **Never vendor GSAP** into the kit, a template, or a generated project: it is free including commercial use but under a proprietary Webflow licence with no redistribution grant; AI-generated GSAP code is permitted, shipping GSAP source is not. Notices entry required wherever the dependency is emitted.

## 6. Keyboard, Pointer & Micro-Interaction Contract
- One GPU allowlist for all choreography (reconciles ui-motion + Blueprint 27): `transform`, `opacity`, `clip-path`, `filter`. GSAP `autoAlpha` is permitted only as the opacity+visibility alias; `rotation`, `scale`, `x`/`y` only as transform aliases. Animating `width`/`height`/`top`/`left`/`margin`/`padding` is banned; discrete hover/focus paint transitions remain Blueprint 27 CSS, not choreography tweens.
- React: `useGSAP(() => { ... }, { scope: containerRef })` from `@gsap/react` — never bare `useEffect` GSAP timelines. Cleanup is revert: unmount kills timelines, ScrollTriggers, and SplitText splits, restoring original DOM/styles. The lint ban is unreverted GSAP, not `useEffect` itself.
- Everything gated behind `gsap.matchMedia()`: `(prefers-reduced-motion: no-preference)` for all choreography, `(min-width: 1024px)` for pinning. Reduced-motion users get final states instantly — no scrub, no pin, no split animation.
- Register plugins once (`gsap.registerPlugin(ScrollTrigger, SplitText)`), in the choreography module, not per component.
- Pointer-driven choreography (magnetic, tilt, cursor trails) is marketing-only, disabled on touch and reduced motion, and never attached to data controls.
- `will-change` is applied sparingly to the animating element only and removed on complete; blanket `will-change` is a perf defect.

## 7. Complete 5-State Pass & Mobile Ergonomics
- Live: the pinned/kinetic stage demonstrates its full timeline on scroll, forwards and backwards, without stuck opacity or orphaned pin-spacers.
- Loading: fonts/images loading must not shift the pinned stage (reserved space, `refresh()` after settle); skeleton language per Blueprint 25, never a blank pinned viewport.
- Empty/Error: choreography never animates error surfaces (no shake/bounce — Blueprint 27); a failed GSAP load leaves final-state content, fully readable.
- Mobile (<1024px): no pin, no scrub; stacked sections, once-only reveals, targets ≥ 40px, no horizontal overflow from split lines.
- Battery/perf: timelines pause off-screen; no infinite decorative loops in the choreography layer; frame cost is measured (scripted-scroll pass) and reported, not asserted smooth from headless numbers alone.

## 8. Explicit Anti-Patterns & Verification Gate
- NEVER two engines on one element/property → ALWAYS the Section 5 ownership split.
- NEVER pinning below 1024px or inside internal scroll containers → ALWAYS degrade to stacked reveal.
- NEVER bare `useEffect` GSAP or unreverted timelines/splits → ALWAYS `useGSAP` scope + matchMedia auto-revert.
- NEVER layout-property tweens → ALWAYS the one GPU allowlist (autoAlpha/rotation only as opacity/transform aliases).
- NEVER vendoring GSAP or shipping its source → ALWAYS the project's own npm dependency + notices.
- NEVER hero content hidden until scroll/JS → ALWAYS opacity 1 above the fold, final states under reduced motion and no-JS.
- Verified by: verify.mjs motion audits (reduced-motion pass, stuck-opacity after scripted scroll, CLS), lint transition rules, and the v20.5 static checker where wired (unreverted-GSAP + ownership rules). Where a checker is not wired, label the audit manual — never claim a gate ran that did not.
- Delivery check: enable reduced motion at the OS level and scroll the full page; nothing pins, scrubs, or splits — final states only.
- Delivery check: resize 1440px → 390px mid-page; the pin releases, SplitText reverts/re-splits cleanly, no overflow, no stuck opacity.
- Delivery check: unmount/remount the choreography route (SPA navigation) three times; no duplicate ScrollTriggers, no leaked inline styles.
- Delivery check: switch the theme and repeat the scroll; every rule holds identically in light and dark.
