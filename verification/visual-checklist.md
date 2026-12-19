# Visual Checklist — same criteria as verify.mjs, for the human/agent vision pass

Run `node verification/verify.mjs --url <dev-url> --routes /,<touched routes>` first. Then open `.verify-artifacts/` and check each screenshot (desktop 1440x900 + mobile 390x844, light + dark):

- [ ] verify.mjs exited 0: zero console errors, zero pageerrors, zero HTTP >= 400
- [ ] Zero horizontal overflow; no clipped or overlapping text at either width
- [ ] Exactly one h1; every img has alt; every icon-only button has an accessible name
- [ ] All 5 states present per view: default, hover/focus-visible, loading, empty, error
- [ ] Token discipline visible: no off-palette colours, no heavy shadows, no double borders
- [ ] Spacing sits on the 4/8 rhythm; density mode is consistent across the surface
- [ ] Keyboard walk: focus always visible, dialog closes on Escape, focus returns to trigger
- [ ] Dark mode is the token pair, not per-component overrides

## v20.6.1 — theme + responsive + palette (manual fallback)
- [ ] Visible light/dark toggle in header; flips theme, persists on
      reload, keyboard-operable, aria-pressed correct, no flash.
- [ ] Toggle reachable/tappable (≥44px) at 320 and 390.
- [ ] Matrix 320/390/768/1024/1440/2560: zero horizontal overflow,
      mobile nav pattern works, touch targets ≥44px, no hover-only
      content, tables scroll-or-stack, parallax off/reduced on
      small screens + reduced-motion.
- [ ] Brief carries palette_decision (candidates+scores+rationale),
      theme{...} and responsive{...}; validate --strict passes.
