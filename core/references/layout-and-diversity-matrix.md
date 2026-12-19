# Layout & Diversity Matrix (v13)

The anti-sameness source. Every `DesignBrief` (ui-architect, Stage 1)
carries ONE archetype, ONE palette (or a bespoke seed-hue derivation),
and ONE typographic voice — and must not repeat the `(archetype,
hueFamily, typographyVoice)` tuple from the last `diversityWindow`
entries (default 3) of the **global** generation history
(`~/.ui-harness/memory/generation-history.json`; project `memory/` is
the fallback). Since v16 the tuple is rolled by
`scripts/roll-brief.mjs`, which enforces the exclusion mechanically.
The 7/5 asymmetric hero from
`layout-and-craft-heuristics.md` lives inside L5; it is one option of
eight, never the default twice in a row.

## 1. The 8 structural layout archetypes

### L1 — Editorial Masthead + Full-Width Interactive Stage
Broadsheet masthead (brand left, index nav right, hairline rule), then a
full-width framed stage (the product/demo itself, interactive), then a
two-column body with a sticky rail.
```css
.stage { display:grid; grid-template-columns: minmax(0,1fr); }
.body  { display:grid; grid-template-columns: minmax(0,1fr) 300px; gap:2.5rem; }
```
Cadence: masthead → stage (60–70vh) → proof strip → body + rail → footer.

### L2 — Monumental Centered Display + Counter-Drifting Parallax Planes
Oversized centered display headline; foreground/background visual planes
drift at different `data-parallax` speeds around the anchored text column.
```css
.hero { display:grid; place-items:center; text-align:center; min-height:92vh; }
.hero h1 { font-size:clamp(3rem, 8vw, 7.5rem); line-height:0.98; }
```
Cadence: monument → plane-framed feature chapters → centered CTA stage.

### L3 — Full-Bleed 50/50 Split Hero
Art-directed photography or canvas bleeds to the viewport edge on one
half; a crisp asymmetric editorial stack (eyebrow, h1, lead, CTAs, facts)
on the other. Full height, no page padding on the media side.
```css
.hero { display:grid; grid-template-columns: 1fr 1fr; min-height:100svh; }
@media (max-width:767px){ .hero{ grid-template-columns:1fr; } .hero .media{ min-height:46svh; } }
```
Cadence: split hero → hairline ledger sections → gallery band → CTA.

### L4 — Sticky Left Identity Rail + Scrolling Craftsman Ledger
A pinned 320–360px identity column (brand, status, contact, nav) beside a
scrolling ledger of hairline-separated work rows, galleries, and forms.
The local-business / portfolio workhorse.
```css
.shell { display:grid; grid-template-columns: 340px minmax(0,1fr); }
.rail  { position:sticky; top:0; height:100svh; }
@media (max-width:900px){ .shell{ grid-template-columns:1fr; } .rail{ position:static; height:auto; } }
```
Cadence: rail constant; ledger sections separated by numbered hairlines.

### L5 — Alternating Asymmetric Bento Showcase
Varied rhythm: 7/5 → 5/7 → 4/4/4 bento rows with featured media tiles,
live stat counters, and interactive previews. Never three identical rows.
```css
.row-a { display:grid; grid-template-columns: 7fr 5fr; gap:1rem; }
.row-b { display:grid; grid-template-columns: 5fr 7fr; gap:1rem; }
.row-c { display:grid; grid-template-columns: repeat(3, 1fr); gap:1rem; }
```
Cadence: hero row → counter row → preview row → single wide closer.

### L6 — Swiss Poster & Hairline Index Grid
Visible 1px structural grid rails, oversized clipped watermark indices
(01/02/03), overlapping editorial captions, strict left alignment, no
rounded corners above 2px. Maximum typographic confidence.
```css
.index { display:grid; grid-template-columns: 88px minmax(0,1fr) minmax(0,1fr); border-top:1px solid var(--border); }
.watermark { font-size:clamp(6rem,14vw,12rem); line-height:0.8; color:var(--primary-subtle); }
```
Cadence: poster hero → numbered index rows → colophon footer.

### L7 — Dark-to-Light Narrative Banding
Obsidian/ink hero band transitions into warm-paper feature bands, then a
deep-accent closing stage. Polarity itself is the storytelling device;
each band carries its own token scope (`[data-band="paper"]` overrides).
Cadence: dark hero → paper features → tinted proof band → deep CTA stage.

