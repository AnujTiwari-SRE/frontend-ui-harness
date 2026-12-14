# Third-party notices

Frontend UI Harness is Apache-2.0 (see `LICENSE`). The following
third-party material was incorporated or adapted in v19 (and earlier
where noted). Everything else in the component library is original
work written for this kit; clean-room suites are noted as such and
contain no third-party code.

## Vengeance UI — MIT

`core/components-library/vengeance/` re-implements the complete
Vengeance UI catalog (Ashutoshx11/VengeanceUI,
https://github.com/Ashutoshx11/VengeanceUI), re-tokenised to this
kit's semantic tokens. Upstream licence: MIT, copyright
"2025-2026 Ashutoshx7". Each file carries a one-line attribution
header. MIT licence text: https://opensource.org/license/mit

## ai-design-skills — MIT

Intake/copy discipline merged into
`core/references/prompt-repair-and-content-packs.md` §7, adapted
from elayadesign/ai-design-skills
(https://github.com/elayadesign/ai-design-skills), MIT. Its
visual-system rules were not adopted (they conflict with this kit's
diversity roll and token system).

## ui-ux-pro-max — MIT (distilled)

Industry/typography reasoning distilled into
`core/references/industry-typography-and-wordmark.md`, adapted from
nextlevelbuilder/ui-ux-pro-max-skill
(https://github.com/nextlevelbuilder/ui-ux-pro-max-skill), MIT
(basic repo only; no Premium material). The upstream palette/style
dataset was deliberately not vendored.

## Google Stitch skills — Apache-2.0 (adapted, standalone)

`scripts/extract-design-md.mjs` and the enhance-prompt merge in
`core/references/prompt-repair-and-content-packs.md` §8 are adapted
from google-labs-code/stitch-skills
(https://github.com/google-labs-code/stitch-skills), Apache-2.0.
Adaptations are standalone: no Stitch MCP server, Google account, or
Stitch service is required or used. Not an officially supported
Google product.

## a11y-debugging — Apache-2.0 (adapted)

`core/references/a11y-remediation-playbook.md` adapts the
a11y-debugging skill from ChromeDevTools/chrome-devtools-mcp
(https://github.com/ChromeDevTools/chrome-devtools-mcp), Apache-2.0,
retargeted to this kit's verify.mjs/axe gate. Chrome DevTools MCP is
optional, never required.

## Motion — MIT (dependency)

Starters depend on the `motion` package (motiondivision/motion),
MIT, via npm; no Motion source is vendored. Motion+ paid material
is not used.

## axe-core — MPL-2.0 (vendored, unmodified)

`verification/vendor/axe.min.js` is axe-core 4.10.2, vendored
unmodified since v18 with its licence header intact (MPL-2.0,
file-level copyleft; the file is not modified).

## Clean-room suites (no third-party code)

- `core/components-library/skiper/` — original implementations of
  generic interaction patterns catalogued from Skiper UI's public
  documentation (names/descriptions only). No Skiper source, text,
  or assets are included; upstream terms do not permit
  redistribution, so none occurs.
- `core/components-library/twentyfirst/` — original implementations
  of canonical pattern types from 21st.dev's public featured
  collections/categories (2026-12-14 snapshot). No 21st.dev or
  per-author code, prompts, text, or assets are included.
- `core/components-library/sections/` and the archetype references —
  original components and own-words pattern distillation inspired by
  public galleries (footer.design, landdding.com, recent.design,
  fontinlogo.com, 60fps.design, motionin.design). No screenshots,
  entry text, recordings, breakdowns, prompts, or specs from those
  sites are included. Animmaster Lib material is not used at all
  (no licence found).
