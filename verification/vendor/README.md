# Vendored: axe-core

`axe.min.js` is the **unmodified** axe-core browser bundle, vendored so the
v18 hard a11y gate in `verification/verify.mjs` runs with zero npm installs.
Do not edit it — to upgrade, download the new release, replace the file
wholesale, and update the version + hash below.

- **Version:** axe-core 4.10.2 (header in file: `/*! axe v4.10.2 … */`)
- **Source:** https://cdn.jsdelivr.net/npm/axe-core@4.10.2/axe.min.js
  (byte-identical copy also served at
  https://unpkg.com/axe-core@4.10.2/axe.min.js)
- **Size:** 553,290 bytes
- **SHA-256:** `b511cd9dec01c76f4b2ad1723b66b6db37d4c2eb4ed199076e1829d9ee7b75e3`
- **Licence:** Mozilla Public License 2.0 (MPL-2.0), file-level copyleft.
  The licence header inside `axe.min.js` is intact and must stay intact.
  Full text: http://mozilla.org/MPL/2.0/

verify.mjs injects it with `page.addScriptTag({ path })` and runs
`axe.run` with WCAG 2.0/2.1/2.2 A+AA tags plus `best-practice`:
A/AA violations hard-fail, best-practice findings warn, `incomplete`
results are reported as incomplete (never counted as passes).
