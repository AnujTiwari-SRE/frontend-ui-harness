# Enhance Brief & Brief Audit — the validated brief (v20, stack/source-mix/concept law v20.2)

Stage 0.5 (`prompt-repair-and-content-packs.md`) repairs a bad prompt into
intent plus a facts ledger. This reference defines the next artefact: the
**enhance-brief**, a machine-readable design brief the agent authors and
`scripts/enhance-brief.mjs` validates and audits deterministically before
anyone builds. The skill is `skills/enhance-brief/SKILL.md`; this file is
the canonical schema, check list and repair contract.

The pattern is adapted from Google's enhance-prompt (Apache-2.0, see
`THIRD-PARTY-NOTICES.md`): expand a thin prompt into a structured brief
before generation. It is **not** Stitch-literal — no Stitch MCP server, no
Google account, no external service is required or used. The kit registries
are the ground truth: `core/components-library/catalogue.json` (421
components, 26 families), `core/business-themes.json` (12 themes),
`core/font-pairings.json` (21 pairings), `core/concepts.json`
(concept/motif seeds, §8A), the pick-by-looking gallery in
`examples/catalogue-gallery/`, and the diversity roll in
`scripts/roll-brief.mjs` (`--surface`, `--business`).

Division of labour, non-negotiable: **the agent authors, the script
checks.** The script never invents design, copy or facts; the agent never
self-certifies. Registries seed the brief (theme fit, rolled archetype /
palette family / pairing, catalogue components) and the agent composes
freely inside that fit — section order, component choice per section,
imagery, motion, voice — bounded only by the hard gates (contrast,
geometry, responsive, a11y), which DESIGN.md and ui-verify enforce at
build time. A registry is a constraint set, not a template.

---

## 1. Brief schema (`enhance-brief.json`, schema_version "1.0")

| Field | Type | Rules |
|---|---|---|
| `schema_version` | `"1.0"` | Exact. |
| `source` | string | Provenance: `agent` (default), `roll`, `override`, `preserve`. Copied into the audit. |
| `request.raw` | string | The user prompt, verbatim. Exempt from slop scan; numerals in it count as supplied facts. |
| `request.surface` | enum | `workspace\|dashboard\|landing\|commerce\|local-business\|portfolio\|devtools\|editorial` (Stage 0.5 classes). |
| `request.stack` | enum | Legacy mirror of top-level `stack`; if present it must agree with it. |
| `stack` | enum | `not-specified\|html-css-js\|react-tailwind\|nextjs\|vue\|astro\|svelte` (v20.2 stack picker, §8A). Chosen upfront, persists across regenerate/concept re-rolls. Legacy aliases (`react`, `next`, `html`) are normalised. Drives the catalogue framework-route check (`html-css-js` → catalogue `vanilla`). |
| `stack_reason` | string | Why this stack (picker choice, user instruction, existing codebase, hosting constraint). `not-specified` states that no stack was specified; the default backend is then recorded in `constraints` (§8A). |
| `concept` | object | `{id, metaphor, scene}` — the concept/motif axis (§8A). `id` is a `core/concepts.json` seed id or a bespoke id; `scene` is the concrete rendered scene, not a vibe word. |
| `source_mix_exceptions` | array | `[{rule, reason}]` — declared exceptions to the source-mix quota (§8A). Audited in `brief_audit`, never silent; absent = quota applies in full. |
| `facts_ledger.known` | object | Facts the user/project supplied. Immutable once authored (see §3). |
| `facts_ledger.inferred` | object | One-obvious-reading inferences (audience, primary action). |
| `facts_ledger.assumed` | array | `[{id, field, value, source, category, rendered, replaceWith}]` — same shape as the Stage 0.5 ledger in `design-brief.json`. |
| `business_theme` | string \| null | Id (or registered alias) from `core/business-themes.json`. `null` = industry-unconstrained roll; warns. |
| `archetype_seed` | string | Rolled layout archetype, `L1`–`L8`. Non-L values warn; diversity compares by string. |
| `palette_family` | string | Hue family of the rolled palette (e.g. `rose`, `azure`, `neutral`). Feeds the diversity baton. |
| `palette_roles` | object | Role → **token name** (`--background`, `--card`, `--primary`, `--accent`, …). Required roles: `background`, `surface`, `primary`, `accent`; `foreground`/`border` expected. No raw colour values (§4). |
| `typography_pairing` | string | Id from `core/font-pairings.json` (an `{id}` object is also accepted). |
| `component_plan` | array | `[{catalogue_id, family, section, copy?, assumed?}]`, non-empty. Ids and families must match the catalogue exactly. |
| `section_order` | array | Ordered section names; every entry should have a plan entry and vice versa (mismatch warns). |
| `sections` | array (optional) | `[{id, headline, copy, stats, assumed}]` — the copy-bearing layer the facts check scans. |
| `motion_presets` | array | Named presets/tiers (e.g. `tier-1-reveal`). Empty warns: Tier-0 must be deliberate. |
| `imagery_direction` | string | Art direction in words, or `none — <reason>`. Direction, not copy: slop-scanned, not fact-scanned. |
| `copy_voice` | string \| object | String = example copy. Object = `{tone, examples[], do[], avoid[]}`; only `examples`/`do` are fact-scanned, `avoid` is exempt from both scans. |
| `constraints` | array | Hard constraints in words. Exempt from slop scan (constraints legitimately name bans) and fact scan. |
| `diversity_baton.previous` | object \| null | `{archetype, palette_family, font_pairing, component_ids[]}` of the previous build, or `null` on a first build. |
| `diversity_baton.difference` | object | Measured difference — written by the validator (`--repair`) or pasted from the audit; a stale supplied value warns. |
| `fallback_reason` | null \| enum | See §5. |
| `fallback_note` | string (optional) | Required in spirit whenever a fallback was taken; absence warns. |
| `parallax_plan` | object (Blueprint 39, trigger-gated) | Scene/layer plan for transparent depth-layer parallax: `asset_route` (`zero-spend-svg-canvas` default \| `byok-gemini-paid` with mandatory `cost_ack`), `scenes[1–6]` each with z-scene/z-mid/z-near transparent planes, `text_safe_zones` with contrast floors, fallback poster, reduced-motion + small-screen behaviour, `readability.method: "pixel-contrast"`. See "Parallax plan (Blueprint 39)" below. |
| `brief_audit` | object | Filled by the validator (§6), pasted back by the agent. Absent/incomplete warns; `--strict` fails. |

