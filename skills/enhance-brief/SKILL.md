---
name: enhance-brief
description: Turn a raw UI request into a validated, machine-readable design brief (facts ledger, upfront stack pick, concept/motif, business theme, catalogue component plan under the source-mix quota, palette roles, typography pairing, diversity baton) and audit it deterministically before building — invented facts, anti-slop copy, unknown catalogue ids, source-mix shortfalls and same-as-last-build repeats fail closed. Use after Stage 0.5 prompt repair and before ui-architect/ui-builder for any new page or site, in any agent on macOS, Linux or Windows.
---

# Enhance Brief

Stage 0.5 repairs the prompt; this skill commits the repaired intent to a
**brief the machine can check**. You author the brief content — judgement,
composition, copy — and `scripts/enhance-brief.mjs` validates and audits it
deterministically. Neither half works alone: a brief nobody checks drifts
into invented stats and last build's layout; a validator with no authored
brief has nothing to check.

Pattern adapted from Google's enhance-prompt (Apache-2.0; see
`THIRD-PARTY-NOTICES.md`). Standalone by design: **no Stitch MCP, no Google
account, no external service** — the registries in `core/` are the source of
truth. Canonical detail + full schema:
`core/references/enhance-brief-and-brief-audit.md`.

## Workflow

1. **Take the Stage 0.5 record** from ui-hydrate (surface class, content
   pack, facts ledger, assumed list). If it does not exist, run Stage 0.5
   first (`core/references/prompt-repair-and-content-packs.md`). Never
   enhance a raw prompt straight into a brief — the ledger is the input.
2. **Roll, don't reach.** Draw the tuple with
   `node scripts/roll-brief.mjs --surface <class> [--business <theme-id>]`
   and take archetype, palette family and font pairing from the draw.
   Registries **seed** the brief; they do not compose it. Inside the drawn
   fit you compose freely — section order, which catalogue components fill
   each section, imagery, motion, copy voice — subject only to the hard
   gates that always apply (contrast, geometry, responsive, a11y; DESIGN.md
   + ui-verify own those at build time).
3. **Pick the stack upfront, then author `enhance-brief.json`** in the
   schema below. Stack picker, exactly: Not specified (default Express + React + Tailwind + Postgres — backend recorded in brief constraints, harness targets React front end, no backend built), HTML/CSS/JS, React + Tailwind, Next.js, Vue, Astro, Svelte. Commit canonical
   `stack` (`not-specified|html-css-js|react-tailwind|nextjs|vue|astro|svelte|expo`; legacy aliases normalised) + `stack_reason`
   before planning components — routes depend on it. The pick applies
   on regenerate and persists across concept re-rolls; changing it is
   an explicit brief change. For `not-specified`, record the default
   backend in `constraints` (`backend: Express + Postgres — recorded,
   not built`); the harness targets the React front end. Roll the
   concept/motif axis too: `concept{id, metaphor, scene}` from
   `core/concepts.json` seeds or bespoke (seeds are not a ceiling);
   a product-name metaphor is one candidate, never the default
   (name-priming). Plan components by exact `catalogue_id` from
   `core/components-library/catalogue.json` (1,340 components, 26
   families) — pick by looking in `examples/catalogue-gallery/` or
   browse the index, never invent an id — under the source-mix quota
   (below). Palette roles carry **token names only** (`--primary`,
   not a hex).
4. **Validate:**
   `node scripts/enhance-brief.mjs validate enhance-brief.json [--previous <prev-brief.json>]`
   Fix every error in the brief (the agent fixes; the script does not
   rewrite). `--repair` exists for the closed mechanical list only (drop
   unknown ids, correct a family, recompute the audit) and always records
   `fallback_reason` — it never touches facts or copy.
5. **Paste `report.brief_audit`** from the validator output into the brief
   as `brief_audit`, re-run with `--strict`, and hand the brief to
   ui-architect (blueprint) and ui-builder. A brief that has not passed
   `--strict` is not buildable input.
6. **Pass the baton:** after the build, this brief becomes the next build's
   `--previous`. The diversity check compares against it, so keep it with
   the project (next to `design-brief.json`, which it complements — the
   roll record and Stage 0.5 ledger still live there).

## Brief schema (summary — reference is canonical)

