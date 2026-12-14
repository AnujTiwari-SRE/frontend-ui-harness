# Component library (synced from core, v20)

This folder is a verbatim sync of the React suites in
`core/components-library/` — aceternity (50), bolt (9), magicui (41),
sections (32), skiper (69), twentyfirst (63 incl. index.ts), v0 (8),
vengeance (89), templates (6) — plus a copy of `catalogue.json`
(421 components / 26 families; the canonical index lives in core).
Relative imports (`../../../lib/utils`) resolve to `src/lib/utils`
here, exactly as they resolve to `core/lib/utils` in the kit.

Excluded from this React starter, by design: `vanilla/` (30 HTML/CSS/JS
twins — for the html stack), `adapters/` (Vue/Svelte/etc. framework
adapters), and `shadcn/` gap-fills (this starter already ships the full
primitive set under `src/components/ui/`). Those stay in
`core/components-library/` and are still indexed in `catalogue.json`.

Do not hand-edit synced files here — edit core, re-run
`node scripts/build-catalogue.mjs`, then re-sync. Gates:
`node scripts/build-catalogue.mjs --check`, `node scripts/check-catalogue.mjs`.
