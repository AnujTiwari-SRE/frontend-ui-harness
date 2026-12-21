# Third-party notices

Frontend UI Harness is Apache-2.0 (see `LICENSE`). The following
third-party material was incorporated or adapted up to v20.0.0
(v19 suites restored into v20; earlier material noted where it
landed). Everything else in the component library is original work
written for this kit; clean-room suites are noted as such and contain
no third-party code. Per-component source, licence, attribution and
route are machine-readable in
`core/components-library/catalogue.json`.

## Vengeance UI — MIT (adapted)

`core/components-library/vengeance/` (89 components) re-implements
the Vengeance UI catalog (Ashutoshx11/VengeanceUI,
https://github.com/Ashutoshx11/VengeanceUI), re-tokenised to this
kit's semantic tokens. Upstream licence: MIT, copyright
"2025-2026 Ashutoshx7". Each file carries a one-line attribution
header. MIT licence text: https://opensource.org/license/mit

## shadcn/ui — MIT (adapted); Radix — MIT (dependency)

`core/components-library/shadcn/` follows shadcn/ui component
patterns (https://ui.shadcn.com), MIT, re-tokenised to this kit.
Where a component builds on a Radix UI primitive
(https://www.radix-ui.com), Radix is an npm dependency of the
generated project, MIT (WorkOS); no Radix source is vendored here.

## Aceternity UI / Magic UI — MIT upstream (pattern re-implementation)

`core/components-library/aceternity/` (50), `magicui/` (41) and the
page templates under `templates/` are original re-implementations
of interaction patterns popularised by Aceternity UI
(https://ui.aceternity.com) and Magic UI (https://magicui.design),
both MIT-licensed upstream. Code was written for this kit and
re-tokenised; this notice is the upstream MIT attribution.

## Lucide — ISC (dependency)

Icons throughout the library are Lucide (https://lucide.dev),
ISC-licensed, consumed via the framework package (`lucide-react`,
`lucide-vue-next`, `lucide-svelte`, `@lucide/astro`). No icon source
or SVG path data is vendored in this kit.

## Motion — MIT (dependency)

Starters and some React sections depend on the `motion` package
(motiondivision/motion), MIT, via npm; no Motion source is
vendored. Motion+ paid material is not used.

## ai-design-skills — MIT

Intake/copy discipline merged into
`core/references/prompt-repair-and-content-packs.md` §7, adapted
from elayadesign/ai-design-skills
(https://github.com/elayadesign/ai-design-skills), MIT. Its
visual-system rules were not adopted (they conflict with this kit's
diversity roll and token system).

## ui-ux-pro-max — MIT (distilled)

Industry/typography reasoning distilled into
`core/references/industry-typography-and-wordmark.md`, adapted from
nextlevelbuilder/ui-ux-pro-max-skill
(https://github.com/nextlevelbuilder/ui-ux-pro-max-skill), MIT
(basic repo only; no Premium material). The upstream palette/style
dataset was deliberately not vendored.

## Google Stitch skills — Apache-2.0 (adapted, standalone)

`scripts/extract-design-md.mjs`, the enhance-prompt merge in
`core/references/prompt-repair-and-content-packs.md` §8, and the
enhance-brief pattern in `skills/enhance-brief/`,
`scripts/enhance-brief.mjs` and
`core/references/enhance-brief-and-brief-audit.md` are adapted
from google-labs-code/stitch-skills
(https://github.com/google-labs-code/stitch-skills), Apache-2.0.
Adaptations are standalone: no Stitch MCP server, Google account, or
Stitch service is required or used. Not an officially supported
Google product.

## nano-banana-parallax (google-gemini/demolab) — Apache-2.0 (adapted pattern)

Blueprint 39 (`core/blueprints/39-parallax-layer-planning.md`), the
`parallax_plan` brief schema (`scripts/lib/parallax-plan.mjs`, mirrored
in `api/src/brief-validate.mjs`), the pixel-QA checker
(`scripts/check-parallax-layers.mjs`), the pipeline contract
(`docs/PARALLAX-LAYER-PIPELINE.md`) and the catalogue template pair
(`templates-parallax-scene-template` +
`vanilla-templates-parallax-scene-template-html`) adapt the
scene/layer-planning pattern of the nano-banana-parallax skill from
google-gemini/demolab (Apache-2.0): 5–6 scenes, 3 transparent depth
layers per scene, and a text-readability check. Adapted, not vendored:
no upstream code, prompts, assets or API keys are included. The
upstream route generates layers through a paid Gemini API key with no
free tier; this kit's default asset route is zero-spend SVG/canvas
planes, and the paid BYOK route is opt-in only behind a recorded cost
acknowledgement in the brief. Not an officially supported Google
product.

## a11y-debugging — Apache-2.0 (adapted)

`core/references/a11y-remediation-playbook.md` adapts the
a11y-debugging skill from ChromeDevTools/chrome-devtools-mcp
(https://github.com/ChromeDevTools/chrome-devtools-mcp), Apache-2.0,
retargeted to this kit's verify.mjs/axe gate. Chrome DevTools MCP is
optional, never required.

## axe-core — MPL-2.0 (vendored, unmodified)

`verification/vendor/axe.min.js` is axe-core 4.10.2, vendored
unmodified since v18 with its licence header intact (MPL-2.0,
file-level copyleft; the file is not modified).

## Clean-room suites (no third-party code)

- `core/components-library/skiper/` (69) — original implementations
  of generic interaction patterns catalogued from Skiper UI's public
  documentation (names/descriptions only). No Skiper source, text,
  or assets are included; upstream terms do not permit
  redistribution, so none occurs.
- `core/components-library/twentyfirst/` (62 indexed + barrel) —
  original implementations of canonical pattern types from
  21st.dev's public featured collections/categories (2026-12-14
  snapshot). 21st.dev has no blanket licence (per-author terms), so
  no 21st.dev or per-author code, prompts, text, or assets are
  included.

## Galleries — distilled archetypes only (no licence claimed)

`core/components-library/sections/` and the archetype references are
original components and own-words pattern distillation inspired by
public galleries: footer.design, landdding.com and recent.design
(layout/footer archetypes). These sites state no reuse licence, so
nothing is copied: no screenshots, entry text, recordings, prompts
or specs from them are included — only generic pattern types
described in the kit's own words.

- **fontinlogo.com** — consulted for the general idea that logo
  wordmarks pair a display face with restrained tracking; no font
  identifications, logo images or entry text are reproduced. Fonts
  themselves remain under their own licences (check before use).
- **60fps.design / motionin.design** — principles only (timing,
  easing, transform/opacity discipline, reduced-motion behaviour),
  restated in the kit's own motion tokens and references. No
  recordings, breakdowns, specs or paid material from either site
  are included; both are proprietary/paid with no redistribution
  right.

## Omitted — Animaster / Animmaster Lib (no licence found)

Animaster (Animmaster Lib) material is **not used at all**: no
licence permitting redistribution could be found in the 2026-12-14
source audit, so no components, code or assets from it appear in
this kit. If a licence is published later, this section must be
revisited before anything is added.

## v20.3 curated sources (licence-checked 2026-12-15, primary sources)

- **Watermelon UI — MIT (adapted).** `watermelon/` (174) + vanilla twins,
  pattern re-implementations after WatermelonCorp/watermelon-platform
  (https://github.com/WatermelonCorp/watermelon-platform), MIT, no pro
  tier per official site. Curated subset only, not the full catalog.
- **Motion core — MIT (adapted); Motion+ omitted.** `motion/` (5) +
  twins after motiondivision/motion core patterns, MIT. Motion+ paid
  APIs/examples are NOT used: terms ban bundling/redistribution as a
  library and FX-type APIs ban porting.
- **Scrolltide — MIT patterns only; library builds omitted.**
  `scrolltide/` (5) + twins from the MIT skill patterns/house style
  (scrolltide/ai-studio-skill). Dual licence: library builds/assets
  may not be redistributed as templates/kits/libraries — none included.
- **ThreeUI Community — MIT (adapted); Pro omitted.** `threeui/` (111: 100 adapted + 11 original inspiration-only templates) +
  twins, original canvas-lite code (no three.js dependency added, no
  remote thumbnails). Community edition MengTo/threeui is MIT; Pro/Beta
  removed upstream and restricted — omitted.
- **Smooth UI — MIT (adapted).** `smoothui/` (129) + twins after
  educlopez/smoothui, MIT.
- **Canvas UI — NOT ported (MIT + Commons Clause).** DavidHDev/canvas-ui
  licence bans selling/sublicensing/redistributing components alone, in
  a bundle, or as a port. `canvasui/` (3) + twins are original generic
  canvas interaction patterns (distilled-archetype), no upstream code,
  and do not count toward the source-mix quota.
- **Unlumen UI — NOT ported (contradictory licence, stricter route).**
  Public repo claims MIT but the author's licence page bans
  redistribution in a UI kit/registry. `unlumen/` (3) + twins are
  original generic luminous patterns (distilled-archetype), no upstream
  code, excluded from the source-mix quota.
- **frontend-design — Apache-2.0 (distilled into machinery).**
  anthropics/skills frontend-design art-direction rules restated in own
  words as the `art_direction` brief field + validator checks and lint
  tells; no prompt text copied.
- **ai-design-skills — MIT (distilled).** elayadesign/ai-design-skills
  anti-slop/art-direction rules restated in own words into the same
  machinery (see also the v19 intake note above).

## v20.5 choreography / 3D / editor sources (licence-checked 2026-12-16)

None of the following is vendored in this kit unless stated; they are
named as opt-in dependencies/routes for Blueprints 33–37 only.

- **GSAP + @gsap/react (Blueprint 34) — proprietary, NEVER vendored.**
  GSAP is distributed under Webflow's proprietary licence (free to use,
  including commercially, since the Webflow acquisition; all plugins
  included), but it is not open source and grants no redistribution
  right for the library itself. Kit rule: npm dependency only
  (`gsap`, `@gsap/react`), never copied into this repo, starters or
  catalogue. Note the licence's restriction on building a competing
  visual animation builder — relevant to any visual-editor product
  surface. AI-generated GSAP code is permitted; the restriction is on
  the library/builder, not on code written with it.
- **Motion (motion/react) — MIT (dependency).** Already the React
  micro-interaction engine (see Motion entries above); v20.5 adds
  LazyMotion discipline only. Motion+ paid APIs/examples remain omitted.
- **three / @react-three/fiber / @react-three/drei (Blueprint 35) —
  MIT (dependencies, not vendored).** Opt-in npm dependencies for real
  R3F scenes; no three.js code is copied into the kit (the ThreeUI
  catalogue entries remain original canvas code, above).
- **Triplex (Blueprint 35, editor-side) — multi-licence, do not claim
  MIT.** Triplex's repository carries different licences per directory;
  the kit's use is config-only (editor configuration for R3F scenes),
  nothing vendored, and any future deeper use must re-check the
  per-directory licence of the exact part used.
- **Theatre.js (Blueprint 35, optional) — core Apache-2.0, studio
  AGPL-3.0, dev-only.** `@theatre/core` is Apache-2.0; `@theatre/studio`
  is AGPL-3.0 and must remain a devDependency/editor tool only — never
  in a production bundle, never vendored.
- **Spline runtime + react-spline (Blueprint 37) — runtime
  proprietary, NEVER vendored; wrapper MIT.** The Spline runtime/player
  is proprietary hosted/npm code with no redistribution grant: scenes
  load from Spline's runtime as a dependency/hosted asset only.
  `@splinetool/react-spline` (the React wrapper) is MIT. No Spline
  runtime code, scene binaries or assets are copied into this kit.
- **Onlook (Blueprint 33, editor-side) — Apache-2.0, nothing
  vendored.** Onlook is an Apache-2.0 visual editor; the kit's editor
  hygiene contract is written so projects stay editable in it (static
  classes, token surfaces). No Onlook code or plugin is included.