```json
{
  "schema_version": "1.0",
  "source": "agent | roll | override | preserve",
  "request": { "raw": "<user prompt verbatim>",
               "surface": "workspace|dashboard|landing|commerce|local-business|portfolio|devtools|editorial" },
  "stack": "not-specified|html-css-js|react-tailwind|nextjs|vue|astro|svelte|expo",
  "stack_reason": "<why this stack; not-specified = none was specified>",
  "concept": { "id": "<concepts.json seed id or bespoke id>",
               "metaphor": "...", "scene": "<concrete rendered scene>" },
  "art_direction": { "rationale": "<subject-specific, >=60 chars>",
                     "anti_default": { "cluster": "cream-serif-terracotta|near-black-acid-accent|broadsheet-hairline|purple-gradient-saas|generic-card-grid|dark-glass-neon|none-justified",
                                       "declaration": "<what replaces the avoided default>" },
                     "orchestrated_moment": { "section": "<a section_order slot>",
                                              "description": "<the one moment>",
                                              "reduced_motion_fallback": "<settled state>" },
                     "type_layout_intent": { "display_role": "...", "layout_rhythm": "..." } },
  "motion_choreography": { "engine": "gsap|motion|gsap+motion|css",
                    "ownership": "<one engine per element/section>",
                    "pin_budget": 1,
                    "reduced_motion": "<settled state, no pin/scrub>" },
  "scene_3d": { "route": "r3f|spline|distilled|none",
                "fallback": "<poster/static rendering, never blank canvas>",
                "poster": "<poster asset>", "budget_kb": 240 },
  "contracts": { "editor_hygiene": true,
                 "ai_rules_digest": "<hex digest>|pending" },
  "parallax_plan": { "asset_route": "zero-spend-svg-canvas|byok-gemini-paid",
                    "cost_ack": { "acknowledged": true, "warning": "<paid, no free tier, billed to own key>" },
                    "readability": { "method": "pixel-contrast" },
                    "scenes": [{ "id": "hero-depth", "section": "hero",
                      "planes": [{ "role": "z-scene|z-mid|z-near", "asset": "layers/…",
                                   "format": "png|webp|svg|canvas", "transparent": true,
                                   "depth_factor": 0.08, "decorative": true }],
                      "text_safe_zones": [{ "id": "headline-zone", "text_role": "headline|body|cta",
                        "rect": { "x": 0.08, "y": 0.1, "w": 0.6, "h": 0.3 },
                        "min_contrast": 4.5, "scrim": "token|none",
                        "text_token": "--foreground", "themes": ["light", "dark"] }],
                      "fallback_poster": "layers/hero-poster.png",
                      "reduced_motion": "<settled state>", "small_screen": "static|reduced-depth|poster" }] },
  "source_mix_exceptions": [{ "rule": "source-mix-quota|shadcn-primitive",
                               "reason": "..." }],
  "facts_ledger": { "known": {}, "inferred": {}, "assumed": [] },
  "business_theme": "<id from core/business-themes.json, or null>",
  "archetype_seed": "L3",
  "palette_family": "rose",
  "palette_roles": { "background": "--background", "surface": "--card",
                     "foreground": "--foreground", "border": "--border",
                     "primary": "--primary", "accent": "--accent" },
  "typography_pairing": "<id from core/font-pairings.json>",
  "component_plan": [{ "catalogue_id": "sections-services-grid",
                       "family": "services", "section": "services" }],
  "section_order": ["hero", "services", "booking", "footer"],
  "sections": [{ "id": "hero", "headline": "...", "copy": "...", "assumed": false }],
  "motion_presets": ["tier-1-reveal"],
  "imagery_direction": "...",
  "copy_voice": { "tone": "...", "examples": ["..."] },
  "constraints": ["backend: Express + Postgres — recorded, not built (not-specified only)"],
  "diversity_baton": {
    "previous": { "archetype": "L1", "palette_family": "azure",
                  "font_pairing": "space-grotesk-inter", "component_ids": [] },
    "difference": { "...": "measured by the validator" }
  },
  "fallback_reason": null,
  "brief_audit": { "...": "filled by the validator, pasted back" }
}
```

`fallback_reason` is `null` when no fallback was taken — that is the only
honest default. Any other value (`missing-facts`,
`missing-catalogue-match`, `contrast-repair`, `diversity-repair`,
`stack-constraint`) asserts a fallback **was** taken and needs a
`fallback_note`. There is no silent fallback anywhere in this pipeline.

## Rules the validator enforces (author to them, don't fight them)

