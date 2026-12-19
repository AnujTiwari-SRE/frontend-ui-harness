# Blueprint 26: Dual-Theme OKLCH Calibration & Zero-FOUC Engine

## 1. Scope
- **v20.6 character constraint:** palette character (11 classes incl. luxury/kids-education/finance-trust) filters the v18 roll; uniform inside eligible, loudness diagnostic only, measured validator fit, explicit colour/preservation override recorded. See `core/references/palette-character-and-accent-budget.md`. & Auto-Trigger Conditions
- Triggers on: "theme", "dark mode", "colors", "palette", "branding", "rebrand" — and automatically whenever a new project is scaffolded or a preset is applied.
- Owns the preset system in `core/themes/` and the runtime theme engine (`lib/theme.tsx` in React stacks; the vanilla equivalent in stack 01).
- Pairs with Baseline 00 (always), plus 03 (landing theme choice), 12 (portfolio mode choice), 32 (theme rescue pass).

## 2. Default Theme, Surface Ladder & Color Allocation
- The canonical ladder lives in Baseline 00 Section 2 (dark: 0.125 / 0.155 / 0.185 / 0.225, borders 0.265 / 0.34; light: 0.985 / 0.965 / 1.0 / 0.975, borders 0.90 / 0.82). Every preset re-derives its ladder from these lightness steps — only hue, chroma, and primary change.
- 10 calibrated presets: `precision-slate` (255 cool slate), `editorial-sand` (warm 70), `fintech-emerald` (160), `clinical-teal` (185), `commerce-ink` (250 low-chroma), `studio-violet` (295), `industrial-amber` (75), `obsidian-gold` (85 on near-black), `vercel-mono` (chroma 0, Geist), `linear-indigo` (264 obsidian).
- Undertone matching law: warm primaries pair with warm neutral hues (60–85°); cool primaries pair with cool slate hues (245–260°); monochrome keeps chroma 0 across the ladder. A warm primary on a cool ladder (or vice versa) is a calibration failure.
- Brand swaps go through `scripts/apply-theme.sh` / `.ps1` (primary-only) or full preset files — never hand-edited component colors.

## 3. Typography, Hierarchy & Concentric Geometry
- Each preset may set `--font-sans` / `--font-display` / `--font-mono` (vercel-mono and linear-indigo use Geist; others default to Plus Jakarta Sans display + Inter body + JetBrains Mono data).
- Radius is a preset property: default `--radius: 0.5rem`; vercel-mono/linear-indigo keep 0.5rem; a brand may set 0.375rem (sharper) or 0.625rem (softer) — concentric steps derive from it via the calc chain.
- Type scale is preset-invariant: Baseline 00 Section 3 applies under every theme.

## 4. Exact Layout Architecture & Spatial Rhythm
- Theme state (v20.6.1 binary toggle, system-first): stored explicit choice (`localStorage "theme"` = light|dark) → `prefers-color-scheme` → brief `theme.default_theme` (default `"system"`). The toggle is binary light/dark (no 3-state cycle in the header); `theme{mode:"toggle",default_theme,rationale}` in the brief, `single-explicit`+rationale the only opt-out.
- Zero-FOUC: a blocking inline `<head>` script reads storage/media/default and sets `document.documentElement.dataset.theme` + the `.dark` class BEFORE first paint; the React ThemeProvider hydrates from those values without flipping them.
- CSS structure: `:root` holds light values; `.dark, [data-theme="dark"]` holds the dark block; components consume variables only — no `dark:` variant color classes for surfaces.

## 5. Sub-Component Anatomy (Element-by-Element Spec)
- ThemeToggle (Blueprint 20): icon button cycling light → dark → system with Sun/Moon/Monitor glyphs and an `aria-label` naming the next state.
- Preset file anatomy (`core/themes/<name>.css`): full token file in tokens.css format — ladder, foregrounds, primary + foreground, status tokens (base values; subtle/border pairs derive via color-mix), borders, ring, charts ramp, fonts, radius.
- Chart ramps per preset: 5 steps harmonized to the primary hue family (mono preset = grayscale ramp).
- Status tokens are preset-stable in hue (success ~155, warning ~75–80, destructive ~25–27, info ~240) with lightness decoupled per mode so icons/text clear contrast on both ladders.