### L8 — High-Density SaaS Split Workspace
AppShell + sticky PageHeader + `1fr / 360px` inspector rail + Cmd+K
palette. Zero decorative scroll effects; density and keyboard flow win.
This is the ONLY archetype for authenticated workspaces.
```css
.ws { display:grid; grid-template-columns: minmax(0,1fr) 360px; }
```
Cadence: header → toolbar → table/list + inspector → status bar.

## 2. The 26 curated OKLCH palettes

Discipline: 1 primary + 2–3 undertone-matched neutrals + 1–2 accents
(3–5 colours total). **Purple/violet is banned unless the user explicitly
asks for it** — it is the default AI tell. Values are copy-ready; drop the
block into `tokens.css` and keep the kit's semantic names. `--glow` is
`--primary` at low alpha for shadows/spotlights; `--gradient-surface` is
a same-hue lightness ramp, never a rainbow. Every block also carries
`--primary-foreground` (ink on light primaries, white on dark ones) and
`--ring` (the primary, solved darker where it would fall under 3:1 on the
background) — `scripts/check-palettes.mjs` gates all of it (v18).

**v16 — the 26 palettes are named presets, not the ceiling.** The
seed-hue derivation below is a palette *generator*: any hue 0–360 becomes
a complete light + dark system, so the effective design space is
**8 archetypes × unlimited hues × 7 voices**. The presets exist for
speed and for proven pairings; a brief that needs a brand hue outside
them derives it, it does not settle for the nearest preset. Since v16
the tuple is normally **rolled** by `scripts/roll-brief.mjs` (~50%
curated / ~50% bespoke draws), not hand-picked — see
`diversity-enforcement-and-sameness-gate.md`.

### Warm Editorial & Craft

**terracotta-linen** (light)
```css
--background:oklch(0.965 0.012 60); --surface:oklch(0.945 0.014 58); --card:oklch(0.985 0.008 62); --elevated:oklch(1 0 0);
--foreground:oklch(0.24 0.02 45); --muted-foreground:oklch(0.52 0.025 50); --border:oklch(0.824 0.018 58);
--primary:oklch(0.55 0.14 38); --primary-subtle:oklch(0.93 0.035 45); --accent:oklch(0.5 0.08 55);
--primary-foreground:oklch(0.99 0 0); --ring:oklch(0.55 0.14 38);
--glow:oklch(0.55 0.14 38 / 0.28); --gradient-surface:linear-gradient(180deg, var(--card), var(--surface));
```
**saffron-parchment** (light)
```css
--background:oklch(0.96 0.02 85); --surface:oklch(0.94 0.022 82); --card:oklch(0.985 0.012 88); --elevated:oklch(1 0 0);
--foreground:oklch(0.26 0.025 70); --muted-foreground:oklch(0.52 0.03 72); --border:oklch(0.819 0.025 82);
--primary:oklch(0.7 0.15 78); --primary-subtle:oklch(0.93 0.045 80); --accent:oklch(0.48 0.09 45);
--primary-foreground:oklch(0.19 0.03 78); --ring:oklch(0.62 0.14 78);
--glow:oklch(0.7 0.15 78 / 0.3); --gradient-surface:linear-gradient(180deg, var(--card), var(--surface));
```
**espresso-cream** (light)
```css
--background:oklch(0.955 0.014 75); --surface:oklch(0.93 0.016 72); --card:oklch(0.98 0.01 78); --elevated:oklch(1 0 0);
--foreground:oklch(0.22 0.025 55); --muted-foreground:oklch(0.5 0.028 58); --border:oklch(0.815 0.02 72);
--primary:oklch(0.38 0.055 55); --primary-subtle:oklch(0.9 0.03 65); --accent:oklch(0.65 0.11 62);
--primary-foreground:oklch(0.99 0 0); --ring:oklch(0.38 0.055 55);
--glow:oklch(0.38 0.055 55 / 0.25); --gradient-surface:linear-gradient(180deg, var(--card), var(--surface));
```
**olive-travertine** (light)
```css
--background:oklch(0.95 0.01 95); --surface:oklch(0.925 0.012 92); --card:oklch(0.975 0.007 98); --elevated:oklch(1 0 0);
--foreground:oklch(0.25 0.02 100); --muted-foreground:oklch(0.52 0.024 102); --border:oklch(0.81 0.016 92);
--primary:oklch(0.55 0.09 115); --primary-subtle:oklch(0.915 0.032 112); --accent:oklch(0.58 0.1 55);
--primary-foreground:oklch(0.99 0 0); --ring:oklch(0.55 0.09 115);
--glow:oklch(0.55 0.09 115 / 0.28); --gradient-surface:linear-gradient(180deg, var(--card), var(--surface));
```

