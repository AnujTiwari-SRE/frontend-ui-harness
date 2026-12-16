# Blueprint 35: Triplex-Ready React Three Fiber 3D Scenes

> **Opt-in blueprint (inside the router cap):** counts toward the 1–3 component blueprints and loads ONLY on an explicit real-3D trigger below. Canvas-lite catalogue components (ThreeUI family) remain the default for decorative canvas effects; 35 is for real geometry, materials, and scene interaction.

## 1. Scope & Auto-Trigger Conditions
- Triggers on: "3D scene", "WebGL", "Three.js", "react-three-fiber", "R3F", "3D product stage/viewer", "interactive 3D model", "Triplex" — or a validated brief declaring a 3D scene as the orchestrated moment.
- Choice rule before loading 35: if a ThreeUI catalogue component or CSS/SVG effect achieves the brief, use it (cheaper, quota-counted, vanilla-twin available). Load 35 only when the brief needs real 3D geometry/lighting/interaction. If the user already has a Spline scene, that is Blueprint 37, not 35.
- Pairs with Baseline 00 (always) and the page blueprint (usually 03 landing or 12 showcase). The scene IS the brief's one orchestrated moment when it is the hero; it does not stack with a Blueprint 34 pinned stage on the same viewport.
- React-family stacks only (02/03/11). HTML/Vue/Svelte/Astro briefs degrade explicitly to poster + catalogue canvas component, recorded in the brief — never a silent heavy port.

## 2. Default Theme, Surface Ladder & Color Allocation
- Scene colors read design tokens: materials/lights/fog derive from CSS variables (`--primary`, chart tokens, surface ladder) read at mount and on theme change. Raw hex in scene code is banned like everywhere else; palette selection is v18 behaviour and untouched.
- The canvas sits inside the normal surface system: reserved aspect-ratio box on `--surface`/`--card`, border/radius per Baseline 00 concentric geometry. The scene never recolors the page around it.
- Light and dark both designed: lighting/background intensity adjusts per theme; a scene that only works in dark mode on a light-default page is a defect.

## 3. Typography, Hierarchy & Concentric Geometry
- All copy lives in HTML outside the canvas: headline, subhead, CTA, labels. Text inside the 3D scene is decoration only and duplicates nothing essential.
- Poster image carries real alt text describing the scene; the canvas itself is `aria-hidden="true"` when decorative (the default) or a labelled region with HTML controls when interactive.
- Overlay UI (badges, controls, hotspots) follows Baseline 00 radius/spacing tokens and stays outside the canvas element so editors and keyboards can reach it.

## 4. Exact Layout Architecture & Spatial Rhythm
- Canvas isolation (the core of this blueprint): scene components are pure R3F (`<mesh>`, lights, controls) in `src/scenes/*.tsx` and contain NO `<Canvas>`, NO DOM, NO data fetching. A separate wrapper component owns `<Canvas>`, dynamic import, poster, and fallback. One Canvas per scene region; never nested Canvases.
- Triplex-ready by construction: because scenes are pure and Canvas-free, the optional `.triplex/config.json` points at them with the corrected glob `"../src/scenes/**/*.tsx"` (globs are relative to the `.triplex/` directory — `src/scenes/**/*.tsx` from project root is wrong and finds nothing). Triplex is editor-side only, config-only in the project, multi-licence per directory (never claim it is MIT), and nothing of it is vendored.
- Dynamic import always: the wrapper lazy-loads the scene (`React.lazy` / Next `dynamic` with `ssr: false` where applicable) behind IntersectionObserver + idle, so three.js never blocks first paint or ships to routes without the scene.
- Poster-first layout: reserved aspect-ratio box (no CLS), poster `<img>` shown until first frame renders, poster remains on WebGL failure, timeout, reduced motion, Save-Data, and (by default) small coarse-pointer screens. The page is complete and good-looking with the canvas never loading.

