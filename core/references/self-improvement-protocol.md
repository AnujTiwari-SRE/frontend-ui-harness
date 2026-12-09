# Self-Improvement Protocol (v13)

The kit learns from **real user actions only** — explicit feedback,
manual `git diff` edits, rejected vs. accepted outputs, and verifier
failures — through a four-part loop:
**Trigger → Distiller → Enforcer → Pruner**, implemented by
`scripts/learn-from-feedback.mjs` over the files in `memory/`.
The design follows Reflexion (verbal feedback distilled into rules),
procedural-memory practice (small, curated, versioned), and Claude
Code's split between soft memory and hard hooks.

## The memory files

| File | Holds | Cap | Nature |
|---|---|---|---|
| `memory/taste-profile.json` | preferences with confidence 0.0–1.0, evidence counts, provenance | — | soft / advisory |
| `memory/generation-history.json` | last builds' 5-axis signatures | 25 entries | anti-repetition ledger |
| `memory/lessons.md` | distilled operational rules, 5 groups | **50 bullets** | soft / loaded at Stage 0 |

Installers seed `memory/` into a project **only when absent** — learned
state belongs to the user and is never overwritten by an upgrade.

## The loop

1. **Trigger.** Something external happens: the user corrects, approves,
   or rejects output; the user hand-edits generated code; lint/verify
   fails and is fixed. No trigger, no learning.
2. **Distiller.** `learn-from-feedback.mjs` converts the trigger into
   (a) a one-line generalizable lesson, (b) a confidence-weighted taste
   update, or (c) a history entry. Specifics ("this hero") are
   rewritten as rules ("heroes on L4 keep the rail under 340px").
3. **Enforcer.** Soft taste advises the next `DesignBrief`. A failure
   pattern seen **≥ 2 times** in QA reports is flagged for **Hard
   Enforcement Promotion**: it graduates into a deterministic rule in
   `scripts/lint-ui.sh` / `verification/verify.mjs` — proposed as a
   diff for the user, never silently self-installed.
4. **Pruner.** `--prune` merges duplicate lessons, decays rules whose
   confidence < 0.35 and last evidence is > 60 days old, and enforces
   the 50-bullet ceiling (lowest-confidence first). Memory that only
   grows is bloat, not learning.

## Guardrails (hard rules)

- **External-signal-only.** Never mutate `SKILL.md`/`AGENTS.md`,
  `taste-profile.json`, or `lessons.md` from the model's own
  self-assessment. Every entry cites its trigger:
  `user-correction` · `user-approval` · `user-git-diff` ·
  `verifier-failure`. Unverifiable self-praise is not evidence.
- **Soft taste vs. hard invariant split.** Aesthetics (archetypes,
  palettes, motion intensity) live in `taste-profile.json` and only
  *advise*. Accessibility, token integrity, zero overflow, GPU-only
  motion, and the geometric gates live in lint/verify and are never
  negotiable by taste.
- **Provenance & rollback.** Every automated update is a normal file
  edit in a git repo: `git log`/`git diff` shows what was learned,
  when, and from which trigger; `git checkout -- memory/` reverts any
  of it. The script prints a summary of every change it makes.
- **No silent promotion.** A lesson may inform a brief immediately;
  it may become a lint/verify rule only via the promotion flag + a
  human-visible diff.
- **Confidence honesty.** One signal moves confidence by ≤ 0.15;
  `user-correction` outweighs `user-approval` (a fix teaches more
  than a nod); contradictions decay the older entry rather than
  deleting it outright.

## CLI surface

```bash
node scripts/learn-from-feedback.mjs --record-build --project <name> \
  --layout L4 --palette terracotta-linen --hue-family warm \
  --typography "Warm Craft Serif" --motion-tier 1 --asset-mode generated-photo
node scripts/learn-from-feedback.mjs --feedback "rail too wide" \
  --type corrected --category layout
node scripts/learn-from-feedback.mjs --analyze-diff [git-ref]
node scripts/learn-from-feedback.mjs --from-qa <quality-report.json>
node scripts/learn-from-feedback.mjs --prune
# --memory-dir <path> overrides the default ./memory (used by tests)
```
