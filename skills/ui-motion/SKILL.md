---
name: ui-motion
description: Motion & motion graphics discipline — CSS/View Transitions, Motion (motion/react), GSAP timelines, Lottie/Rive, Remotion, Three.js/R3F, with token durations/easings and reduced-motion rules. Use for ANY animation, transition, hover/entrance effect, chart animation, or motion-graphic work, in any agent on macOS, Linux or Windows.
---

# UI Motion — decision matrix

## Default building blocks (use these BEFORE writing custom animation code)
- React/Next/TanStack: `components/golden/MotionPrimitives.tsx` — `MotionReveal` (whileInView once/"some", or instant for above-the-fold), `MotionStagger` + `MotionStaggerItem` (stagger 0.06, total <= 350ms), `KineticCounter` (tabular-nums, snaps under reduced motion), `VectorPathDraw` (token strokes only).
- Vanilla (stack 01): `stacks/01-html-css-js/motion.css` — token-driven transitions, reveal/counter patterns and the global reduced-motion collapse, no JS library needed.
- If a needed effect is not in these blocks, extend the block file — do not scatter one-off animation code through feature components.

Pick the SMALLEST tool that does the job. Tokens first: durations --duration-instant (75ms) / fast (150) / normal (250) / slow (450) / cinematic (800); easings --ease-out, --ease-in-out, --ease-snappy, --ease-spring. Animate ONLY transform, opacity, clip-path, filter — this is the ONE GPU allowlist for every engine (CSS, Motion, GSAP, R3F scene chrome; Blueprint 27 and Blueprint 34 state the same list, never a per-engine variant). Never width/height/top/left/margin/padding. Never transition-all.

**Ownership (v20.5, Blueprint 34):** exactly one engine owns each animated element/section, declared in the brief's `motion_choreography {engine, ownership, pin_budget, reduced_motion}`. GSAP owns scroll choreography (pin/scrub/kinetic type); Motion owns React UI micro-interactions (mount/unmount, layout, gestures); CSS owns hover/focus/theme. Two engines animating one element — or GSAP and Motion both driving scroll — is a defect, not a blend.

## 1. Pure CSS / View Transitions — default
Hover, focus, theme toggle, border/opacity fades, simple route transitions (View Transitions API / Next viewTransition). If CSS can do it in <= 250ms with token easing, stop here.

## 2. Motion (`motion/react`) — React UI micro-interactions
Entrance reveals, AnimatePresence mount/unmount, shared layoutId tab indicators, springs, gestures. Rules:
- Wrap the app ONCE in <MotionConfig reducedMotion="user"> (starters already do).
- Use the Golden MotionPrimitives (MotionReveal, MotionStagger, KineticCounter, VectorPathDraw) before writing new motion code.
- viewport={{ once: true, amount: "some" }} for below-fold reveals; above-the-fold content renders visible immediately — entrance is an enhancement, never a gate.
- Total stagger <= 350ms. Springs for interactive feedback; token-duration tweens for fades.
- **LazyMotion discipline:** import `LazyMotion` + `domAnimation` (or `domMax` only when layout/drag features are actually used) once at the app root and use the `m.*` components under it with `strict` — never pull the full `motion` bundle into every route for a reveal. Feature bundles load lazily; above-the-fold content never waits on them.

## 3. GSAP — editorial motion graphics
Timelines, ScrollTrigger pin/scrub, kinetic type (SplitText), SVG morph/draw (MorphSVGPlugin, DrawSVGPlugin), Flip transitions. GSAP 3.13+ plugins incl. ScrollTrigger/SplitText/MorphSVG/DrawSVG/Flip are free — register once.
- React: useGSAP(() => { ... }, { scope: containerRef }) from @gsap/react — never bare useEffect timelines.
- Gate everything behind gsap.matchMedia() with "(prefers-reduced-motion: no-preference)"; reduced users get final states instantly. matchMedia contexts auto-revert on unmount/breakpoint change — never create ScrollTriggers outside a matchMedia/useGSAP scope that outlive it.
- Kill/revert on unmount (useGSAP + matchMedia do this — do not bypass them). An unreverted gsap context (pin spacers, inline transforms left behind) is a hard anti-pattern.
- **No pinning below 1024px:** pin/scrub stages exist only at >=1024px via matchMedia; below that the same content renders as a normal stacked flow (pin_budget in the brief counts desktop pinned stages only). SplitText kinetic type uses masked lines + autoSplit so resize/reduced-motion never leaves split fragments.

## 4. Lottie / Rive — pre-authored vector graphics
Brand loops, illustrated state machines, product animations. Lazy-load the player + JSON/wasm off the critical path, pause when offscreen (IntersectionObserver), and under reduced motion show the static first frame. Never autoplay a loop next to primary reading text.

## 5. Remotion — programmatic video
Frame-deterministic renders only: useCurrentFrame() + spring() / interpolate(). NEVER setTimeout, CSS transitions or requestAnimationFrame inside a Composition — renders must be pure functions of the frame.

## 6. Three.js / React Three Fiber — 3D & shaders
Cap dpr={[1, 2]}. Dispose geometries/materials/textures on unmount. Pause the render loop when the canvas is hidden/offscreen or reduced motion is preferred (frameloop="demand" where possible). Always ship a CSS/static fallback for WebGL failure. Post-processing is a budget item, not a default.
- **Route first (v20.5, Blueprints 35/37):** the brief's `scene_3d {route: r3f|spline|distilled|none, fallback, poster, budget_kb}` commits the route before code — real R3F, a Spline scene, a distilled (canvas/CSS) scene, or none. Canvas/scene split: the `<Canvas>` shell stays thin and the scene component is dynamically imported behind the poster, so the 3D payload (budget_kb) never blocks first paint or the headline/CTA. The poster is the fallback for WebGL-off, reduced motion and load failure — never a blank canvas.

## Hard anti-patterns (lint/review will flag the spirit of these)
- Hero or above-fold content stuck at opacity: 0 waiting on a scroll observer.
- transition-all when transition-colors / -transform / -opacity suffices.
- Infinite pulsing/floating/bouncing on reading content or primary CTAs.
- Animating layout properties; animating box-shadow blur on large surfaces every frame.
- Motion that blocks input (long entrance before a form is usable).
- Forgetting reduced motion in ANY layer — CSS tokens collapse durations, JS must snap.
- Two engines on one element; unreverted gsap contexts/pin spacers after unmount or route change.
- Pinning or scrubbing below 1024px; a 3D canvas with no poster/fallback, or scene code on the critical path.
