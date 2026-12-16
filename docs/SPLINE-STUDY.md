# Spline study — condensed (evidence for Blueprint 37)

Access date for every source: **2026-12-16**. Primary sources only:
spline.design pricing/terms, docs.spline.design, the official
`splinetool/react-spline` repo, npm registry metadata, and direct
measurement of the published npm tarballs (`npm pack`, 2026-12-16).
Labels: **[verified]** read/measured in a primary source · **[assumed]**
reasonable inference · **[unverified]** not found in primary sources.
This is not legal advice. Full study retained outside the kit; this file
is the cited condensation Blueprint 37 rests on.

## Verdict

**Adapted contract only, as an optional user-chosen embed. The harness
default is a distilled 3D-hero contract with no Spline dependency**
(Blueprint 37). Three reasons Spline cannot be built in:

1. The runtime has **no licence grant at all** (no `license` field, no
   LICENSE file in the `@splinetool/runtime@2.0.252` tarball) while
   Spline's Terms §15 forbid distributing the Software — the kit must
   never vendor, bundle, or redistribute it. Npm-dependency use in a
   user's own project rests on implied permission from Spline's own
   install instructions, not a stated licence [verified absence;
   implied licence assumed].
2. Watermark-free web export starts at Hobby ($12/seat/mo billed
   annually), code download at Pro, self-hosted ZIP at Enterprise — a
   zero-spend user gets a watermarked, Spline-hosted scene [verified].
3. Measured runtime cost is heavy: **~285 KB gz floor** before scene
   bytes (Performance below) [verified, measured].

None of that blocks a user who already has a Spline scene from wiring
it into their own project as their own npm dependency.

## Pricing / watermark [verified — spline.design/pricing]

Annual-billing list prices (page showed a 50%-off new-subscriber promo;
monthly prices **[unverified]**, do not quote them):

| Plan | Price | Relevant limits |
|---|---|---|
| Free | $0/mo | Limited personal files; **web exports with watermark** |
| Hobby | $12/seat/mo ($144/yr) | **No watermark on web exports** |
| Pro | $25/seat/mo ($300/yr) | **Download Code Export**; unlimited Variables/APIs/Webhooks |
| Max | $60/seat/mo ($720/yr) | Higher credits/limits |
| Enterprise | Custom | **Code & Self-hosted exports** |

Watermark mechanics [verified]: baked into the scene data by the
publisher (`SplineWatermark` shared image, per the runtime tarball's
own `AGENTS.md`); nothing in embed code toggles it, and code must never
try to hide it. Free users "can publish your scenes with a Spline
logo"; Hobby = "export for the Web without the Spline logo" (pricing
FAQ). GLTF/USDZ/STL export is Pro+.

## Export routes [verified — docs.spline.design]

- Public URL / iframe (`my.spline.design`); events local to the frame.
- `<spline-viewer>` web component (`@splinetool/viewer`); lazy-loads
  by default.
- Code export: Vanilla JS, Three.js, React, Next.js, react-three-fiber;
  animations/events only in Vanilla JS and React exports.
- React: `npm install @splinetool/react-spline @splinetool/runtime`,
  `<Spline scene="https://prod.spline.design/<id>/scene.splinecode" />`.
- Only `.splinecode` loads through the runtime (`.spline` is the editor
  document). Scene URL ids are minted server-side at export and cannot
  be derived from a file/community URL; a Community scene has no
  `.splinecode` until the user remixes and exports their own copy.
- Self-hosted ZIP (scene + runtime + engine, nothing from Spline/CDN)
  is **Enterprise-only**. [assumed] Downloading the single
  `.splinecode` file to self-host (README CORS note) is distinct from
  the gated products; the harness may mention self-hosting a
  user-supplied `.splinecode`, never promise the ZIP below Enterprise.

## Licence [verified]

- `@splinetool/react-spline` 4.2.0: **MIT** (repo + LICENSE file,
  "Copyright (c) 2022 Spline, Inc."; no `license` field in
  package.json). Wrapper is 2,423 B raw / 916 B gzip — all weight is
  the runtime peer.
- `@splinetool/runtime` 2.0.252: **no licence field, no LICENSE file**
  in the tarball. No open-source grant exists; default copyright
  applies. Docs instruct `npm install` + embedding — [assumed] implied
  licence for that intended use in your own project; scope
  (redistribution, templates, resale) **[unverified]** as explicit
  grants. `@splinetool/viewer` treated as proprietary likewise
  [assumed; licence field not separately confirmed].
- Terms (posted 2026-09-29, effective 2026-10-29): §5.2 user owns User
  Content; §2 Community/Library remixes under a Standard Commercial
  License (personal + commercial); §10 no resale of Service/Content
  you do not own; §15 Software is proprietary, no rights transferred,
  do not distribute or create derivative works except as authorised;
  §6.2 Spline may create de-identified/aggregated data from User
  Content and AI interactions and use it for any commercial purpose
  including ML training (tell users before sending them to sign up);
  §11 Spline may modify/discontinue the Service. No competing-builder
  or AI-output clause found **[unverified]** — do not claim either way;
  §10/§15 distribution bans are the operative constraint.