### Crisp Modern & Swiss

**swiss-vermilion** (light)
```css
--background:oklch(0.975 0.003 250); --surface:oklch(0.955 0.004 250); --card:oklch(1 0 0); --elevated:oklch(1 0 0);
--foreground:oklch(0.18 0.006 250); --muted-foreground:oklch(0.48 0.008 250); --border:oklch(0.832 0.005 250);
--primary:oklch(0.58 0.19 28); --primary-subtle:oklch(0.94 0.03 28); --accent:oklch(0.18 0.006 250);
--primary-foreground:oklch(0.99 0 0); --ring:oklch(0.58 0.19 28);
--glow:oklch(0.58 0.19 28 / 0.25); --gradient-surface:linear-gradient(180deg, var(--card), var(--surface));
```
**cobalt-gallery** (light)
```css
--background:oklch(0.98 0.004 250); --surface:oklch(0.96 0.005 252); --card:oklch(1 0 0); --elevated:oklch(1 0 0);
--foreground:oklch(0.2 0.012 258); --muted-foreground:oklch(0.5 0.014 256); --border:oklch(0.836 0.008 252);
--primary:oklch(0.52 0.16 262); --primary-subtle:oklch(0.93 0.03 262); --accent:oklch(0.62 0.12 200);
--primary-foreground:oklch(0.99 0 0); --ring:oklch(0.52 0.16 262);
--glow:oklch(0.52 0.16 262 / 0.26); --gradient-surface:linear-gradient(180deg, var(--card), var(--surface));
```
**alabaster-river** (light)
```css
--background:oklch(0.97 0.006 90); --surface:oklch(0.95 0.007 88); --card:oklch(0.99 0.004 92); --elevated:oklch(1 0 0);
--foreground:oklch(0.23 0.014 220); --muted-foreground:oklch(0.52 0.016 218); --border:oklch(0.828 0.009 88);
--primary:oklch(0.54 0.1 215); --primary-subtle:oklch(0.925 0.028 215); --accent:oklch(0.55 0.09 160);
--primary-foreground:oklch(0.99 0 0); --ring:oklch(0.54 0.1 215);
--glow:oklch(0.54 0.1 215 / 0.28); --gradient-surface:linear-gradient(180deg, var(--card), var(--surface));
```
**ink-citron** (light)
```css
--background:oklch(0.96 0.008 110); --surface:oklch(0.935 0.01 108); --card:oklch(0.985 0.006 112); --elevated:oklch(1 0 0);
--foreground:oklch(0.19 0.012 110); --muted-foreground:oklch(0.48 0.014 108); --border:oklch(0.819 0.012 108);
--primary:oklch(0.78 0.15 105); --primary-subtle:oklch(0.93 0.04 105); --accent:oklch(0.22 0.012 110);
--primary-foreground:oklch(0.19 0.012 110); --ring:oklch(0.61 0.13 105);
--glow:oklch(0.78 0.15 105 / 0.3); --gradient-surface:linear-gradient(180deg, var(--card), var(--surface));
```
Note: citron primary takes **dark text** — see its `--primary-foreground` line (same rule for every light primary: saffron and all dark-polarity palettes).

### Deep Luxury & Architectural Dark