Unknown extra fields are tolerated (forward compatibility) but string
values in them are still slop-scanned unless they sit under an exempt path
(`request.raw`, `facts_ledger`, `brief_audit`, `diversity_baton.previous`,
`constraints`, id/enum/token fields, `avoid` lists).

## 2. Validator CLI

```
node scripts/enhance-brief.mjs validate <brief.json>
     [--facts <facts.json>] [--previous <prev-brief.json>]
     [--strict] [--repair] [--out <repaired-brief.json>]
node scripts/enhance-brief.mjs audit <brief.json> [same flags]   # alias
```

- Output is always one JSON report on stdout:
  `{command, brief_file, verdict, strict, errors[], warnings[], repairs[],
  brief_audit{...}}`, plus `repaired_brief` under `--repair` without
  `--out`. Errors/warnings are `{code, field, message}`.
- Exit codes: `0` pass, `1` validation fail, `2` usage/IO/parse error.
- `--facts` supplements the ledger: either a ledger
  (`{known, inferred, assumed}`) or a flat object of known facts.
- `--previous` accepts a full previous brief or a bare baton object and
  takes precedence over `diversity_baton.previous`.
- Registry paths resolve relative to the script (kit root), so the
  validator runs from any cwd. `--catalogue`, `--business-themes`,
  `--font-pairings` override them for installed projects. A missing or
  invalid registry **fails closed** (`registry-missing`) — an unverifiable
  brief never passes by omission.
- `--strict`: warnings become failures (verdict `fail`, warnings still
  listed), and a missing/incomplete `brief_audit` fails closed. The
  intended loop is validate → paste audit → validate `--strict` → build.

## 3. Facts check — the ledger is immutable

Copy-bearing fields are scanned for claims: `copy_voice` examples,
`sections[]` headline/copy/stats, top-level `copy`/`stats`/`claims`, and
`component_plan[]` copy/headline/stats. A claim is a numeral, optionally
dressed as currency (`₹499`, `$20`), percent (`20%`), rating (`4.9/5`,
`5 stars`), multiplier (`10x`) or magnitude (`5k`, `2M` — normalised).
Structural enumeration is not a claim (`step 2`, `part 3`, `2 of 5`).

- A claim value present in `known`, `inferred` or `request.raw` passes.
  Matching is by numeric value, so a ledger price of `499` backs `₹499`
  and a ledger discount of `20` backs `20%`.
