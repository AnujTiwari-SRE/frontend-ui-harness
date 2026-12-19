# Responsiveness default law (v20.6.1, workstream C)

Responsiveness ships by default on every build, same treatment as the theme
button: it is a committed brief axis, a static gate, and a rendered gate —
not a polish step and not opt-in. The only recorded exceptions are the
audited suppression comment (per rule, per file, with a reason) and the
brief values below; there is no silent opt-out.

## The law

1. **Fluid type and spacing.** Display type and section spacing use the
   `clamp()` token scale (`--text-*`, `--space-*` in tokens.css). No fixed
   display size from 320px up; long business names wrap, never clip.
2. **Reflow matrix.** Layout reflows at **320 / 390 / 768 / 1024 / 1440**,
   with a **2560 wide-geometry** check (centred measure, no stranded
   left-hugging shell, no images upscaled past 1.5x natural width).
3. **Zero horizontal overflow** at every matrix width. `100vw`/`w-screen`
   is banned (it includes the scrollbar); full-bleed is `w-full` inside an
   `overflow-x-clip` shell. Masking with `overflow-x:hidden` on html/body
   is a warning, not a fix — fix the overflowing element.
4. **Viewport meta** `width=device-width, initial-scale=1` in every HTML
   entry (declared viewport export on framework stacks). Pinch zoom is
   never disabled (`user-scalable=no` / `maximum-scale < 2` fails).
5. **Mobile nav pattern present.** If desktop nav links hide below md/lg,
   a mobile pattern ships: bottom nav, hamburger + Sheet/Drawer, details
   disclosure, sidebar collapse, or links that stay visible and wrap.
6. **Touch targets >= 44px** at touch widths (height and width). Static
   gate ratchet: <36px fails, 36–43px warns (starter buttons are h-9/h-10
   today, h-11 comfortable exists); the rendered probe measures real rects
   and runs strict-44 on request. Inline prose links are exempt.
7. **No hover-only content.** Every hover disclosure (menu, tooltip, row
   actions, price list) has a focus-within/focus-visible twin and a
   click/tap path (`aria-expanded`). Decorative hover is fine.
8. **Parallax/pinning reduced or off** on small/touch screens and under
   `prefers-reduced-motion` — both guards, via `gsap.matchMedia()` or
   equivalent; the static layout is the fallback, complete without motion.
9. **Fluid media with aspect-ratio.** Images/video/iframes shrink with
   their container (`max-w-full`/`w-full`/`h-auto`) and reserve space
   (`aspect-*` or width+height) so nothing shifts.
10. **Tables/data scroll-or-stack.** Raw tables sit in an `overflow-x-auto`
    wrapper (inner `min-w-*` is then lawful) or stack rows below md;
    secondary columns may hide (`hidden md:table-cell`). The Table/DataTable
    primitives already wrap.
11. **Theme toggle reachable on mobile.** `data-theme-toggle` is visible
    and tappable (>=44px) at 320/390 — never inside the desktop-only nav.
    The only absence allowed is brief theme `single-explicit` with rationale.
12. **No fixed hero geometry.** Heights are `min-h-dvh` /
    `min-h-[min(Npx,100dvh)]` / clamp tokens, never fixed px heroes;
    widths are `w-full` + `max-w-*`, never bare fixed px above 390.

## Enforcement

| Half | Tool | What it proves |
|---|---|---|
| Static | `node scripts/check-responsive.mjs <dir> [--json]` (Windows: `scripts/check-responsive.ps1`, untested mirror) | viewport meta/zoom, fixed widths/heights, 100vw traps, fluid media, table wrappers, hover-only disclosure, determinable touch sizes, mobile-nav presence, toggle hidden-on-mobile markup/CSS, parallax guards, fluid-type presence, brief block validity. Exit 0/1/2. |
| Rendered | `verification/responsive-probes.mjs` — `runResponsiveMatrix({ browser, baseUrl, routes })` from verify.mjs, or standalone `--url` | Per route x 320/390/768/1024/1440/2560 + a 390 reduced-motion pass: `scrollWidth` vs `innerWidth` overflow with widest offenders, touch-target rects, toggle visibility, nav/menu visibility, pinning (`.pin-spacer`) and parallax transform state, wide-geometry measure/stretched media. No Playwright = `skipped_no_playwright`, labelled, never a pass. |

Suppression (audited, never silent), mirroring check-contracts:
`check-responsive-allow: <rule> — <reason>` in a file downgrades that rule
there to a warning naming the reason. `viewport-meta-missing` and
`theme-toggle-hidden-mobile` ignore suppression.

Known static limits (the probe owns these): hidden ancestor containers,
padding-built touch targets with no explicit height, ancestry beyond the
markup window for scroll wrappers, and anything only true after JS runs.

## Brief schema (committed axis)

```json
"responsive": {
  "breakpoints_checked": [320, 390, 768, 1024, 1440, 2560],
  "nav_pattern": "hamburger-sheet",
  "touch_targets": 44,
  "motion_small_screen": "reduced",
  "data_rule": "scroll-or-stack",
  "rationale": "Single-column stack under 768, sheet nav, tables scroll in their wrapper, parallax off on touch."
}
```

Validator rules (enhance-brief `--strict`; the static checker already fails
a present-but-malformed block and warns while the block is absent):

- `breakpoints_checked`: array containing all of 320/390/768/1024/1440/2560
  (numbers; `"390px"` strings normalised). Missing widths are named.
- `nav_pattern`: one of `bottom-nav | hamburger-sheet | hamburger-drawer |
  details-disclosure | wrap-links | sidebar-collapse | none-single-page`.
  `none-single-page` additionally requires a rationale >= 24 chars saying
  why no nav pattern is required.
- `touch_targets`: number >= 44 (the law; committing less fails).
- `motion_small_screen`: one of `off | reduced | static-poster |
  none-no-motion`.
- `data_rule`: one of `scroll | stack | scroll-or-stack |
  hide-secondary-columns | none-no-data`.
- `rationale`: string >= 12 chars naming how this surface reflows; generic
  filler fails the same way generic art_direction does.
- Absent `responsive` block: warn in the checker now, fail under brief
  `--strict` once wired (ratchet so existing briefs stay green until the
  validator lands, then no skipped gates).