**obsidian-champagne** (dark)
```css
--background:oklch(0.16 0.01 80); --surface:oklch(0.185 0.011 78); --card:oklch(0.215 0.012 76); --elevated:oklch(0.255 0.013 74);
--foreground:oklch(0.93 0.012 84); --muted-foreground:oklch(0.68 0.014 82); --border:oklch(0.326 0.014 78);
--primary:oklch(0.78 0.09 85); --primary-subtle:oklch(0.27 0.03 82); --accent:oklch(0.62 0.07 60);
--primary-foreground:oklch(0.17 0.02 85); --ring:oklch(0.78 0.09 85);
--glow:oklch(0.78 0.09 85 / 0.3); --gradient-surface:linear-gradient(180deg, var(--elevated), var(--card));
```
**midnight-copper** (dark)
```css
--background:oklch(0.155 0.015 250); --surface:oklch(0.18 0.016 250); --card:oklch(0.21 0.017 250); --elevated:oklch(0.25 0.018 250);
--foreground:oklch(0.93 0.008 250); --muted-foreground:oklch(0.67 0.012 250); --border:oklch(0.323 0.016 250);
--primary:oklch(0.68 0.12 55); --primary-subtle:oklch(0.265 0.04 55); --accent:oklch(0.75 0.08 80);
--primary-foreground:oklch(0.17 0.02 55); --ring:oklch(0.68 0.12 55);
--glow:oklch(0.68 0.12 55 / 0.32); --gradient-surface:linear-gradient(180deg, var(--elevated), var(--card));
```
**deep-forest-jade** (dark)
```css
--background:oklch(0.15 0.02 160); --surface:oklch(0.175 0.021 160); --card:oklch(0.205 0.022 160); --elevated:oklch(0.245 0.023 160);
--foreground:oklch(0.93 0.01 155); --muted-foreground:oklch(0.68 0.016 158); --border:oklch(0.32 0.022 160);
--primary:oklch(0.65 0.11 165); --primary-subtle:oklch(0.25 0.038 163); --accent:oklch(0.78 0.09 85);
--primary-foreground:oklch(0.16 0.02 165); --ring:oklch(0.65 0.11 165);
--glow:oklch(0.65 0.11 165 / 0.3); --gradient-surface:linear-gradient(180deg, var(--elevated), var(--card));
```
**nocturne-amber** (dark)
```css
--background:oklch(0.15 0.012 60); --surface:oklch(0.175 0.013 60); --card:oklch(0.205 0.014 60); --elevated:oklch(0.245 0.015 60);
--foreground:oklch(0.93 0.01 65); --muted-foreground:oklch(0.67 0.014 62); --border:oklch(0.323 0.015 60);
--primary:oklch(0.75 0.13 70); --primary-subtle:oklch(0.27 0.04 68); --accent:oklch(0.6 0.1 35);
--primary-foreground:oklch(0.17 0.02 70); --ring:oklch(0.75 0.13 70);
--glow:oklch(0.75 0.13 70 / 0.32); --gradient-surface:linear-gradient(180deg, var(--elevated), var(--card));
```
**slate-vermilion** (dark)
```css
--background:oklch(0.155 0.012 255); --surface:oklch(0.18 0.013 255); --card:oklch(0.21 0.014 255); --elevated:oklch(0.25 0.015 255);
--foreground:oklch(0.94 0.006 250); --muted-foreground:oklch(0.68 0.012 252); --border:oklch(0.324 0.014 255);
--primary:oklch(0.62 0.17 30); --primary-subtle:oklch(0.255 0.05 30); --accent:oklch(0.78 0.09 85);
--primary-foreground:oklch(0.16 0.02 30); --ring:oklch(0.62 0.17 30);
--glow:oklch(0.62 0.17 30 / 0.3); --gradient-surface:linear-gradient(180deg, var(--elevated), var(--card));
```

### Atmospheric Tech & High-Craft Dark

**carbon-cyan** (dark)
```css
--background:oklch(0.16 0.01 230); --surface:oklch(0.185 0.011 230); --card:oklch(0.215 0.012 230); --elevated:oklch(0.255 0.013 230);
--foreground:oklch(0.93 0.008 225); --muted-foreground:oklch(0.67 0.012 228); --border:oklch(0.325 0.013 230);
--primary:oklch(0.72 0.12 200); --primary-subtle:oklch(0.27 0.04 202); --accent:oklch(0.7 0.13 160);
--primary-foreground:oklch(0.16 0.02 200); --ring:oklch(0.72 0.12 200);
--glow:oklch(0.72 0.12 200 / 0.3); --gradient-surface:linear-gradient(180deg, var(--elevated), var(--card));
```
**abyssal-emerald** (dark)
```css
--background:oklch(0.15 0.018 175); --surface:oklch(0.175 0.019 175); --card:oklch(0.205 0.02 175); --elevated:oklch(0.245 0.021 175);
--foreground:oklch(0.93 0.009 170); --muted-foreground:oklch(0.67 0.014 172); --border:oklch(0.32 0.02 175);
--primary:oklch(0.68 0.13 160); --primary-subtle:oklch(0.26 0.042 162); --accent:oklch(0.74 0.11 195);
--primary-foreground:oklch(0.16 0.02 160); --ring:oklch(0.68 0.13 160);
--glow:oklch(0.68 0.13 160 / 0.3); --gradient-surface:linear-gradient(180deg, var(--elevated), var(--card));
```
**graphite-coral** (dark)
```css
--background:oklch(0.155 0.008 20); --surface:oklch(0.18 0.009 20); --card:oklch(0.21 0.01 20); --elevated:oklch(0.25 0.011 20);
--foreground:oklch(0.93 0.007 30); --muted-foreground:oklch(0.67 0.01 25); --border:oklch(0.325 0.011 20);
--primary:oklch(0.68 0.15 25); --primary-subtle:oklch(0.265 0.045 25); --accent:oklch(0.76 0.1 180);
--primary-foreground:oklch(0.16 0.02 25); --ring:oklch(0.68 0.15 25);
--glow:oklch(0.68 0.15 25 / 0.3); --gradient-surface:linear-gradient(180deg, var(--elevated), var(--card));
```

