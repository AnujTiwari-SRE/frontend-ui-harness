---
name: ui-motion
description: Motion & motion graphics discipline — CSS/View Transitions, Motion (motion/react), GSAP timelines, Lottie/Rive, Remotion, Three.js/R3F, with token durations/easings and reduced-motion rules. Use for ANY animation, transition, hover/entrance effect, chart animation, or motion-graphic work, in any agent on macOS, Linux or Windows.
---

# UI Motion — decision matrix

## Default building blocks (use these BEFORE writing custom animation code)
- React/Next/TanStack: `components/golden/MotionPrimitives.tsx` — `MotionReveal` (whileInView once/"some", or instant for above-the-fold), `MotionStagger` + `MotionStaggerItem` (stagger 0.06, total <= 350ms), `KineticCounter` (tabular-nums, snaps under reduced motion), `VectorPathDraw` (token strokes only).
- Vanilla (stack 01): `stacks/01-html-css-js/motion.css` — token-driven transitions, reveal/counter patterns and the global reduced-motion collapse, no JS library needed.
- If a needed effect is not in these blocks, extend the block file — do not scatter one-off animation code through feature components.

Pick the SMALLEST tool that does the job. Tokens first: durations --duration-instant (75ms) / fast (150) / normal (250) / slow (450) / cinematic (800); easings --ease-out, --ease-in-out, --ease-snappy, --ease-spring. Animate ONLY transform, opacity, clip-path, filter. Never width/height/top/left/margin/padding. Never transition-all.

## 1. Pure CSS / View Transitions — default
Hover, focus, theme toggle, border/opacity fades, simple route transitions (View Transitions API / Next viewTransition). If CSS can do it in <= 250ms with token easing, stop here.

## 2. Motion (`motion/react`) — React UI micro-interactions
Entrance reveals, AnimatePresence mount/unmount, shared layoutId tab indicators, springs, gestures. Rules:
- Wrap the app ONCE in <MotionConfig reducedMotion="user"> (starters already do).
- Use the Golden MotionPrimitives (MotionReveal, MotionStagger, KineticCounter, VectorPathDraw) before writing new motion code.
- viewport={{ once: true, amount: "some" }} for below-fold reveals; above-the-fold content renders visible immediately — entrance is an enhancement, never a gate.
- Total stagger <= 350ms. Springs for interactive feedback; token-duration tweens for fades.

## 3. GSAP — editorial motion graphics
Timelines, ScrollTrigger pin/scrub, kinetic type (SplitText), SVG morph/draw (MorphSVGPlugin, DrawSVGPlugin), Flip transitions. GSAP 3.13+ plugins incl. ScrollTrigger/SplitText/MorphSVG/DrawSVG/Flip are free — register once.
- React: useGSAP(() => { ... }, { scope: containerRef }) from @gsap/react — never bare useEffect timelines.
- Gate everything behind gsap.matchMedia() with "(prefers-reduced-motion: no-preference)"; reduced users get final states instantly.
- Kill/revert on unmount (useGSAP + matchMedia do this — do not bypass them).

## 4. Lottie / Rive — pre-authored vector graphics
Brand loops, illustrated state machines, product animations. Lazy-load the player + JSON/wasm off the critical path, pause when offscreen (IntersectionObserver), and under reduced motion show the static first frame. Never autoplay a loop next to primary reading text.

## 5. Remotion — programmatic video
Frame-deterministic renders only: useCurrentFrame() + spring() / interpolate(). NEVER setTimeout, CSS transitions or requestAnimationFrame inside a Composition — renders must be pure functions of the frame.

## 6. Three.js / React Three Fiber — 3D & shaders
Cap dpr={[1, 2]}. Dispose geometries/materials/textures on unmount. Pause the render loop when the canvas is hidden/offscreen or reduced motion is preferred (frameloop="demand" where possible). Always ship a CSS/static fallback for WebGL failure. Post-processing is a budget item, not a default.

## Hard anti-patterns (lint/review will flag the spirit of these)
- Hero or above-fold content stuck at opacity: 0 waiting on a scroll observer.
- transition-all when transition-colors / -transform / -opacity suffices.
- Infinite pulsing/floating/bouncing on reading content or primary CTAs.
- Animating layout properties; animating box-shadow blur on large surfaces every frame.
- Motion that blocks input (long entrance before a form is usable).
- Forgetting reduced motion in ANY layer — CSS tokens collapse durations, JS must snap.
