# Blueprint 37: Distilled 3D Hero & Optional Spline Embed Contract

> **Opt-in blueprint (inside the router cap):** counts toward the 1–3 component blueprints and loads ONLY on a 3D-hero trigger below. The default it enforces needs no Spline at all; Spline is an optional, user-chosen embed inside it. Evidence: `docs/SPLINE-STUDY.md` (primary sources, accessed 2026-12-16).

## 1. Scope & Auto-Trigger Conditions
- Triggers on: "3D hero", "Spline", "interactive 3D landing hero", a user-supplied `scene.splinecode` URL/file — or a validated brief declaring a 3D hero as the orchestrated moment.
- Default route (no Spline): the distilled 3D-hero contract in Sections 4–5, implemented with harness-owned code (CSS/WebGL/ThreeUI catalogue component, or Blueprint 35 when real R3F geometry is required). A 3D hero request alone never implies Spline.
- Optional Spline route: ONLY when the user supplies their own exported scene or explicitly asks for Spline AFTER the disclosure in Section 2. Never invent a scene URL; never use a Community page URL as a `.splinecode` (a Community scene has no `.splinecode` until the user remixes and exports their own copy).
- Pairs with Baseline 00 (always) and the page blueprint (usually 03). The hero scene IS the brief's one orchestrated moment; it does not stack with a Blueprint 34 pinned stage or a Blueprint 35 scene in the same viewport.

## 2. Default Theme, Surface Ladder & Color Allocation
- Disclosure before any Spline embed is generated (verified 2026-12-16, `docs/SPLINE-STUDY.md`): Free-plan web exports carry a baked-in Spline watermark; watermark-free web export starts at Hobby ($12/seat/mo billed annually), code download at Pro ($25/seat/mo annual), self-hosted ZIP at Enterprise only; authoring requires a Spline account; Spline's Terms §6.2 grant it a de-identified-data licence (including ML training) over user content. The harness never creates the account, spends, or promises watermark removal.
- Licence honesty: `@splinetool/react-spline` is MIT, but `@splinetool/runtime` has NO licence grant (no license field, no LICENSE file) and Spline's Terms §15 forbid distributing the Software. Never describe the runtime as MIT/open source. **Never vendor** Spline runtime/viewer/wasm code or `.splinecode` files into the kit, a template, or a generated project — the runtime enters only as the user project's own pinned npm dependency, installed by the user.
- Scene colors must sit inside the token system: poster, frame, and surrounding surfaces use ladder tokens; a scene whose colors fight the palette is re-exported by the user or replaced by the distilled default — never fixed with overlay hacks. Palette selection is v18 behaviour and untouched.

## 3. Typography, Hierarchy & Concentric Geometry
- Headline, subhead, and CTA are real HTML outside the canvas, per Blueprint 03 hero type; the scene is the visual, never the message.
- Poster image is a real `<img>` with sized dimensions and alt text, inside the reserved aspect-ratio box with Baseline 00 concentric radius/border.
- Canvas is `aria-hidden="true"` when decorative (the default). No information or action exists only inside the scene; keyboard users lose nothing.

## 4. Exact Layout Architecture & Spatial Rhythm
- Distilled hero (default): poster image + optional lazy canvas layer + HTML headline/CTA. The page is complete and good-looking with the canvas never loading. Canvas mounts on IntersectionObserver + idle, pauses off-screen and on `visibilitychange`, and stays poster-only under `prefers-reduced-motion`, Save-Data/slow connection, and (by default) small coarse-pointer screens.
- Perf budget (default route): ≤ 150 KB gz incremental JS for the hero effect unless the user explicitly overrides in the brief.
- Spline route budget honesty: the runtime's measured static-import floor is ~285 KB gz (runtime 2.0.252, measured 2026-12-16) BEFORE scene bytes, which are additional and unbounded — count floor + measured scene bytes in the page budget report; never present a Spline hero as lightweight. Max ONE Spline embed per page in harness output (Spline guidance: 1–2, never more than 3); no full-screen canvas on mobile; lazy-mount below the fold; preload the scene only when the hero is above the fold and motion is allowed.
- Reserved aspect-ratio box always (no CLS); poster shown until `onLoad`, and remains on error/timeout (≤ 6s), reduced motion, Save-Data, coarse-pointer small screens by default, and WebGL/WebGPU unavailability.