### Expressive Consumer & Hospitality

**pistachio-espresso** (light)
```css
--background:oklch(0.93 0.03 130); --surface:oklch(0.905 0.032 128); --card:oklch(0.965 0.02 132); --elevated:oklch(0.99 0.01 130);
--foreground:oklch(0.24 0.03 70); --muted-foreground:oklch(0.5 0.03 90); --border:oklch(0.792 0.032 128);
--primary:oklch(0.34 0.045 60); --primary-subtle:oklch(0.87 0.04 125); --accent:oklch(0.6 0.09 135);
--primary-foreground:oklch(0.99 0 0); --ring:oklch(0.34 0.045 60);
--glow:oklch(0.34 0.045 60 / 0.25); --gradient-surface:linear-gradient(180deg, var(--card), var(--surface));
```
**terracotta-cobalt** (light, dual accent)
```css
--background:oklch(0.96 0.012 55); --surface:oklch(0.94 0.013 55); --card:oklch(0.985 0.008 58); --elevated:oklch(1 0 0);
--foreground:oklch(0.23 0.018 50); --muted-foreground:oklch(0.51 0.02 52); --border:oklch(0.819 0.016 55);
--primary:oklch(0.55 0.14 38); --primary-subtle:oklch(0.93 0.035 42); --accent:oklch(0.52 0.15 262);
--primary-foreground:oklch(0.99 0 0); --ring:oklch(0.55 0.14 38);
--glow:oklch(0.55 0.14 38 / 0.28); --gradient-surface:linear-gradient(180deg, var(--card), var(--surface));
```

### Character-pool additions (v20.6 — clinic/luxury/kids/finance pool floor)

**glacier-teal** (light)
```css
--background:oklch(0.97 0.006 200); --surface:oklch(0.95 0.007 198); --card:oklch(0.99 0.004 202); --elevated:oklch(1 0 0);
--foreground:oklch(0.23 0.016 210); --muted-foreground:oklch(0.51 0.018 208); --border:oklch(0.828 0.01 200);
--primary:oklch(0.52 0.1 195); --primary-subtle:oklch(0.925 0.03 195); --accent:oklch(0.55 0.09 160);
--primary-foreground:oklch(0.99 0 0); --ring:oklch(0.52 0.1 195);
--glow:oklch(0.52 0.1 195 / 0.28); --gradient-surface:linear-gradient(180deg, var(--card), var(--surface));
```
**porcelain-sage** (light)
```css
--background:oklch(0.965 0.008 120); --surface:oklch(0.945 0.009 118); --card:oklch(0.985 0.005 122); --elevated:oklch(1 0 0);
--foreground:oklch(0.24 0.018 130); --muted-foreground:oklch(0.51 0.02 128); --border:oklch(0.82 0.012 120);
--primary:oklch(0.54 0.09 155); --primary-subtle:oklch(0.925 0.028 155); --accent:oklch(0.58 0.08 85);
--primary-foreground:oklch(0.99 0 0); --ring:oklch(0.54 0.09 155);
--glow:oklch(0.54 0.09 155 / 0.28); --gradient-surface:linear-gradient(180deg, var(--card), var(--surface));
```
**ivory-brass** (light)
```css
--background:oklch(0.97 0.01 80); --surface:oklch(0.95 0.011 78); --card:oklch(0.99 0.006 82); --elevated:oklch(1 0 0);
--foreground:oklch(0.24 0.018 65); --muted-foreground:oklch(0.51 0.02 68); --border:oklch(0.828 0.014 80);
--primary:oklch(0.52 0.11 72); --primary-subtle:oklch(0.93 0.032 72); --accent:oklch(0.48 0.08 40);
--primary-foreground:oklch(0.99 0 0); --ring:oklch(0.52 0.11 72);
--glow:oklch(0.52 0.11 72 / 0.28); --gradient-surface:linear-gradient(180deg, var(--card), var(--surface));
```
**midnight-teal** (dark)
```css
--background:oklch(0.15 0.012 210); --surface:oklch(0.175 0.013 208); --card:oklch(0.205 0.014 206); --elevated:oklch(0.245 0.015 204);
--foreground:oklch(0.93 0.01 200); --muted-foreground:oklch(0.67 0.014 202); --border:oklch(0.323 0.015 208);
--primary:oklch(0.7 0.11 190); --primary-subtle:oklch(0.26 0.038 190); --accent:oklch(0.76 0.09 155);
--primary-foreground:oklch(0.16 0.02 190); --ring:oklch(0.7 0.11 190);
--glow:oklch(0.7 0.11 190 / 0.3); --gradient-surface:linear-gradient(180deg, var(--elevated), var(--card));
```
**coral-playroom** (dark)
```css
--background:oklch(0.155 0.01 40); --surface:oklch(0.18 0.011 42); --card:oklch(0.21 0.012 44); --elevated:oklch(0.25 0.013 46);
--foreground:oklch(0.94 0.008 50); --muted-foreground:oklch(0.68 0.012 48); --border:oklch(0.324 0.013 42);
--primary:oklch(0.7 0.16 28); --primary-subtle:oklch(0.27 0.045 30); --accent:oklch(0.78 0.13 190);
--primary-foreground:oklch(0.16 0.02 28); --ring:oklch(0.7 0.16 28);
--glow:oklch(0.7 0.16 28 / 0.3); --gradient-surface:linear-gradient(180deg, var(--elevated), var(--card));
```
**cobalt-night** (dark)
```css
--background:oklch(0.15 0.012 255); --surface:oklch(0.175 0.013 253); --card:oklch(0.205 0.014 251); --elevated:oklch(0.245 0.015 249);
--foreground:oklch(0.94 0.008 250); --muted-foreground:oklch(0.68 0.012 252); --border:oklch(0.323 0.015 255);
--primary:oklch(0.68 0.15 262); --primary-subtle:oklch(0.26 0.042 262); --accent:oklch(0.76 0.12 200);
--primary-foreground:oklch(0.16 0.02 262); --ring:oklch(0.68 0.15 262);
--glow:oklch(0.68 0.15 262 / 0.3); --gradient-surface:linear-gradient(180deg, var(--elevated), var(--card));
```

