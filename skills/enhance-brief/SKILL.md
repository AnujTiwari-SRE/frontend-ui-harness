---
name: enhance-brief
description: Turn a raw UI request into a validated, machine-readable design brief (facts ledger, business theme, catalogue component plan, palette roles, typography pairing, diversity baton) and audit it deterministically before building — invented facts, anti-slop copy, unknown catalogue ids and same-as-last-build repeats fail closed. Use after Stage 0.5 prompt repair and before ui-architect/ui-builder for any new page or site, in any agent on macOS, Linux or Windows.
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
3. **Author `enhance-brief.json`** in the schema below. Plan components by
   exact `catalogue_id` from `core/components-library/catalogue.json`
   (421 components, 26 families) — browse the catalogue, never invent an
   id. Palette roles carry **token names only** (`--primary`, not a hex).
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
               "surface": "workspace|dashboard|landing|commerce|local-business|portfolio|devtools|editorial",
               "stack": "react|next|vue|svelte|astro|html" },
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
  "constraints": ["..."],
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
- **Diversity baton.** Against the previous build:
  (archetype **or** palette family differs) **and** font pairing differs
  **and** component overlap ≤ 50% of the current plan. Measured values land
  in `brief_audit.diversity`; a repeat fails. First build: `previous: null`
  is legitimate and recorded as unmeasured (a warning, so `--strict` needs
  either a previous brief or a deliberate decision to accept the warning
  outside strict mode).
- **Palette roles are tokens.** Raw hex/rgb/oklch or colour names fail. The
  one exception: a real brand hex that is in the ledger (known/inferred)
  with `"__brand_hex": true` in `palette_roles` — and even then prefer a
  token that resolves to it.

## Stack-agnostic notes

The brief is stack-neutral until `request.stack`: the same brief shape
serves react/next/vue/svelte/astro/html. Stack enters only through the
catalogue `frameworks` route check (`html` maps to the catalogue's
`vanilla` route) and the builder's stack rules. Palette roles, typography
pairing, section order and copy voice transfer unchanged; a component with
no route for the stack is a porting task recorded in the brief, not a
reason to re-plan the page around whatever happens to exist.

## Consumption

- **ui-hydrate** runs Stage 0.5, then points here: the Context Packet names
  the brief file and its audit verdict instead of re-deriving intent.
- **ui-architect** takes the validated brief as the blueprint's input —
  archetype, palette roles, pairing, component plan and section order are
  already committed; the architect plans deltas and states, it does not
  re-roll or re-pick.
- **ui-builder** builds the plan as written; a component it cannot use
  goes back through the brief (edit + re-validate), never a silent swap.