- A claim value present **only** in `assumed` passes only where the copy
  node is flagged — `"assumed": true`, a non-empty `assumed_ids`, a
  `data_assumed` marker, or a literal `[assumed]` in the string. Flagged
  use is recorded in `brief_audit.facts.assumed_used`, not warned — it is
  the honest path, and `--strict` must stay passable for a correct brief.
  Flagged assumed content renders badged (`data-assumed` + badge, honesty
  gate) and is disclosed in the build report.
  Unflagged, it is an error (`unflagged-assumed-fact`).
- A claim value nowhere in the ledger is an **invented fact** and fails
  (`invented-fact`), listed in `brief_audit.facts.invented`. The fix is
  the agent's: ledger the fact honestly (known/inferred/assumed) or cut
  the claim. The validator never edits copy to make a claim true.
- `--facts` cannot override the brief: a conflicting value for an existing
  known/inferred key is `facts-conflict`. Resolve it in the brief, in the
  open — the ledger is the record, not a cache.

Scope honesty: this check is numeral-shaped. It cannot see an invented
testimonial with no numbers in it; that stays governed by the Stage 0.5
honesty gate (invented proof presented as real is banned) and the Stage 5
human-craft review. What the validator guarantees is that no **number**
reaches the page without a ledger entry behind it.

## 4. Palette roles — token names only

`palette_roles` values must be token names (`--primary` or `primary`).
Raw hex, `rgb()`/`hsl()`/`oklch()` and CSS colour names fail
(`palette-raw-hex` / `palette-raw-colour`) — raw values live in
`tokens.css`, per the kit's first law. One exception: a genuine brand hex
that appears in `facts_ledger.known`/`inferred` **and** is flagged with
`"__brand_hex": true` inside `palette_roles` passes with a warning;
prefer a token that resolves to it. Contrast itself is not judged here —
the palette/contrast gates (`check-palettes.mjs`, verify's contrast
matrix) own that; a contrast-driven change is recorded as
`fallback_reason: "contrast-repair"` with a note.

## 5. fallback_reason — no silent fallback

`null` means **no fallback was taken** and is the only honest default.
`"none"` is accepted as an alias and normalised to `null` in the audit
(`--repair` rewrites it in the brief). Any other value asserts a fallback
**was** taken, from this closed enum:

| Value | Means |
|---|---|
| `missing-facts` | Copy/sections were cut or badged because facts were unavailable. |
| `missing-catalogue-match` | Planned components were dropped/substituted for lack of a catalogue match. |
| `contrast-repair` | Palette roles changed to satisfy contrast gates. |
| `diversity-repair` | Tuple/plan changed to break a diversity repeat. |
| `stack-constraint` | A component was ported or swapped because the stack has no route for it. |

Anything outside the enum fails (`enum`). A taken fallback without a
`fallback_note` or audit entry warns (`fallback-undocumented`). The rule
mirrors the roll's override law: deviation is allowed, silence is not.

## 6. brief_audit — filled by the validator

```json
"brief_audit": {
  "source": "agent",
  "facts": { "known": 5, "inferred": 1, "assumed": 1, "assumed_used": [], "invented": [] },
  "slop_hits": [{ "phrase": "seamless", "field": "copy_voice.examples[0]", "excerpt": "..." }],
  "theme": "salon",
  "typography_pairing": "instrument-manrope",
  "palette_family": "rose",
  "archetype": "L3",
  "diversity": { "measured": true, "previous_source": "diversity_baton.previous",
                 "pass": true, "archetype_differs": true,
                 "palette_family_differs": true, "font_pairing_differs": true,
                 "component_overlap": { "shared": 0, "current": 7, "previous": 2,
                                        "ratio": 0, "jaccard": 0 } },
  "catalogue": { "planned": 7, "valid": 7, "unknown": [], "family_mismatches": [] },
  "stack": { "stack": "not-specified", "stack_reason": "no stack specified" },
  "source_mix": { "planned": 7, "deep_suite": 4, "ratio": 0.57,
                  "shadcn_primitives": 1, "exceptions": [] },
  "concept": { "id": "...", "repeat": "none | warn | fail" },
  "verdict": "pass",
  "fallback_reason": null,
  "repairs": []
}
```

The agent pastes this block into the brief unchanged. A pasted audit whose
verdict disagrees with a fresh run warns (`audit-stale`) — re-paste, don't
hand-edit. Counts are ledger sizes (known/inferred keys, assumed entries);
`invented` lists every rejected claim with its field and reason.