### Geist / Developer Precision (v14, additive)

**geist-void** (dark) — full token file: `core/themes/geist-void.css`
```css
--background:oklch(0.11 0.004 260); --surface:oklch(0.135 0.005 260); --card:oklch(0.155 0.006 260); --elevated:oklch(0.185 0.007 260);
--foreground:oklch(0.96 0.003 260); --muted-foreground:oklch(0.66 0.008 260); --border:oklch(0.311 0.007 260);
--primary:oklch(0.96 0.003 260); --primary-subtle:oklch(0.23 0.008 260); --accent:oklch(0.21 0.007 260);
--primary-foreground:oklch(0.14 0.005 260); --ring:oklch(0.96 0.003 260);
--glow:oklch(0.96 0.003 260 / 0.22); --gradient-surface:linear-gradient(180deg, var(--card), var(--surface));
```
**geist-porcelain** (light) — full token file: `core/themes/geist-porcelain.css` (its dark scope is geist-void; the pair toggles as one system)
```css
--background:oklch(0.985 0.002 250); --surface:oklch(0.965 0.003 250); --card:oklch(1 0 0); --elevated:oklch(0.945 0.004 250);
--foreground:oklch(0.14 0.005 260); --muted-foreground:oklch(0.46 0.008 260); --border:oklch(0.841 0.004 250);
--primary:oklch(0.16 0.006 260); --primary-subtle:oklch(0.94 0.004 250); --accent:oklch(0.95 0.004 250);
--primary-foreground:oklch(0.99 0 0); --ring:oklch(0.16 0.006 260);
--glow:oklch(0.16 0.006 260 / 0.18); --gradient-surface:linear-gradient(180deg, var(--card), var(--surface));
```
Monochrome primaries by design (foreground-inverted); a calibrated
domain accent (emerald `oklch(0.74 0.16 158)` / cyan `oklch(0.76 0.14
205)`) may replace `--primary` when the DesignBrief states it. Pick
the Geist pair for developer tools, AI/infrastructure products, and
technical SaaS — never as a silent default. Craft system:
`v0-vercel-components-and-craft.md`.

### Bespoke seed-hue derivation (any brand hue H)

Deterministic, no guessing:
1. **Neutrals:** hue = H, chroma 0.008–0.014 (never pure gray next to a
   saturated primary — undertone matching is what reads as "designed").
2. **Light ladder:** background L 0.96 · surface −0.02 · card +0.02 ·
   elevated 1.0 · border 0.875 · foreground 0.23 (chroma 0.02) ·
   muted-foreground 0.51.