## 6. Keyboard, Pointer & Micro-Interaction Contract
- Theme switching is instant (no transition on the root swap — a 150ms crossfade causes muddy intermediate contrast); individual components keep their own micro-transitions.
- The toggle is reachable in the header cluster order (Blueprint 20); keyboard users get the same cycle.
- System mode listens to `matchMedia("(prefers-color-scheme: dark)")` changes live; an explicit user choice overrides system until reset to System.
- Persisted state survives reload with zero flash in both modes — verified, not assumed.

## 7. Complete 5-State Pass & Mobile Ergonomics
- Live: both modes fully designed — dark is never an inverted afterthought; every surface, tint pair, and chart is checked in both.
- Loading: first paint already carries the correct theme (zero-FOUC), so there is no theme-flash loading state.
- Empty/Error: state surfaces (Blueprint 25) use tint pairs that are calibrated per mode; a tint that passes in light must be re-checked in dark.
- Mobile: theme color meta (`theme-color`) follows the active mode's `--background` so mobile browser chrome matches the canvas.
- Contrast matrix (both modes, enforced): `--foreground` on `--background` ≥ 7.0:1; card foreground on `--card` ≥ 4.5:1; `--muted-foreground` on `--card` ≥ 4.5:1; `--primary-foreground` on `--primary` ≥ 4.5:1; `--border` vs `--card` ≥ 1.25:1 (visible hairline, never chalky).

## 8. Explicit Anti-Patterns & Verification Gate
- NEVER `dark:` surface classes scattered in components → ALWAYS variable-driven surfaces.
- NEVER a theme flash on reload → ALWAYS the blocking head script + provider hydration contract.
- NEVER warm primary on cool ladder → ALWAYS the undertone matching law.
- NEVER borders below 1.25:1 against their card → ALWAYS the calibrated border steps.
- NEVER status hues drifting per preset → ALWAYS the stable status hue map.
- Verified by: verify.mjs contrast audit in BOTH themes on every route (it toggles `.dark` + `data-theme`), dark-canvas L ≤ 0.165 gate, theme-persistence check.
- NEVER shipping a preset whose dark border fails the 1.25:1 hairline rule → ALWAYS verify borders against their card in both modes.
- NEVER mode-specific component forks → ALWAYS one component, two variable sets.
- Cross-references: ladder source in Baseline 00, toggle placement in 20, redesign rescue in 32.
- Delivery check: reload the app 5 times in each mode; zero first-paint flashes and the persisted choice must win over the OS setting.
- Delivery check: run the contrast audit in both themes; every matrix row in Section 7 must pass.
- Delivery check: switch the theme and repeat the primary flow; every rule in this blueprint must hold identically in light and dark.
- Delivery check: navigate the entire surface with keyboard only; no action may be mouse-exclusive and no focus may be lost.
- Delivery check: replace the demo data with the longest realistic strings (names, IDs, titles); nothing may overflow or push actions off-screen.
- Delivery check: throttle the network to slow 3G; skeletons must appear within 200ms and resolve without layout shift.

## Palette decision + responsiveness (v20.6.1)
- Palette choice is scored: 8 candidates inside the character
  constraint, deterministic subscores, top wins (2.0 tie-break),
  `palette_decision` recorded with runner-ups + subject-bound
  rationale; validator recomputes (floor 68). See
  docs/palette-scoring.md.
- Both themes must hold at every responsive matrix width
  320/390/768/1024/1440/2560: zero overflow, toggle reachable at
  320/390, touch ≥44px, AA contrast in light AND dark at mobile
  widths too. Brief `responsive{...}`; check-responsive + verify
  report.responsive/report.themeToggle enforce.
