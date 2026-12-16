# vNext contracts — structural law for blueprints 33–37 (v20.5.0 chunk A)

Date: 2026-12-16. This file records the structural decisions chunk A
implemented in `core/blueprints/` (+ mirror) so later chunks (brief
schema, checker, API routing, skills restatements, installers, notices)
implement the same law instead of re-deriving it. It is a coordination
contract, not user-facing documentation. Evidence inputs: vNext
research report + collisions matrix (C1–C18), machinery map, and
`docs/SPLINE-STUDY.md`, all 2026-12-16.

## Structural law (implemented in ROUTER.md + blueprints 33–37)

- **Contracts beside the cap:** `33-editor-agent-hygiene-contract.md`
  and `36-ai-rules-digest-contract.md` are always-on (hygiene /
  generated digest), NOT counted in the 1–3 component blueprints,
  never displace a component slot, and their Section 8 is audited.
  Plan line: `Active Blueprints: 00 + <page> + <components> · Contracts: 33, 36`.
- **Opt-in inside the cap:** `34-gsap-motion-choreography.md`,
  `35-triplex-3d-r3f-scenes.md`, `37-spline-3d-hero-contract.md`
  count toward the 1–3 and load only on explicit trigger phrases or a
  validated-brief declaration. Component range is written split
  (`13`–`32` plus opt-in `34`/`35`/`37`), never contiguous `13–37`.
- **Frozen:** blueprints `00`–`32` untouched (not renumbered, not
  rewritten). Where 34 reconciles motion law, it states the merged
  rule in 34 and references ui-motion/Blueprint 27; it does not edit
  them. Any future amendment to 27/ui-motion must keep the one GPU
  allowlist identical: `transform`, `opacity`, `clip-path`, `filter`,
  with GSAP `autoAlpha` as opacity+visibility alias and
  `rotation`/`scale`/`x`/`y` as transform aliases.
- **Precedence:** user > project `DESIGN.md`/`tokens.css` > validated
  brief (art_direction/quota/concept/stack/facts ledger) > blueprints
  `01`–`37` as routed > Baseline `00`. **No MCP tier**, no
  remote-brief tier. `AI_RULES.md` (36) ranks below brief + tokens;
  conflict ⇒ brief/tokens win, digest regenerated. Facts stay
  ledger/assumed-badge law, never "immutable" external facts.
- **Palette v18 untouched:** curated presets + bespoke seed-hue.
  33–37 record/consume palette decisions; none re-picks or re-rolls.
- **Never vendor:** GSAP (proprietary Webflow licence, free incl.
  commercial, no redistribution grant), Spline runtime/viewer/wasm
  (no licence grant; Terms §15), and three.js/fiber/drei (MIT, but
  opt-in weight) never ship inside the kit, templates, or generated
  projects. Each enters only as the user project's own npm
  dependency, with a THIRD-PARTY-NOTICES entry wherever emitted.
  Theatre studio (AGPL-3.0) is dev-only, experimental, spike-gated;
  Triplex is editor-side/config-only, multi-licence (never claim MIT).

## Per-blueprint decisions later chunks must honour

- **33:** editor-agnostic (no Onlook plugin/`data-oid` protection —
  stale mechanism). Static literal classes, semantic wrappers,
  edit boundary (page composition editable, catalogue internals not),
  markers/badges survive edits, real per-starter token paths
  (02 `src/tokens.css`, 03 `app/tokens.css`, 11 verify in scaffold;
  never `src/styles/globals.css`).
- **34:** ownership split CSS / Motion / GSAP, one engine per element
  per property, no Motion layout animation inside pinned containers;
  `useGSAP` scope + revert (lint ban = unreverted GSAP, not
  `useEffect`); `gsap.matchMedia()` reduced-motion + min-width gates;
  **no pin below 1024px**; one pinned stage = the brief's one
  orchestrated moment; SplitText mask/`autoSplit` + aria-safe splits;
  `LazyMotion` + lazy features for Motion bundle discipline.
- **35:** Canvas isolation (pure scenes in `src/scenes/*.tsx`, wrapper
  owns Canvas/poster/dynamic import); corrected Triplex glob
  `"../src/scenes/**/*.tsx"` (relative to `.triplex/`); poster-first,
  dynamic import, dpr/frameloop/triangle/draw-call budgets, dispose,
  token-derived scene colors; bespoke scene is not a catalogue id
  (quota denominator unchanged, evidenced as bespoke); ThreeUI
  catalogue component first when canvas-lite suffices.
- **36:** generated `AI_RULES.md`, deterministic/local/zero-spend from
  validated brief + tokens, **<120 lines** (the one number), header
  hash-stamp (brief hash + kit_version, no timestamp),
  generated/human section split, token names not hand-copied values,
  pointers from generated `AGENTS.md`/`CLAUDE.md`, regenerate-diff
  drift gate. Digest only — MCP bridge deferred as a separate
  product decision (hosting/auth/zero-spend), not a blueprint.
- **37:** distilled poster-first 3D hero is the default (≤150 KB gz
  incremental hero JS); Spline only as disclosed user opt-in with
  their own scene (Free watermark, Hobby $12/seat/mo annual
  watermark-free, Pro code download, Enterprise self-hosted ZIP,
  account + Terms §6.2 disclosure, ~285 KB gz runtime floor + scene
  bytes, max 1 embed/page, never hide watermark, sandbox mode,
  exit ramp). Evidence: `docs/SPLINE-STUDY.md`.

## Interfaces later chunks own (not implemented in chunk A)

Chunk A touched only `core/blueprints/`, its mirror
`skills/ui-builder/blueprints/`, `docs/SPLINE-STUDY.md`, and this
file. The following are specified by the blueprints/router but wired
by later chunks; until wired, blueprint Section 8 audits that cite
them must be labelled manual, never claimed as gates that ran:

- Brief-schema fields so `--strict` can gate 33–37 (proposed names in
  the machinery map: `contracts.editor_hygiene`,
  `motion_choreography`, `scene_3d`, `ai_rules`, plus a 37 hero/embed
  declaration), mirrored in the API brief validator; additive only,
  schema version stays `1.0`.
- One Node static checker + fixtures (dynamic class interpolation,
  unreverted GSAP, engine ownership, Canvas-in-scene-file, AI_RULES
  line/hash drift, vendored-runtime scan) instead of grep/PS twins,
  wired into installer copy lists and CI.
- AI_RULES generator script + regenerate-diff gate + AGENTS/CLAUDE
  pointers in generated projects.
- API routing rows for 34/35/37 keywords, cap restructure (≤3
  component slots; contracts 33/36 returned beside the cap, never
  consuming slots or silently dropped), API docs/tests/version.
- Restatement sweep: installer blueprint count 34 → 39 (sh + ps1),
  README/skills/short-form rules split-range wording, generated
  AGENTS/CLAUDE/GEMINI regenerated from `core/AGENTS.md` (never
  hand-edited), THIRD-PARTY-NOTICES entries for GSAP/three/fiber/
  drei/Theatre/Triplex/Spline-wrapper.
- Frame/scroll perf measurement for 34/35/37 budgets in verify
  (scripted scroll, long tasks, p95 frame) — headless numbers are a
  floor, reported as measured, never as the user's laptop verdict.

## Counts after chunk A

- Blueprint files per directory: **39** (`ROUTER.md` + `00`–`37`),
  byte-identical across `core/blueprints/` and
  `skills/ui-builder/blueprints/` (mirror `diff -r` clean).
- Numbered blueprint ids: **38** (`00`–`37`).