3. **Dark ladder:** background L 0.16 · surface +0.025 · card +0.055 ·
   elevated +0.095 · border +0.14 · foreground 0.93 · muted 0.67.
4. **Primary (v18, contrast-solved — supersedes the old fixed
   lightness):** `roll-brief.mjs` seeds light at `oklch(0.58 0.15 H)`
   and dark at `oklch(0.70 0.13 H)`, then steps lightness down until
   the white `--primary-foreground` (`oklch(0.99 0 0)`) on `--primary`
   reaches **≥4.55:1** (4.5 law + rounding/gamut margin) in both
   modes. The old fixed dark `oklch(0.7 0.13 H)` measured ~2.4–2.6:1
   against white — a button-contrast failure. Use the roll's emitted
   `primary.light` / `primary.dark` verbatim; never re-derive by hand.
   (Curated palettes with a light primary — citron, saffron, the
   dark-polarity set — still take dark ink text via their own
   `--primary-foreground`; that is a curated-palette property, not
   the bespoke rule. apply-brief solves the same way to ≥4.6:1.)
5. **Accent:** `H + 40` (warm shift) or `H − 30` (cool shift) at the
   primary's lightness, chroma × 0.8. Pick ONE direction per project.
6. **Checks (gated by `scripts/check-palettes.mjs` across hues 0–360):**
   foreground/background ≥ 7:1 (target 12:1); muted-foreground/background
   ≥ 4.5:1; primary-foreground/primary ≥ 4.5:1; `--ring` (primary solved
   against the background) ≥ 3:1; derived `--input` ≥ 3:1; dark
   background L ≤ 0.165 (chalky ceiling); status colours keep the kit's
   subtle-tint pairs.

## 3. The 7 typographic voices

Max 2 families + 1 mono accent. Display tracking −0.02…−0.03em, body
1.55 line-height, per the design-thinking protocol.

| Voice | Display | Body | Mono | Reads as |
|---|---|---|---|---|
| Swiss Precision | Space Grotesk | Inter | JetBrains Mono | engineered, exact |
| Warm Craft Serif | Fraunces (opsz) | Plus Jakarta Sans | IBM Plex Mono | handmade, warm |
| Editorial Magazine | Instrument Serif / Cormorant Garamond | Manrope | JetBrains Mono | print, considered |
| Expressive Modern | Bricolage Grotesque / Syne | DM Sans | Space Mono | loud, cultural |
| Approachable Consumer | Outfit | DM Sans | JetBrains Mono | friendly, clear |
| Industrial Technical | Archivo | IBM Plex Sans | IBM Plex Mono | spec-sheet, dense |
| Geist Precision | Geist Sans | Geist Sans | Geist Mono | v0/Vercel register, telemetry-crisp (v14; spec in `v0-vercel-components-and-craft.md`) |

Pairing rule: a serif display never pairs with a serif body; a grotesque
display pairs with a neutral sans body; the mono is for data, labels,
and indices — never paragraphs.

## 4. Business themes & font pairing registry (catalogue)

