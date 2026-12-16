# Blueprint 36: Generated AI_RULES Digest Contract

> **Contract slot (beside the router cap):** always-on digest for generated projects and multi-turn work. 36 is NOT counted in the 1–3 component blueprints, never displaces a component slot, and its Section 8 is audited like every active blueprint. Plan line: `Active Blueprints: 00 + <page> + <components> · Contracts: 33, 36`.

## 1. Scope & Auto-Trigger Conditions
- Always-on for harness-generated projects: every build that produces a validated brief also produces the digest, so follow-up turns (same agent, another agent, a visual editor session) start from the same decisions instead of re-deriving or drifting.
- The digest is a generated summary, never a second source of truth. It is produced deterministically and locally from the validated brief + `tokens.css` — zero network, zero spend, no model call.
- There is NO MCP tier. No MCP server, bridge, or remote brief service sits in the precedence chain (see Section 4); if one is ever built it is a separate product decision, and facts still enter through the facts ledger, never as an "immutable" remote tier.
- Pairs with Baseline 00 (always) and Contract 33 (hygiene rules the digest points back to).

## 2. Default Theme, Surface Ladder & Color Allocation
- The digest carries palette ROLE names and token names (`--background`, `--surface`, `--card`, `--border`, `--primary`, chart/status/duration tokens), never hand-copied token values. Values live in `tokens.css` only; if values are ever included they are machine-copied by the generator, so a reroll cannot leave stale OKLCH values in the digest.
- Palette selection is v18 behaviour (curated presets + bespoke seed-hue) and untouched: the digest records the chosen preset/seed and roles, it never re-picks.
- Theme default (light/dark) and the `.dark` remap location are recorded; both themes' rules hold identically.

## 3. Typography, Hierarchy & Concentric Geometry
- The digest records the type pairing id, display/body/mono roles, and fluid-token usage in one line each — names and ids, not copied CSS.
- Concept and art direction are carried verbatim in short form: concept id/metaphor/scene, `art_direction` rationale + anti-default, and the one orchestrated moment with its reduced-motion fallback. A follow-up turn must not invent a second moment.
- Geometry/spacing tokens are named, not re-specified; Baseline 00 remains the geometry authority.

## 4. Exact Layout Architecture & Spatial Rhythm
- Precedence (highest first), stated in the digest header: user instruction > project `DESIGN.md`/`tokens.css` > validated brief (art_direction/quota/concept/stack/facts ledger) > active blueprints (01–37 as routed) > Baseline 00. `AI_RULES.md` itself ranks BELOW the brief and `tokens.css`: on any conflict, brief + tokens win and the digest is regenerated.
- File shape: `AI_RULES.md` at project root, **under 120 lines** (the one number; not 150), hash-stamped generated header (source brief hash + kit_version, NO timestamp — timestamps make every regeneration a diff), then generated sections, then a clearly fenced human-notes section the generator never overwrites.
- Pointers, not assumptions: agents do not auto-read `AI_RULES.md`, so generated `AGENTS.md`/`CLAUDE.md` (and equivalents) carry a one-line pointer to it. The digest is progressive disclosure — it points to the full brief, tokens, and blueprints instead of duplicating them.
- Regeneration triggers: brief change, token/reroll change, blueprint selection change, kit upgrade. A regenerate-diff check (where wired) fails on drift; a stale hash means the digest is not trusted until regenerated.

## 5. Sub-Component Anatomy (Element-by-Element Spec)
- Header: generated marker, brief hash, kit_version, precedence line, "do not hand-edit generated sections".
- Stack block: stack id + reason, token file paths for that starter (Contract 33), component-plan/quota summary (source-mix result, shadcn presence), catalogue evidence rule (real imports/twins, never markers).
- Design block: palette preset/seed + roles, type pairing, concept, art direction + orchestrated moment + fallback, motion tier and engine ownership (Blueprint 34 if active), active blueprints + contracts list.
- Facts block: known vs assumed facts with ledger status. Assumed facts stay labelled assumed with their `data-assumed` regions named — the digest never upgrades an assumed fact to real, and no fact is "immutable" against the user's correction.
- Gates block: the exact commands to run before claiming done (lint, component-plan check, verify, checker where wired) — copied from the kit's gate list, not paraphrased.
- Human-notes section: fenced, generator-preserved, for project-specific decisions the brief does not carry.

## 6. Keyboard, Pointer & Micro-Interaction Contract
- The digest records interaction law that follow-up turns most often break: reduced-motion behaviour, focus-visible/`--ring`, tap targets ≥ 40px, no hover-only actions, motion ownership per element class.
- It records, never relaxes: a digest line cannot weaken Baseline 00, the active blueprints, or the facts-ledger/honesty rules. If a line appears to, the higher-precedence source wins and the digest is regenerated.

## 7. Complete 5-State Pass & Mobile Ergonomics
- The digest names the five states (live/loading/empty/error/sparse) as required for every surface, so a follow-up turn adding a widget ships its states without re-reading the full baseline.
- Viewport law recorded: 1440×900 + 390×844 verification, no horizontal overflow, mobile degrade rules for any active opt-in blueprint (34 no-pin <1024px, 35/37 poster defaults).
- Multi-turn proof: a fresh agent given only the repo + digest must reproduce the palette roles, concept, moment, and gates without asking — that is the digest's job; first-load context saving is not claimed.

## 8. Explicit Anti-Patterns & Verification Gate
- NEVER hand-editing generated digest sections → ALWAYS change the brief/tokens and regenerate.
- NEVER a stale or missing hash stamp → ALWAYS brief hash + kit_version in the header, regenerated on any source change.
- NEVER over 120 lines → ALWAYS compress to pointers; detail lives in brief/tokens/blueprints.
- NEVER hand-copied token values → ALWAYS token names (values machine-copied only, if at all).
- NEVER facts without ledger status, and never an MCP/remote precedence tier → ALWAYS known/assumed labels, precedence per Section 4.
- NEVER the digest outranking brief or `tokens.css` → ALWAYS subordinate; conflict means regenerate.
- Verified by: regenerate-diff gate where wired (drift fails), line-count + hash check in the static checker where wired, and Section 8 audit. Where gates are not yet wired in an install, label the audit manual — never claim a gate ran that did not.
- Delivery check: change one token value, regenerate, confirm the digest hash changes and no stale value remains.
- Delivery check: hand-edit a generated line in a scratch copy; the drift check (or manual audit) must catch it.
- Delivery check: start a follow-up turn from the digest alone; palette, concept, moment, and gate commands must match the brief exactly.
