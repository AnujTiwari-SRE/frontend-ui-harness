# Catalogue + palette-character fixtures (v20 acceptance set, 16)

Sixteen fixture briefs built outside the kit from vague requests,
exercising `roll-brief.mjs` (`--business`, `--character`), the
enhance-brief schema + validator (`--strict`), real catalogue
component ids, and palette character. Each folder holds the authored
`brief.json` (with its pasted `brief_audit`) and the strict validator
report `audit.json` — all 16 pass with 0 errors / 0 warnings. The
rendered sites, screenshots and vendored fonts stay out of the kit;
this folder is the brief/audit evidence only.

## Catalogue set (8)

| Fixture | Business / surface | Archetype | Palette family | Pairing | `--strict` |
|---|---|---|---|---|---|
| salon | salon / local-business | L4 | rose | lora-karla | PASS 0/0 |
| tea | tea-cafe / local-business | L1 | chartreuse | fraunces-dm-sans | PASS 0/0 |
| flower | florist / commerce | L5 | rose | dm-serif-karla | PASS 0/0 |
| repair | repair-service / local-business | L4 | azure | outfit-dm-sans | PASS 0/0 |
| restaurant | restaurant / local-business | L3 | emerald | fraunces-jakarta | PASS 0/0 |
| clothing | clothing-retail / commerce | L1 | amber | instrument-manrope | PASS 0/0 |
| saas | devtools-saas / devtools | L5 | emerald | geist-geist | PASS 0/0 |
| dashboard | devtools-saas / dashboard | L8 | azure | archivo-plex | PASS 0/0 |

Diversity: no two fixtures share a palette or a font pairing;
component-id overlap is at most 29% all-pairs (adjacent in the
diversity-baton ring at most 14%).

## Palette-character set (8)

Character classified before colour rolls; rich combinations inside
character caps; proof manifest (`palette_rationale` +
`typography_rationale`) in every brief.

| Fixture | Character | Combination | Palette family | Pairing | Accent budget | `--strict` |
|---|---|---|---|---|---|---|
| character-dashboard | calm-professional | ink-brass | amber | archivo-inter | 4% | PASS 0/0 |
| character-portfolio | expressive-portfolio | plum-cream | magenta | bricolage-dm-sans | 14% | PASS 0/0 |
| character-ecommerce | commerce-trust | deep-green-brass | emerald | outfit-manrope | 6% | PASS 0/0 |
| character-clinic | clean-clinical | slate-cyan-signal | cyan | source-serif-work-sans | 3% | PASS 0/0 |
| character-game | bold-game | black-neon-red | red | sora-manrope | 20% | PASS 0/0 |
| character-blog | editorial | terracotta-olive | orange | newsreader-inter | 5% | PASS 0/0 |
| character-gym | bold-game | charcoal-lime | chartreuse | jakarta-inter | 20% | PASS 0/0 |
| character-hotel | warm-local | midnight-champagne | amber | playfair-dm-sans | 8% | PASS 0/0 |

Proof points: the dashboard is calm but rich (deep ink + brass,
cobalt counter-accent — the anti-pink proof; the same magenta hue on
a calm-professional brief is rejected by the validator,
`palette-character-fit`); portfolio plum and game neon-red are vivid
by character, not by accident; the clinic fixture carries a long
business name ("Sri Venkateswara Multi-Speciality Dental & Implant
Centre") wrapping cleanly at 390px. Desktop accent area measured
inside budget on all 8 rendered fixtures; mobile first-screen accent
exceeded budget on dashboard/portfolio/game (stacked primary
elements) but stayed under the 2× fail line — the documented
first-screen approximation. Diversity baton ring across the set:
dashboard → portfolio → ecommerce → clinic → game → blog → gym →
hotel, measured `diversity_distance` 0.75–1.0.

## Consolidated matrix (16)

Combined coverage: salon, tea, flower, repair, restaurant, clothing,
saas, dashboard (catalogue set) + character-dashboard,
character-portfolio, character-ecommerce, character-clinic,
character-game, character-blog, character-gym, character-hotel
(character set). No font pairing repeats across the two sets
(catalogue: lora-karla, fraunces-dm-sans, dm-serif-karla,
outfit-dm-sans, fraunces-jakarta, instrument-manrope, geist-geist,
archivo-plex; character: archivo-inter, bricolage-dm-sans,
outfit-manrope, source-serif-work-sans, sora-manrope,
newsreader-inter, jakarta-inter, playfair-dm-sans), and every
fixture is a distinct palette + pairing combination. All invented
business facts sit in `facts_ledger.assumed`, are flagged
`assumed: true`, and rendered with a visible "Sample content" badge
— no ratings, testimonials, logos or stats presented as real.
Imagery in the rendered fixtures was token-colour/gradient panels
(the sets' main visual weakness, disclosed).

Re-validate any brief yourself:

```bash
node scripts/enhance-brief.mjs validate examples/catalogue-fixtures/salon/brief.json --strict
node scripts/enhance-brief.mjs validate examples/catalogue-fixtures/character-dashboard/brief.json --strict
```