The tuple above answers "what does it look like"; the catalogue adds
"what business is it for" as a fit constraint on the roll — never a
fixed design. Industry reasoning: `industry-typography-and-wordmark.md`
(distilled from the ui-ux-pro-max basic skill, MIT; datasets not
vendored — palettes still come from §2's roll, contrast-solved).

### `core/business-themes.json` — 15 business themes

`salon`, `tea-cafe`, `florist`, `repair-service`, `restaurant`,
`clothing-retail`, `clinic`, `gym`, `bakery`, `law-firm`,
`real-estate`, `devtools-saas`. Each theme carries: `surfaces` (v18
surface classes, primary first), `archetypeHints`, `paletteDirection`
(`hueFamilies` + `avoid` in the roll's 12 hue buckets plus `neutral`,
and `lightLean`: light/dark/either), `voiceHints` (subset of the 7
voices), `density`, `componentFamilies` (hero, nav, marquee, stats,
features, bento, services, menu, product, gallery, before-after,
testimonials, logos, pricing, booking, FAQ, CTA, footer, sticky,
announcement, map-hours, team, timeline, comparison, offer,
animation-transition), `imageryDirection`, and `copyRegister`.

### `core/font-pairings.json` — 21 pairings inside the 7 voices

A voice is the register; a pairing is one concrete display/body/mono
draw inside it, so the same voice stops meaning the same fonts every
build. Each pairing: `id`, `display`, `body`, `mono`, `voices`,
`industries` (business theme ids it fits), `register`,
`googleFontsFamilies`, `licence` (OFL-1.1 via Google Fonts for every
registered family — no commercial or Fontshare-only faces), and
`fallbacks` stacks. `voicePairings` maps each of the 7 voices to its
pairing ids (Geist Precision stays devtools-only). The §3 pairing rule
still governs every entry.

### Roll wiring (`scripts/roll-brief.mjs`)

- `--business <id>` (aliases: `tea`, `flower`, `repair`, `clothing`,
  …) narrows the archetype, voice and curated-palette pools and the
  bespoke hue range to the theme's fit, and sets the bespoke dark
  chance from `lightLean` (light ≤ 15% dark, dark ≥ 75% dark). The
  purple ban still wins over a theme. Every narrowing is
  intersection-with-fallback, so an explicit `--surface` that fights
  the theme degrades gracefully instead of deadlocking; explicit
  surface structure wins, the theme still constrains hue + pairing.
- Without `--surface`, the theme's primary surface is inferred and
  recorded (`surfaceInferredFromBusiness: true`) — a salon never rolls
  a workspace tuple.
- The roll emits `businessTheme`, `themeDirection` (density, component
  families, imagery, copy register, palette direction) and
  `fontPairing` (id + families + licence) into the brief.
  `--font-pairing <id>` forces a registered pairing.
- Without `--business`, behaviour is the v18 roll plus a pairing drawn
  from the rolled voice's pool. The pairing draw uses an independent
  seeded substream, so a legacy seed produces the identical
  (archetype, palette, voice) sequence as before the catalogue.
- Anti-repetition: the diversity window now excludes the legacy
  `(archetype, hueFamily, voice)` tuple **and** any recorded
  `(palette, fontPairing)` combo, when an alternative exists in the
  pool. Record builds with `learn-from-feedback.mjs --record-build …
  --business <id> --font-pairing <id>`; history entries without the
  new fields (pre-catalogue) remain valid and simply contribute no
  combo exclusion.

## 5. Palette character tags (v20, historical since v20.1)

> v20.1: palette selection is the v18 roll (curated presets +
> bespoke seed-hue, surface pools, hue resampling inside character bands (no shift),
> anti-repetition). The character tags below are seed guidance
> only — no filter, cap, or gate reads them.


Colour character is classified before the roll
(`core/palette-characters.json`; full detail:
`palette-character-and-accent-budget.md`). The 26 curated palettes above
are seeds/examples in a rich, AI-decided colour space — bespoke seed-hue
generation with a rich combination (ink-brass, deep-green-brass,
ivory-ink-cobalt, charcoal-lime, plum-cream, black-neon-red,
slate-cyan-signal, forest-cream-clay, terracotta-olive,
midnight-champagne) is first-class. Each curated palette carries
computed character tags in the registry (`characterFits`, from primary/
accent chroma caps + richness floor + hue bands; loudness computed, not
guessed). Current tags:

- **calm-professional** (dashboard/ops/devtools; cap 0.14, budget 4%):
  terracotta-linen, espresso-cream, olive-travertine, alabaster-river,
  obsidian-champagne, midnight-copper, deep-forest-jade, nocturne-amber,
  abyssal-emerald, pistachio-espresso, geist-void, geist-porcelain.
  Not swiss-vermilion / slate-vermilion / cobalt-gallery (loud chroma)
  and never magenta/pink bespoke hues.
- **clean-clinical** (clinic; cap 0.13, budget 3%): olive-travertine,
  alabaster-river, deep-forest-jade, carbon-cyan, abyssal-emerald,
  geist-void, geist-porcelain.
- **warm-local** (salon/cafe/bakery/florist/restaurant; cap 0.16,
  budget 8%): the warm earth set — terracotta, saffron, espresso,
  olive, citron, champagne, copper, jade, amber, emerald, coral, geist.
- **expressive-portfolio / bold-game / playful-consumer** (vivid;
  budgets 14/20/12%): only palettes clearing the richness floor tag
  here — a dull palette is not expressive. Bespoke vivid hues are the
  main supply.
- **editorial** (blog/docs/law; cap 0.15, budget 5%) and
  **commerce-trust** (shop/marketplace; cap 0.15, budget 6%): ink-led
  warm/azure sets; magenta/pink avoid bands enforced.

Roll wiring: `--character <id>` explicit, else inferred from
`--business` then `--surface` (game surface → bold-game; blog →
editorial; clinic business → clean-clinical). `--allow-loud` and
`--override` are the recorded escape hatches; an explicit user colour
always wins. Richness floor per character: dull all-grey is a defect,
balanced against loud caps for serious tools.
