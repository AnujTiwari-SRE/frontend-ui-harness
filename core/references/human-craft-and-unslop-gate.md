# Human-Craft & De-Slop Gate — `unslop` + `hallmark` (v15)

Automated gates prove technical compliance; they cannot see taste.
This gate is the **rendered** review that runs at Stage 5, after lint
+ verify pass and before any UI task is declared complete. Inspect
screenshots of the real page — desktop 1440×900 and mobile 375×812,
light and dark — never code alone. Output a ≤20-line forensic
critique (copy / pacing / hierarchy), fix what it finds, re-shoot,
and only then log the build.

## Pass 1 — `unslop` (copy & structural clichés)

**Banned verbal tells** (lint warns on these in source; the gate
judges them in context): unleash, elevate, seamless, next-gen,
next-generation, empower, supercharge, delve, tapestry, testament,
revolutionize, cutting-edge, streamline, "all-in-one platform",
"built for modern teams", lorem ipsum. The rewrite rule: replace
abstract adjectives with **concrete mechanisms, specific user
actions, real constraints, domain nouns** — what updates, how fast,
what decision it informs.

**Cadence:** three cards with the same grammatical shape and ±3-word
descriptions are a template, not writing. Vary sentence length on
purpose — a 6-word statement beside an 18-word explanation.

**CTAs & numbers:** generic labels ("Get Started", "Learn More",
"Submit") become outcome labels ("Run a Local Scan", "Get the
quickstart"). Fabricated vanity stats (10x faster, 99.99% uptime,
500+ happy clients) are deleted, not softened — unless verified
project data backs them. Numbers inside a product-UI preview are
illustration, not claims; numbers in marketing copy are claims.
Empty states, tooltips, and placeholders use the product's real
vocabulary — never John Doe / Acme Corp.

**Structural monotony:** ≥2 consecutive sections built as identical
equal-column card grids (same column count, same icon-box card
shape) — re-architect at least one into an asymmetric split, a
hairline ledger/strip, a featured card + compact rail, or a
typographic list with real preview UI. verify.mjs records a
`slop monotony` warning when ≥3 consecutive sections share a grid
signature.

## Pass 2 — `hallmark` (rendered hierarchy & tactile polish)

1. **One focal anchor per viewport** — a headline + primary CTA, a
   live artifact, or an editorial visual. Badges, glows, and widgets
   never compete four-at-once.
2. **Intentional pacing** — vary section rhythm and width on
   purpose (tight hero → spacious stage → compact hairline strip →
   asymmetric proof). Five identical `py-24` blocks in a row is the
   metronome tell; change at least two intervals.
3. **Restraint** — surface steps of 0.02–0.035 L and 1px hairlines
   carry hierarchy; ambient glows, heavy shadows, and thick borders
   are spent inside the 90/8/2 budget or removed.
4. **Optical type** — `text-wrap: balance` on headlines (no 1-word
   orphans), prose measure 52–64ch, display tracking −0.025em to
   −0.04em, `tabular-nums` on every metric, price, rank, phone
   number, and timestamp.
5. **Tactile hover** — 150–220ms `--ease-expo`, GPU properties only:
   arrow `translateX(3px)`, image `scale(1.03)` inside
   `overflow: hidden`, border-emphasis, restrained pointer sheen.
   Every hover state has a `:focus-visible` twin.
6. **Zero template leftovers** — footer links land where their
   labels promise, no duplicated link groups, no fake live-status
   pills or invented telemetry, no stale product facts (versions,
   pins, dates) in mock UI. If the product moved, the page's sample
   data moves with it.

## Enforcement shape

Lint emits `WARN slop-lexical` lines (advisory — exit code
unchanged); verify.mjs records `slop` warnings (lexical hits in
rendered text, monotony signature runs) without failing the run.
Warnings are **fixed or recorded with a reason**, never silently
waved through — and a warning that recurs across builds is a
promotion candidate for a hard rule, via the self-improvement
protocol (Stage 6, `--from-qa`).

## v20.3 measurable tells (lint, advisory)

Deterministic residue of the default clusters, warned by lint-ui
(opt-out `lint-ui-allow-slop`): `slop-eyebrow-overuse` (>3 all-caps
tracked eyebrows in one file), `slop-gradient-text` (>1 gradient-text
usage — one orchestrated moment, not every heading),
`slop-numbered-marker` (decorative 01/02/03 markers where content is
not a real sequence). Subjective residue stays with this human-craft
checklist; the brief-side gate is `art_direction` (see
enhance-brief-and-brief-audit.md). Distilled own-words from
frontend-design (Apache-2.0) + ai-design-skills (MIT).