## 5. Sub-Component Anatomy (Element-by-Element Spec)
- Wrapper (`HeroCanvas`/`ProductStage`): poster, aspect-ratio box, dynamic import, error/timeout fallback, pause wiring, theme-token bridge. Scene (`src/scenes/HeroScene.tsx`): pure R3F only. Props cross the boundary as plain data (colors as token values, quality tier, motion allowed).
- Dependencies are opt-in npm dependencies of the user project only — `three`, `@react-three/fiber` (v9 pairs with React 19), `@react-three/drei` (v10 pairs with fiber v9) — never vendored into the kit/templates, never added to every starter scaffold. MIT licences; notices entry wherever emitted.
- Budgets (hard, reported in the build report): `dpr={[1, 2]}` cap (lower on mobile), < 500k triangles, < 30 draw calls for a hero scene, `frameloop="demand"` wherever the scene is not continuously animated, post-processing only as an explicit budget item, never a default.
- Dispose on unmount: geometries, materials, textures, and render targets released; pause the loop when off-screen, tab-hidden, or reduced motion is preferred. Leaked WebGL contexts across SPA navigation are a defect.
- Theatre.js is EXPERIMENTAL only: core Apache-2.0, studio AGPL-3.0 and dev-only — studio must never enter a production bundle, and React 19/fiber v9 support is unverified, so Theatre needs a spike proof before any production use. Default animation is hand-authored (`useFrame`, springs, GSAP under Blueprint 34 ownership).

## 6. Keyboard, Pointer & Micro-Interaction Contract
- No information or action exists only inside the canvas. Interactive scenes provide equivalent HTML controls (buttons/sliders) that are keyboard reachable with visible focus; orbit/zoom by pointer is an enhancement, never the only path.
- Pointer capture must not trap page scroll on touch: one-finger vertical scroll always scrolls the page over the canvas on mobile.
- Reduced motion: static poster or a single rendered frame with no idle rotation/float; `prefers-reduced-motion` changes apply live.
- Hover raycasting effects are marketing-only and disabled on touch; cursor affordances never hide the native cursor over interactive HTML.

## 7. Complete 5-State Pass & Mobile Ergonomics
- Live: scene renders, theme switch recolors it, resize keeps framing, SPA remount leaks nothing.
- Loading: poster + reserved box from first paint; progress indication only if asset load is genuinely slow; never a blank/black canvas rectangle.
- Empty/Error: WebGL unavailable, context lost, or asset 404 → poster remains with full copy/CTA; error is reported in the build/console, never shown as a broken hero to the user.
- Mobile: poster by default on small coarse-pointer screens (user may override), or reduced dpr/quality tier; no full-screen canvas; targets ≥ 40px for overlay controls.
- Quota honesty: a bespoke scene is not a catalogue id — it does not count toward the source-mix quota, does not displace catalogue picks, and is evidenced in the component plan as bespoke scene work, never marker-claimed as a catalogue component.

## 8. Explicit Anti-Patterns & Verification Gate
- NEVER `<Canvas>` inside a scene file → ALWAYS pure scenes in `src/scenes/`, wrapper owns Canvas/poster/dynamic import.
- NEVER the wrong Triplex glob → ALWAYS `"../src/scenes/**/*.tsx"` relative to `.triplex/`.
- NEVER vendoring three/fiber/drei or adding them to every scaffold → ALWAYS opt-in npm dependencies of the user project.
- NEVER Theatre studio in a production bundle → ALWAYS dev-only, experimental, spike-gated.
- NEVER a canvas-only hero with no poster → ALWAYS poster-first, page complete without WebGL.
- NEVER raw hex scene colors → ALWAYS token-derived colors, both themes.
- Verified by: verify.mjs (CLS, overflow, reduced-motion, contrast of surrounding HTML), bundle measurement of the lazy scene chunk, and WebGL-off/poster fallback check. Headless frame numbers are a floor, not the user's laptop verdict — report measured, label the rest pending.
- Delivery check: disable WebGL (or block the scene chunk); poster hero reads completely, CTA works.
- Delivery check: enable reduced motion; no idle animation, poster or single static frame only.
- Delivery check: navigate away and back three times; WebGL context count stable, no console dispose errors.
- Delivery check: 390px viewport; poster (or reduced tier), no scroll trap, no horizontal overflow.