- Consequence: vendoring runtime/viewer/wasm into the kit, a template,
  or a generated project = distributing Spline Software with no grant.
  **Prohibited.** Listing it as a user project's npm dependency,
  installed by the user, is the only permitted shape. The MIT wrapper
  must not be vendored either (useless without the runtime; invites
  the runtime mistake). `wasmPath` only for Enterprise users' own
  exports.

## Performance [verified — measured 2026-12-16 from npm tarballs]

`@splinetool/runtime@2.0.252` (unpacked 38.2 MB, 514 files):

| Artefact | Raw | Gzip |
|---|---|---|
| `build/runtime.js` entry alone | 119,049 B | 37,384 B |
| Static-import closure of `runtime.js` (54 files) | 945,873 B | **285,116 B** |
| All reachable chunks incl. lazy (155 files) | 4,717,986 B | 1,291,474 B |
| Standalone WebGL build | 2,374,064 B | 631,466 B |
| Standalone WebGPU (min) | 1,726,314 B | 504,079 B |
| `physics.wasm` (only if scene uses physics) | 1,569,588 B | 584,365 B |

Static closure is a floor: lazy chunks load per scene features and the
`.splinecode` payload is additional and unbounded. Even the floor
(~285 KB gz) exceeds a typical hero JS budget before scene bytes.
Load behaviour [verified]: gate behind IntersectionObserver or use
`<spline-viewer>` lazy default; preload `.splinecode` only for
above-fold heroes; WebGPU with WebGL fallback (secure context);
`renderOnDemand` default true in the React wrapper; `dispose()` on
unmount; one renderer backend per page. Spline's own guidance:
1–2 embeds per page, never more than 3, avoid full-screen embeds,
<3 lights, "Performance" geometry quality can shrink textures up to 4×.
Mobile: no primary mobile budget found **[unverified]**; poster-only
default on small screens is a harness policy, not a Spline claim.

## Events / variables / accessibility

- Runtime `Application`: `load`, event listeners
  (`mouseDown/Up/Hover`, `keyDown/Up`, `start`, `lookAt`, `follow`,
  `scroll`, `collision`, `rendered`), `findObjectByName/Id`,
  `getSplineEvents()`, `setVariable(s)/getVariable(s)` (duplicate
  names update only the first), `play/stop`, `dispose` [verified].
  Events fire only if authored in the editor. React props include
  `htmlContentMode` (`inline|sandbox|none` — use `sandbox` for scenes
  the user did not author). Unlimited variables/APIs/webhooks are
  Pro+; exact Free/Hobby variable count **[unverified]**.
- Accessibility: no primary documentation of `prefers-reduced-motion`,
  keyboard operability, or canvas ARIA behaviour found
  **[unverified/absent]**. Usable primitives: `app.stop()/play()`;
  poster fallback is the host page's job. Hence Blueprint 37 mandates
  HTML headline/CTA outside the canvas, `aria-hidden` decorative
  canvas, poster for reduced-motion/Save-Data users.

## Zero-spend fit [verified]

Authoring requires an account; embedding an exported scene needs no
account or API key. Zero-spend path exists but is compromised: Free =
limited files + watermarked, Spline-hosted export (terms/availability
can change, §11; de-identified-data licence §6.2). Acceptable only as
user opt-in ("I already have / will make a Spline scene, watermark
understood"), never a harness default, never required to complete a
build. Poster fallback keeps the page complete with Spline
unreachable, blocked, or removed.

## Rules derived (implemented in Blueprint 37)

Default distilled hero: poster `<img>` + optional lazy canvas + HTML
headline/CTA, ≤150 KB gz incremental hero JS, poster-only under
reduced motion/Save-Data. Optional Spline embed: user-supplied scene
only, after watermark/price/account/§6.2 disclosure; npm dependency
only, never vendored; poster/fallback mandatory (timeout ≤6s); count
285 KB gz floor + scene bytes in the budget; max 1 embed/page; never
hide the watermark; `htmlContentMode: 'sandbox'` for third-party
scenes; `aria-hidden` canvas; wire only confirmed events; exit ramp =
remove component + dependency, poster hero intact. Forbidden: Spline
scenes/runtime/viewer code shipped in the kit or templates; account
creation, spend, or watermark removal by the harness; claiming the
runtime is MIT/open source.

## Sources (all accessed 2026-12-16)

- https://spline.design/pricing
- https://spline.design/terms
- https://docs.spline.design/exporting-your-scene/web/exporting-as-code
- https://docs.spline.design/exporting-your-scene/web/exporting-as-spline-viewer
- https://docs.spline.design/exporting-your-scene/web/exporting-as-self-hosted-project
- https://docs.spline.design/exporting-your-scene/web/code-api-for-web
- https://docs.spline.design/exporting-your-scene/how-to-optimize-your-scene
- https://github.com/splinetool/react-spline
- https://www.npmjs.com/package/@splinetool/runtime
- npm tarballs measured locally: `@splinetool/runtime@2.0.252`,
  `@splinetool/react-spline@4.2.0`, `@splinetool/viewer@2.0.252`