## 7. Anti-slop lexicon

Case-insensitive, word-boundary matched over brief copy and direction
fields (exemptions in §1). The list merges the enhance-brief phrases with
the kit's existing lexical lists (`scripts/lint-ui.sh` slop-lexical +
anti-slop-copy; `human-craft-and-unslop-gate.md` Pass 1) so the brief and
the built page are judged by one vocabulary:

clean minimal · sophisticated trustworthy · elevate experience · elevate
your · elevate · seamless solutions · seamless · cutting-edge ·
world-class · revolutionary · revolutionize · unlock · supercharge ·
delve · tapestry · in today's fast-paced · fast-paced world · unleash ·
empower · streamline · next-gen · next-generation · all-in-one · built
for modern teams · testament · lorem ipsum · john doe · jane doe ·
acme corp · acme inc

Phrase entries tolerate a comma or "and" between adjectives ("clean,
minimal"). A hit is an error, not a warning — at brief stage the rewrite
is free. Replace the abstraction with a concrete mechanism, a domain
noun, a real constraint or a ledgered number.

## 8. Diversity baton — measured difference

Against the previous build (`--previous` file, else
`diversity_baton.previous`), the validator measures four legs and applies
one rule:

> **(archetype differs OR palette family differs) AND font pairing differs
> AND component overlap ≤ 50%** of the current plan
> (`shared ids / current plan ids`; Jaccard is reported alongside).

All measured values land in `brief_audit.diversity` and, under `--repair`,
in `diversity_baton.difference`. A repeat on any leg fails
(`diversity-repeat`) with the measured values in the message — the fix is
a re-roll or a deliberate, recorded `diversity-repair`, never a quieter
threshold. No previous build (first build for the project) is legitimate:
diversity is recorded `measured: false` with a warning, which `--strict`
promotes — so a strict-clean first build states its previous explicitly
or accepts that strict mode is for subsequent builds. This baton
complements, and does not replace, the roll's global-history exclusion
window and verify's sameness gate: the roll avoids repeats at draw time,
the baton proves the authored brief actually differs, verify judges the
rendered result.

## 8A. Stack law, source-mix quota, concept axis (v20.2)

**Stack picker (chosen upfront).** Before the component plan is
authored — the plan's routes depend on it — the stack is picked
from exactly: Not specified (default Express + React + Tailwind + Postgres — backend recorded in brief constraints, harness targets React front end, no backend built), HTML/CSS/JS, React + Tailwind, Next.js, Vue, Astro, Svelte, Expo (React Native). The brief commits top-level `stack` with
canonical values `not-specified|html-css-js|react-tailwind|nextjs|vue|astro|svelte|expo` (legacy aliases `react` → `react-tailwind`,
`next` → `nextjs`, `html` → `html-css-js`, `react-native` → `expo` are normalised; a legacy
`request.stack` must agree after normalisation) plus
`stack_reason`. The choice **applies on regenerate**: it persists
across concept re-rolls and "make again" (fresh concept, same
stack), and changing it is an explicit brief change — edit,
re-validate, re-route the component plan — never a silent switch
mid-regeneration. A planned component with no route for the stack
is a clean-room port recorded in the brief
(`fallback_reason: "stack-constraint"`), never a silent swap.
Web-component wrappers around vanilla twins are an optional
future route.

Per-stack component route + checker evidence (import
verification, Stage 5 — a `data-component` marker with no
import/twin behind it is marker-only and FAILS on every stack;
markers remain required on every planned component's root):

| `stack` | Component route | Checker evidence |
|---|---|---|
| `not-specified` | Stack 02 React starter; catalogue `.tsx` components imported for real. Default backend Express + Postgres is recorded in brief `constraints` (e.g. `backend: Express + Postgres — recorded, not built`); the harness targets the React front end and builds no backend. | Actual catalogue imports in built source + markers. |
| `html-css-js` | Catalogue vanilla twins included in the page — genuine ports (markup/CSS/JS, token-driven, behaviour included), never hand-rolled equivalents. First-class route, not a fallback. | Twin evidence: twin markup/CSS/JS present in the page + marker + behaviour wired (interactive hooks live). |
| `react-tailwind` | Stack 02 React starter; catalogue `.tsx` imports. | Actual imports + markers. |
| `nextjs` | Catalogue `.tsx` originals imported directly; `"use client"` where hooks/state demand it. | Actual imports + markers. |
| `vue` | Framework adapters (`core/components-library/adapters/*.vue`, proof set); no adapter = recorded clean-room port. | Actual adapter/port imports + markers. |
| `astro` | Adapters for static sections; React islands (`client:*`) for interactive catalogue components. | Actual adapter/island imports + markers. |
| `svelte` | Framework adapters (`*.svelte`, proof set); no adapter = recorded clean-room port. | Actual adapter/port imports + markers. |
| `expo` | Stack 09 Expo Router starter. Catalogue is web code (web != native): every planned id is a clean-room native port in `components/native/` with a `// catalogue-id: <id>` header, recorded via `fallback_reason: "stack-constraint"`. Theme toggle native form (`testID="theme-toggle"`, system-first, AsyncStorage-persisted); responsive = device matrix 320/390/768 + `nav_pattern: native-stack|bottom-tabs`. | Native port file + header + real screen import/use + `testID="component:<id>"` marker. Web import or marker-only FAILS. |

**Source-mix quota.** >=40% of planned ids come from
vengeance/skiper/twentyfirst/watermelon/motion/scrolltide/threeui/smoothui, or from vanilla twins whose
catalogue lineage traces to those sources; and >=1 shadcn
primitive is planned whenever interactive families are in the
plan. A shortfall fails validation unless declared in
`source_mix_exceptions: [{rule, reason}]` (`rule`:
`source-mix-quota` | `shadcn-primitive`), in which case the
exception and its reason are recorded in `brief_audit`. Audited,
never silent — the quota exists so plans use the deep suites
instead of defaulting to generic sections.

**Concept/motif axis.** The brief commits
`concept: {id, metaphor, scene}` alongside the rolled tuple.
`core/concepts.json` seeds the pool; seeds are not a ceiling — a
bespoke concept is legitimate with the same shape and a concrete
`scene` (what is actually rendered where, not a mood word).
Anti-repeat: the same concept (id or metaphor) for the same
project inside the recent-build window FAILS; a repeat against
recent other projects WARNs. "Make again" means a fresh concept
roll — the previous build's motif is never inherited by
edit-in-place. **Name-priming warning:** a metaphor suggested by
the product name (CoveStack -> mountains/coves) is one candidate
in the pool, not the default; if it wins, it wins deliberately
against non-name candidates and anti-repeat still applies.

**Pick by looking.** `examples/catalogue-gallery/` renders the
catalogue for visual selection. Browse it, shortlist against the
concept scene, record ids in `component_plan`. The gallery waives
nothing: quota, stack-route and import-verification gates apply
to gallery picks exactly as to index picks, and `catalogue.json`
remains the index of record.

## 9. Repair — the closed list

`--repair` performs exactly these deterministic actions, each listed in
`report.repairs`:

1. Drop `component_plan` entries whose `catalogue_id` does not exist
   (dropped, never substituted with a guess).
2. Correct a wrong `family` from the catalogue entry.
3. Normalise `fallback_reason: "none"` → `null`.
4. Set `fallback_reason: "missing-catalogue-match"` (+ `fallback_note`)
   when components were dropped and no fallback was already recorded. An
   existing different `fallback_reason` is kept and the drop is noted.
5. Recompute `diversity_baton.difference` and fill `brief_audit` in the
   repaired brief (returned as `repaired_brief`, or written with `--out`;
   the input file is never overwritten implicitly).

Repair may **not**: rewrite copy or facts, remove slop, invent or alter
numbers, change archetype/palette/typography/theme/stack/concept,
substitute components, clear a diversity or concept repeat, or
declare a source-mix exception on the agent's behalf. Those remain errors after repair, for the
agent to fix in the open. The verdict and exit code describe the repaired
brief. No silent fallback: if repair changed anything that counts as a
fallback, `fallback_reason` says so.

## 10. Consumption

- **ui-hydrate** (Stage 0.5) produces the ledger and surface class, then
  hands over to enhance-brief; its Context Packet names the brief file and
  audit verdict.
- **ui-architect** consumes the validated brief as blueprint input:
  stack, concept, archetype, palette roles, pairing, component plan
  and section order are committed; the architect plans states,
  deltas and the NOT-this list.
- **ui-builder** builds the plan as written — real imports or
  included twins, concept scene rendered, markers on every planned
  component (import verification, §8A). Any deviation (component
  swap, copy change with new numbers, palette change) goes back through
  the brief: edit, re-validate, record `fallback_reason` if a fallback
  was taken.
- After the build, the brief is kept with the project and becomes the next
  build's `--previous`. It complements `design-brief.json` (roll record +
  Stage 0.5 ledger); where they overlap (ledger, assumed), they must
  agree — the enhance-brief ledger is the copy-facing copy of the same
  record.

Tests: `node --test scripts/enhance-brief.test.mjs` (valid brief,
invented number, unflagged assumed, slop, diversity repeat, invalid
fallback enum, unknown id + raw hex, strict promotion, repair behaviour).

## Art direction (v20.3)

`brief.art_direction{rationale, anti_default{cluster,declaration},
orchestrated_moment{section,description,reduced_motion_fallback},
type_layout_intent{display_role,layout_rhythm}}` is required for
--strict. Validator rules: rationale >=60 chars and free of stock
phrases ("modern and clean", "visually appealing", ...); cluster one
of cream-serif-terracotta | near-black-acid-accent |
broadsheet-hairline | purple-gradient-saas | generic-card-grid |
dark-glass-neon | none-justified, with a declaration of what replaces
it; exactly one orchestrated moment, placed in a section_order slot,
with a reduced-motion fallback; display-role and layout-rhythm intent
stated. Distilled in own words from frontend-design (Apache-2.0,
anthropics/skills) and ai-design-skills (MIT, elayadesign); see
THIRD-PARTY-NOTICES.md. Source-mix quota sources (v20.3):
vengeance/skiper/twentyfirst/watermelon/motion/scrolltide/threeui/
smoothui or vanilla lineage thereof. Canvas UI and Unlumen distilled
patterns never count (licence-restricted).

## Parallax plan (Blueprint 39)

`brief.parallax_plan{asset_route, cost_ack?, scenes[], readability}` is
the scene/layer plan for transparent depth-layer parallax surfaces,
committed before any asset exists. Trigger-gated like
`motion_choreography`/`scene_3d`: declared blueprint `39` or
layered-parallax intent ("parallax scene/story/layers/hero", "layered
parallax", "depth layers", "transparent layers", "nano-banana") warns
when missing (`--strict` fails); present-but-invalid always errors; no
trigger + no field is silent, so old briefs keep validating. Plain
"parallax" alone is not a trigger (Blueprints 27/34).

Validator rules (`scripts/lib/parallax-plan.mjs`, mirrored in
`api/src/brief-validate.mjs`; pixel QA in
`scripts/check-parallax-layers.mjs`, contract in
`docs/PARALLAX-LAYER-PIPELINE.md`):

- `asset_route` is `zero-spend-svg-canvas` (default when absent —
  token-drawn SVG/canvas planes, no key, no spend) or
  `byok-gemini-paid`. The paid route requires
  `cost_ack{acknowledged: true, warning}` naming that Gemini image
  generation is paid with no free tier and billed to the user's own
  key; without it validation fails (`parallax-cost-ack`). The brief
  records the route and ack, never a key.
- `scenes` lists 1–6 scenes (a layered story is 5–6, a hero scene is
  1), each with kebab `id`, `section` in `section_order`, `planes[]`,
  `text_safe_zones[]`, `fallback_poster`, `reduced_motion` (≥15 chars)
  and `small_screen` (`static|reduced-depth|poster`).
- Every scene carries the z-scene + z-mid + z-near plane stack (extra
  planes may repeat a role; a missing role fails
  `parallax-plane-missing`). Planes declare `transparent: true`,
  `format` (`png|webp|svg|canvas`, never jpeg), `depth_factor` 0–1
  increasing toward the viewer (z-scene ≤0.25, z-near ≤0.7), and `alt`
  or `decorative: true`.
- Text-safe zones declare `text_role` (`headline|body|cta`),
  normalised `rect`, `min_contrast` at WCAG AA floors (4.5 body/cta, 3
  headline), `scrim` (`token|none`), `text_token`/`text_color`, and
  `themes: ["light","dark"]` (one theme only under a recorded
  `theme.mode: "single-explicit"`). `readability.method` must be
  `"pixel-contrast"`: the QA checker composites the planes and the
  5th-percentile contrast inside each zone must meet its floor, per
  theme; alpha-bounds prove mid/near planes are real cutouts.

Pattern adapted from google-gemini/demolab nano-banana-parallax
(Apache-2.0); see THIRD-PARTY-NOTICES.md. Audit lands in
`brief_audit.parallax_plan{present, trigger, asset_route, scenes,
planes, pass}`.