- **Facts are immutable.** Every numeral, price, percent or rating in copy
  (`copy_voice.examples`, `sections[].copy/headline/stats`, component copy)
  must already exist in `facts_ledger` known/inferred — or in `assumed`,
  in which case the copy node carries `"assumed": true` and renders badged
  per the honesty gate. A number with no ledger entry is an invented fact
  and fails. If copy needs a fact you don't have, ledger it as assumed or
  cut the claim; never round an assumed value into a real-looking stat.
- **Anti-slop lexicon.** Banned in brief copy and direction fields,
  case-insensitive: clean minimal, sophisticated trustworthy, elevate
  (experience / your), seamless (solutions), cutting-edge, world-class,
  revolutionary, unlock, supercharge, delve, tapestry, "in today's
  fast-paced", plus the kit's lint list (unleash, empower, streamline,
  next-gen, all-in-one, built for modern teams, lorem ipsum, Doe/Acme…).
  Rewrite with a concrete mechanism, domain noun or real constraint.
  (`constraints` may name the bans; `request.raw` is the user's words and
  is exempt.)
- **Registry truth.** Component ids and families must match
  `catalogue.json`; `typography_pairing` must exist in
  `core/font-pairings.json`; `business_theme` in `core/business-themes.json`
  (aliases resolve). A component with no route for the brief's stack warns —
  port it clean-room or record `stack-constraint`, don't silently swap it.
- **Source-mix quota (v20.2).** >=40% of planned ids from
  vengeance/skiper/twentyfirst/watermelon/motion/scrolltide/threeui/smoothui (or vanilla lineage thereof) and >=1
  shadcn primitive when interactive families are planned. Shortfall
  fails unless declared in `source_mix_exceptions[{rule, reason}]`,
  which lands in `brief_audit` — audited, never silent.
- **Concept anti-repeat (v20.2).** Same concept (id or metaphor) for
  the same project inside the recent-build window fails; against
  recent other projects it warns. "Make again" = fresh concept roll
  on the same stack — the previous motif is never inherited.
- **Diversity baton.** Against the previous build:
  (archetype **or** palette family differs) **and** font pairing differs
  **and** component overlap ≤ 50% of the current plan. Measured values land
  in `brief_audit.diversity`; a repeat fails. First build: `previous: null`
  is legitimate and recorded as unmeasured (a warning, so `--strict` needs
  either a previous brief or a deliberate decision to accept the warning
  outside strict mode).
- **Choreography / scene / contracts (v20.5, trigger-gated).**
  `motion_choreography` is required when Blueprint 34 is triggered
  (declared in `active_blueprints`/`blueprint_ids` or GSAP/ScrollTrigger/
  pin/scrub/kinetic intent in `request.raw`); `scene_3d` when 35/37 is
  triggered (R3F/WebGL/3D or Spline/distilled intent); `contracts` when
  33/36 is triggered. Missing under a trigger warns (strict fails);
  present-but-invalid always errors (engine/route enums, ownership,
  pin_budget 0–5, reduced-motion statement, fallback+poster+budget_kb,
  `editor_hygiene: true`, digest hex or `"pending"`). No trigger + no
  field is silent — old briefs keep validating; schema stays `1.0`.
- **Parallax plan (Blueprint 39, trigger-gated).** `parallax_plan` is
  required when Blueprint 39 is triggered (declared in
  `active_blueprints`/`blueprint_ids` or layered-parallax intent —
  "parallax scene/story/layers/hero", "depth layers", "transparent
  layers", "nano-banana" — in `request.raw`; plain "parallax" is
  27/34, not a trigger). Missing under a trigger warns (strict fails);
  present-but-invalid always errors. Asset route is
  `zero-spend-svg-canvas` by default (token-drawn SVG/canvas planes,
  no key, no spend); `byok-gemini-paid` is opt-in image generation on
  the user's own paid Gemini key (no free tier) and requires
  `cost_ack{acknowledged: true, warning}` naming the paid/no-free-tier
  fact — without it validation fails. The brief records route + ack,
  never a key. Scenes are 1–6, each with the z-scene/z-mid/z-near
  transparent plane stack (depth ordered, caps z-scene ≤0.25 /
  z-near ≤0.7), text-safe zones at WCAG AA contrast floors checked in
  both themes, fallback poster, reduced-motion settled state and
  small-screen behaviour; readability is proven by
  `scripts/check-parallax-layers.mjs` pixel contrast, not eyeballing.
  Plan before assets: no layer is generated against an unvalidated plan.