## 5. Sub-Component Anatomy (Element-by-Element Spec)
- Hero component anatomy (both routes): aspect-ratio stage → poster `<img>` → optional canvas layer → HTML copy/CTA cluster → optional credit line. Removing the canvas layer + dependency must leave the poster hero intact (the exit ramp, documented in the generated README).
- Spline embed shape: `npm i @splinetool/react-spline @splinetool/runtime` (React) or `@splinetool/runtime` (vanilla), pinned in the user project's `package.json`; `<Spline scene="https://prod.spline.design/<id>/scene.splinecode" />` with the user's own exported URL, or a user-supplied `.splinecode` file they host. Never set `wasmPath` to harness-supplied files (Enterprise users' own self-hosted export excepted); never promise the self-hosted ZIP below Enterprise.
- Watermark honesty: never hide, crop, or overlay the Spline logo with CSS/JS. If a watermark is visible on a commercial page, report the plan mismatch instead of fixing it in code. Keep a "Made with Spline" credit for bare-canvas embeds; credit Community creators on remixes (Standard Commercial License permits personal + commercial remix).
- Security: `htmlContentMode: 'sandbox'` unless the user authored the scene and explicitly opts into `inline`; third-party scene URLs are untrusted code-bearing content.
- Events/variables: wire only events `getSplineEvents()` confirms exist; unique variable names (duplicates update only the first); warn that unlimited variables/APIs/webhooks are Pro+; no harness feature may depend on a Spline variable existing.

## 6. Keyboard, Pointer & Micro-Interaction Contract
- `app.stop()` wired to reduced-motion change and off-screen; `dispose()` on unmount or WebGL contexts leak. One renderer backend per page.
- Pointer interaction with the scene is enhancement only: CTAs and nav remain HTML, focus-visible, and reachable without touching the canvas; touch scroll is never trapped by the canvas.
- `renderOnDemand` stays on (React wrapper default); continuous rendering only when the scene genuinely animates, paused when hidden.

## 7. Complete 5-State Pass & Mobile Ergonomics
- Live: poster → canvas crossfade on load with no layout shift; headline/CTA interactive throughout, before and after scene load.
- Loading: poster from first paint; no spinner-only hero, no blank rectangle; scene preload only per Section 4.
- Empty/Error: scene URL dead, Spline unreachable/blocked, WebGL unavailable, or timeout → poster hero remains complete. If Spline changes terms/pricing or the URL dies, the page degrades to poster, never to a hole.
- Mobile: poster by default on small coarse-pointer screens (user may override); never full-screen canvas; targets ≥ 40px.
- Zero-spend fit: completing a harness build never requires a Spline account or spend. The zero-spend Spline path (Free, watermarked, Spline-hosted) is presented as exactly that, with the watermark and hosting dependency stated up front.

## 8. Explicit Anti-Patterns & Verification Gate
- NEVER Spline as the default hero → ALWAYS distilled poster-first hero; Spline only as disclosed user opt-in.
- NEVER vendoring runtime/viewer/wasm/`.splinecode` → ALWAYS the user project's own npm dependency + their own scene.
- NEVER hiding/cropping/overlaying the watermark → ALWAYS report plan mismatch honestly.
- NEVER claiming the runtime is MIT/open source or lightweight → ALWAYS proprietary/unlicensed + ~285 KB gz floor + scene bytes in the budget.
- NEVER a canvas-only hero → ALWAYS poster + HTML copy/CTA, complete with Spline removed.
- NEVER more than one Spline embed per page in harness output → ALWAYS one, lazy, poster-gated.
- Verified by: verify.mjs (CLS, overflow at 390px, reduced-motion, contrast of HTML copy), measured scene + runtime bytes in the budget report, and Spline-blocked fallback check. Headless numbers are a floor, not the user's laptop verdict.
- Delivery check: block `prod.spline.design` (or remove the component); poster hero reads completely, CTA works.
- Delivery check: enable reduced motion and Save-Data; poster only, no runtime fetch.
- Delivery check: inspect the embed for watermark/credit honesty and confirm no runtime files exist in the repo (`git status` clean of vendored Spline code).
- Delivery check: switch the theme; poster, frame, and copy hold identically in light and dark.