- **Palette roles are tokens.** Raw hex/rgb/oklch or colour names fail. The
  one exception: a real brand hex that is in the ledger (known/inferred)
  with `"__brand_hex": true` in `palette_roles` — and even then prefer a
  token that resolves to it.

## Stack law (v20.2 — picker, routes, evidence)

Chosen upfront from the picker (Workflow step 3), committed as
`stack` + `stack_reason`, applied on regenerate: concept re-rolls
and "make again" keep the stack; changing it is an explicit brief
change (edit + re-validate + re-route the plan). Per-stack route +
checker evidence (canonical table: reference §8A):

- `not-specified` / `react-tailwind` — stack 02 React starter, real
  catalogue `.tsx` imports; evidence = actual imports +
  `data-component` markers. Not-specified also records Express +
  Postgres in `constraints`; no backend is built.
- `nextjs` — `.tsx` originals imported directly (`"use client"`
  where needed); evidence = actual imports + markers.
- `vue` / `svelte` — framework adapters (proof set) or recorded
  clean-room ports; evidence = actual adapter/port imports + markers.
- `astro` — adapters for static sections, React islands
  (`client:*`) for interactive components; evidence = actual
  adapter/island imports + markers.
- `html-css-js` — vanilla twins included in the page (genuine
  ports, behaviour included); evidence = twin inclusion + marker +
  behaviour wired. Web-component wrappers: optional future route.

Marker-only fails import verification on every stack. Palette
roles, typography pairing, section order and copy voice transfer
across stacks unchanged; a component with no route for the stack
is a porting task recorded in the brief, not a reason to re-plan
the page around whatever happens to exist.

## Consumption

- **ui-hydrate** runs Stage 0.5, then points here: the Context Packet names
  the brief file and its audit verdict instead of re-deriving intent.
- **ui-architect** takes the validated brief as the blueprint's input —
  archetype, palette roles, pairing, component plan and section order are
  already committed; the architect plans deltas and states, it does not
  re-roll or re-pick.
- **ui-builder** builds the plan as written on the brief's stack —
  real imports or included twins, concept scene rendered, markers
  on every planned component; a component it cannot use goes back
  through the brief (edit + re-validate), never a silent swap.

## v20.6 design+colour fix
Brief commits `character`, resolved palette, `colour_choice` (roll-3-options when colour is a real unspecified choice) and `composition{mode,product_object,section_map}`. Marketing ≥50% frameless/hairline, boxed ≤1/3, card-grid+bento ≤1, no consecutive identical rhythm, hero ≥56px@1440, H2 ≥32px ≥2 sizes; workspace exempt. Component-less frameless sections are lawful and must not be re-boxed by the builder; shadcn only for genuinely interactive families. Validator fit is measured; generic/low-entropy/subject-unbound art_direction and identical cross-build art_direction hash fail strict.

## v20.6.1 laws — palette decision, theme button, responsiveness
- **Palette:** never hand-pick. Roll generates 8 scored candidates inside
  the character constraint; brief commits `palette_decision{candidates,
  scores, chosen, runner_ups, rationale}` (subject-bound rationale,
  trade-off vs a runner-up, typography covered). Validator recomputes
  scores; floor 68; generic rationale fails (docs/palette-scoring.md).
- **Theme button DEFAULT:** visible light/dark toggle in shell/header on
  every build, system-first, persisted (`localStorage "theme"`),
  pre-paint script, `.dark`+`data-theme` synced, aria-pressed +
  aria-label naming next state, keyboard-native, AA both themes.
  Brief `theme{mode:"toggle",default_theme:"system",rationale}`; only
  opt-out is `single-explicit` with recorded rationale. Missing/dead
  toggle = bug (check-contracts theme-*, lint, verify probe).
- **Responsiveness DEFAULT:** matrix 320/390/768/1024/1440/2560, zero
  horizontal overflow, fluid clamp type/spacing, mobile nav pattern,
  touch ≥44px, no hover-only content, parallax/pinning reduced-or-off
  on small/touch + reduced-motion, fluid media + aspect-ratio, tables
  scroll-or-stack, toggle reachable at 320/390. Brief
  `responsive{breakpoints_checked,nav_pattern,touch_targets>=44,
  motion_small_screen,data_rule,rationale}` — absent fails --strict.
  Gates: `node scripts/check-responsive.mjs <dir>` (lint delegates) +
  verify `report.responsive` matrix (docs/RESPONSIVE-LAW.md).
