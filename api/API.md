# harness-api — API reference

Base URL: from a container on the shared `harness-net` Docker network,
`http://harness-api:8791` (service DNS name — this is how LocalCraft reaches
it). From the VM host there is **no published port by default**; host-side
`http://127.0.0.1:8791` only works with the temporary loopback debug mapping
or the systemd path (see RUNBOOK.md). Examples below use the host form for
readability; inside a container substitute `harness-api` for `127.0.0.1`.

- **Auth:** every endpoint except `GET /v1/health` requires an `Authorization: Bearer <key>`
  header. Keys are checked against SHA-256 hashes configured server-side;
  the raw key is never stored by the service.
- **Every response** (success or error) carries `request_id` and
  `kit_version` (the Frontend UI Harness kit version being served).
- **Errors** always have the shape:

  ```json
  { "error": { "code": "unauthorized", "message": "missing or invalid Authorization: Bearer <key>", "request_id": "…uuid…" },
    "request_id": "…uuid…", "kit_version": "18.0.0" }
  ```

- **Limits:** 120 requests/min per key (`RATE_LIMIT_PER_MIN`), 300/min per IP
  for unauthenticated traffic — health + 401s (`PREAUTH_RATE_PER_MIN`), 1 MiB
  max body (`MAX_PAYLOAD_BYTES`), server deadlines 10 s (`REQUEST_TIMEOUT_MS`)
  and 65 s for `/v1/verify` (`VERIFY_TIMEOUT_MS`), bounded verify/child-script
  concurrency + queues, `MAX_CONNECTIONS` (128). Malformed numeric env or key
  config aborts startup (fail-closed). POST bodies must be
  `Content-Type: application/json` (else 415); wrong method on a known path is
  405 with `Allow`; 401 carries `WWW-Authenticate`, 429 carries `Retry-After`.
  All responses carry `X-Content-Type-Options: nosniff` + `Cache-Control: no-store`.

## Shared client contract

Confirmed with the LocalCraft client (Prompt 1). Both sides implement exactly:

| Item | Contract |
|---|---|
| Client env | `HARNESS_API_URL` (Docker: `http://harness-api:8791`), `HARNESS_API_KEY` (raw key, client-side only) |
| Server env | `HARNESS_API_KEY_HASHES` — SHA-256 hashes only, never raw keys |
| Auth | `Authorization: Bearer <key>` on every endpoint except `GET /v1/health` (unauthenticated, private network/loopback only). `X-API-Key` is **not** accepted |
| Client timeouts | blueprint / component / token / roll **5 s**; verify **60 s** (server verify deadline 65 s, so the server never pre-empts the client) |
| Failure | **Any** error (unreachable, timeout, non-2xx, bad JSON) = client embedded fallback; no verdict claimed on verify fallback |
| Every response | `kit_version` + `request_id`, success and error alike |
| Manifest | Client records `api_used` (true/false) + `kit_version` in the generated site's manifest |

Reference client: [`examples/client.mjs`](examples/client.mjs).
- Examples use `$HARNESS_API_KEY` — set it in your shell, never commit it:

  ```bash
  export HARNESS_API_KEY='<your key>'
  ```

## Endpoints

### GET /v1/health — no auth

```bash
curl -s http://127.0.0.1:8791/v1/health
```

Unauthenticated health is minimal (liveness only — no version/tooling):

```json
{ "status": "ok", "request_id": "…uuid…" }
```

With a valid Bearer key it additionally returns `kit_version`, `kit_sha`,
`uptime_s`, `verify_tooling`, `verify_active`.

### GET /v1/version

Service + kit identity. Use `kit_version` (and the kit SHA, when present) to
pin/verify deploys — see RUNBOOK.md "Update the kit".

```bash
curl -s -H "Authorization: Bearer $HARNESS_API_KEY" http://127.0.0.1:8791/v1/version
```

```json
{ "api_version": "0.2.0", "kit_version": "20.8.1", "kit_sha": "…", "catalogue_hash": "…",
  "blueprints": 40, "components": 0, "catalogue_total": 1340, "catalogue_families": 26,
  "business_themes": 12, "font_pairings": 21, "request_id": "…uuid…" }
```

### GET /v1/catalogue

v20 component catalogue summary (`core/components-library/catalogue.json`).
With any of `family` / `source` / `route` filters — or `list=1`, `limit`,
`offset` — the response also carries a paginated component list
(`limit` default 50, capped at 200; `offset` default 0; non-integer or
negative values → `400`). Unknown filter values match nothing (`matched: 0`),
they are not an error. ETag/`If-None-Match` supported.

```bash
curl -s -H "Authorization: Bearer $HARNESS_API_KEY" http://127.0.0.1:8791/v1/catalogue
curl -s -H "Authorization: Bearer $HARNESS_API_KEY" 'http://127.0.0.1:8791/v1/catalogue?family=hero&limit=5&offset=0'
```

```json
{ "total": 1340, "catalogue_kit_version": "20.8.1",
  "families": { "hero": 18, "nav": 26 }, "sources": { "shadcn": 13 },
  "routes": { "adapted": 102, "clean-room": 131 },
  "filters": { "family": "hero", "source": null, "route": null },
  "matched": 18, "pagination": { "limit": 5, "offset": 0, "returned": 5, "has_more": true },
  "components": [ { "id": "…", "family": "hero", "source": "…", "licence": "…",
                    "route": "adapted", "path": "core/components-library/…",
                    "frameworks": { "react": true } } ],
  "request_id": "…uuid…", "kit_version": "20.8.1" }
```

If the mounted kit has no readable catalogue, this (and the by-id route)
return `503 {error:{code:"catalogue_unavailable"}}` — structured
degradation, never a crash; other endpoints keep working.

### GET /v1/catalogue/{id}

Full catalogue metadata entry for one component id (as listed by
`GET /v1/catalogue`). Unknown id → `404 not_found`.

```bash
curl -s -H "Authorization: Bearer $HARNESS_API_KEY" http://127.0.0.1:8791/v1/catalogue/aceternity-animated-modal
```

```json
{ "component": { "id": "aceternity-animated-modal", "version": "1.0.0",
    "family": "animation-transition", "source": "aceternity", "licence": "…",
    "attribution": "…", "route": "remix", "path": "core/components-library/…",
    "frameworks": { "react": true }, "tokens_only": true, "variants": [], "states": ["hover"] },
  "request_id": "…uuid…", "kit_version": "20.8.1" }
```

### GET /v1/themes

Business themes (`core/business-themes.json`) + font pairings
(`core/font-pairings.json`) + palette characters
(`core/palette-characters.json`, 8 classes — summary carries `serious`,
`hue_bands`, `chroma_cap`, `richness_floor`, `accent_area_budget_pct`,
`saturation_character`, `surfaces`, `business_themes`), ids/labels by
default; `?full=1` returns the full registry entries plus the raw
registries under `registries`. If a registry is missing from the mounted
kit, the others still serve with `*_available: false` + `*_error`; all
three missing → `503 themes_unavailable`. Bearer <redacted> required;
every response carries `kit_version`.

```bash
curl -s -H "Authorization: Bearer $HARNESS_API_KEY" http://127.0.0.1:8791/v1/themes
curl -s -H "Authorization: Bearer $HARNESS_API_KEY" 'http://127.0.0.1:8791/v1/themes?full=1'
```

```json
{ "counts": { "business_themes": 12, "font_pairings": 21, "palette_characters": 8 },
  "palette_characters": [ { "id": "calm-professional", "label": "Calm professional",
    "serious": true, "hue_bands": { "preferred": [[35,95],[110,255]], "avoid": [[255,360]] },
    "chroma_cap": { "primary": 0.14, "accent": 0.12 }, "richness_floor": 0.09,
    "accent_area_budget_pct": 4, "saturation_character": "muted",
    "surfaces": ["workspace","dashboard","devtools"], "business_themes": ["devtools-saas","repair-service"] } ],
  "business_themes": [ { "id": "salon", "label": "…", "aliases": ["beauty"] } ],
  "font_pairings": [ { "id": "fraunces-jakarta", "label": "Fraunces / Plus Jakarta Sans",
                       "display": "Fraunces", "body": "Plus Jakarta Sans", "mono": "…", "voices": [] } ],
  "request_id": "…uuid…", "kit_version": "20.8.1" }
```

### POST /v1/brief/validate

Deterministic brief validation. **Canonical validator:
`scripts/enhance-brief.mjs validate <brief.json> [--strict]`** in the kit
(JSON report, exit 1 on fail). This endpoint mirrors its core checks
in-API (it never imports or spawns the script, so it works whether or not
the script is in the mounted kit); if the two disagree, the script wins.

Body: `{ "brief": { … }, "strict": false }`. Required fields (surface,
business identity, facts_ledger, theme/pairing, stack, concept,
art_direction, theme toggle, responsive, triggered plan fields) fail in
**both** modes — an empty brief never passes; `strict: true` additionally
promotes the remaining warnings. Unknown top-level brief fields are
rejected, secret-named fields are denied at any depth (values never
echoed), string `component_plan` entries are catalogue-checked like object
entries, and errors/plan lengths are capped. Checks: schema/enums for
known fields (`surface`, `density`, `mode`, fact `status`,
`fallback_reason` ∈ the canonical CLI enum `none, missing-facts,
missing-catalogue-match, contrast-repair, diversity-repair,
stack-constraint` plus underscore aliases), slop lexicon (incl.
"clean minimal", "sophisticated trustworthy", "elevate experience",
"seamless solutions"), catalogue component ids
(`component_plan[].catalogue_id` / `catalogue_ids` / `component_ids` /
`components` / `sections[].component_id`) exist, `business_theme`/`theme`
and `typography_pairing`/`font_pairing` exist — the canonical
enhance-brief schema (`request`, `facts_ledger {known, inferred,
assumed}`, `archetype_seed`, `palette_family`, `component_plan`) is
accepted as-is and agrees with the CLI validator on pass/reject, invented-number check (claim-like
numbers in copy — ≥10, currency/%/+/×-marked, ratings, or next to a claim
word — must appear in `brief.facts_ledger`), diversity repeat vs
`brief.diversity_baton.previous` (same value on every compared axis:
layout, hue, voice, theme, pairing), and palette: `character`/`palette_character` + rationales are
accepted and echoed in the audit (`selection: "v18-roll"`); since kit
v20.1 character never rejects a brief (palette selection is the v18
roll). `strict: true` promotes warnings (missing
ledger/theme/business identity, unchecked diversity) to errors.
v20.5 additive brief fields mirror the CLI exactly:
`motion_choreography {engine: gsap|motion|gsap+motion|css, ownership,
pin_budget, reduced_motion}` (Blueprint 34), `scene_3d {route:
r3f|spline|distilled|none, fallback, poster, budget_kb}` (35/37) and
`contracts {editor_hygiene: true, ai_rules_digest: <hex>|"pending"}`
(33/36). Missing warns (strict fails) only when the blueprint trigger
is present (declared `active_blueprints`/`blueprint_ids` or intent
keywords in `request.raw`); present-but-invalid always errors
(`motion-choreography-*`, `scene-3d-*`, `contracts-*` codes). The audit
records `motion_choreography`, `scene_3d` and `contracts`.

Responses: `200` pass, `422` validation failed (report body, not the
error shape), `400` malformed body.

```bash
curl -s -X POST http://127.0.0.1:8791/v1/brief/validate \
  -H "Authorization: Bearer $HARNESS_API_KEY" -H 'Content-Type: application/json' \
  -d '{"brief":{"business_type":"salon","theme":"salon","font_pairing":"fraunces-jakarta",
       "headline":"Haircuts in Indiranagar","facts_ledger":[{"fact":"12 years experience","status":"user-provided"}]},
       "strict":true}'
```

```json
{ "verdict": "pass", "strict": true,
  "brief_audit": {
    "facts": { "ledger_entries": 1, "numbers_in_copy": 0, "unledgered_numbers": [] },
    "slop_hits": [],
    "theme": { "id": "salon", "exists": true, "resolved_id": "salon",
               "font_pairing": { "id": "fraunces-jakarta", "exists": true } },
    "diversity": { "previous_present": false, "checked": false, "repeated_axes": [] },
    "catalogue": { "available": true, "checked_ids": [], "missing_ids": [] } },
  "errors": [], "warnings": [], "validator": "api-mirror",
  "canonical_validator": "scripts/enhance-brief.mjs validate <brief.json> [--strict] …",
  "request_id": "…uuid…", "kit_version": "20.8.1" }
```

On failure `errors[]` carries `{code, field, message}` entries
(`invented_number`, `slop_phrase`, `unknown_component`, `unknown_theme`,
`unknown_pairing`, `invalid_enum`, `diversity_repeat`,
…).

### POST /v1/blueprints/route

Route a business/screen to a blueprint. `style_hint` is optional.

```bash
curl -s -X POST http://127.0.0.1:8791/v1/blueprints/route \
  -H "Authorization: Bearer $HARNESS_API_KEY" -H 'Content-Type: application/json' \
  -d '{"business_type":"dental clinic","screen":"landing","style_hint":"calm, trustworthy"}'
```

```json
{ "active_blueprints": [
    { "id": "00", "slug": "00-visual-craft-baseline", "title": "…", "ref": "/v1/blueprints/00", "bytes": 12345 },
    { "id": "03", "slug": "03-saas-landing-hero-bento", "title": "…", "ref": "/v1/blueprints/03", "bytes": 12345 } ],
  "contracts": [
    { "id": "33", "slug": "33-…", "title": "…", "ref": "/v1/blueprints/33", "bytes": 12345 },
    { "id": "36", "slug": "36-…", "title": "…", "ref": "/v1/blueprints/36", "bytes": 12345 } ],
  "routing_reason": "00 baseline always applies; page blueprint 03 matched …; contracts 33, 36 beside the cap …",
  "runner_up_page": null, "request_id": "…uuid…", "kit_version": "20.8.1" }
```

**Routing mapping (summary):** the router maps `business_type` + `screen`
(and the optional `style_hint` as a tie-breaker) onto the kit's blueprint
catalogue (`00`–`37`). Recognised business types route to their dedicated
blueprint; anything unrecognised or ambiguous falls back to blueprint `00`
(the baseline/generic blueprint) rather than guessing. The response always
names the `active_blueprints` (00 baseline + 1 page (01–12) + 1–3
component/opt-in slots — 13–32 plus trigger-gated 34 GSAP/Motion
choreography, 35 R3F 3D, 37 spline/distilled scene; explicit keyword
matches claim cap slots before page-row defaults, plain
animation/motion intent stays Blueprint 27) and a `routing_reason`, so
clients can log why a blueprint was picked. Contracts 33 (editor/agent
hygiene) and 36 (AI_RULES digest) sit beside the cap in the separate
`contracts` field — they never consume a component slot and are not in
`active_blueprints` (fetch their text via `GET /v1/blueprints/{id}`;
`include_texts` covers `active_blueprints` only).

### GET /v1/blueprints/{id}

`id` is a blueprint number (`00`–`37`) or its slug.

```bash
curl -s -H "Authorization: Bearer $HARNESS_API_KEY" http://127.0.0.1:8791/v1/blueprints/07
curl -s -H "Authorization: Bearer $HARNESS_API_KEY" http://127.0.0.1:8791/v1/blueprints/03-saas-landing-hero-bento
```

```json
{ "id": "03", "slug": "03-saas-landing-hero-bento", "title": "…",
  "text": "<full blueprint markdown>",
  "request_id": "…uuid…", "kit_version": "18.0.0" }
```

Unknown id → `404`.

### GET /v1/components

List the component catalogue.

```bash
curl -s -H "Authorization: Bearer $HARNESS_API_KEY" http://127.0.0.1:8791/v1/components
```

```json
{ "components": [ { "id": "shadcn/button-group", "name": "Button Group" } ],
  "count": 1, "request_id": "…uuid…", "kit_version": "18.0.0" }
```

### GET /v1/components/{id}

`id` is namespaced, e.g. `shadcn/button-group` (the slash is part of the id).

```bash
curl -s -H "Authorization: Bearer $HARNESS_API_KEY" http://127.0.0.1:8791/v1/components/shadcn/button-group
```

```json
{ "id": "shadcn/button-group", "name": "Button Group",
  "usage": "Grouped related actions; one primary action per group.",
  "request_id": "…uuid…", "kit_version": "18.0.0" }
```

Unknown id → `404`.

### GET /v1/tokens

Design tokens (semantic colour/spacing/type tokens from the kit).

```bash
curl -s -H "Authorization: Bearer $HARNESS_API_KEY" http://127.0.0.1:8791/v1/tokens
```

```json
{ "tokens": { "color": { "surface": "…", "text": "…", "accent": "…" },
              "space": { "1": "0.25rem", "2": "0.5rem" } },
  "request_id": "…uuid…", "kit_version": "18.0.0" }
```

### POST /v1/brief/roll

Roll a design brief. `seed` makes the roll reproducible; `history` (previous
rolls) is used to avoid repeats.

```bash
curl -s -X POST http://127.0.0.1:8791/v1/brief/roll \
  -H "Authorization: Bearer $HARNESS_API_KEY" -H 'Content-Type: application/json' \
  -d '{"business_type":"dental clinic","seed":42,"history":[]}'
```

```json
{ "tuple": { "layoutArchetype": "L6", "palette": "bespoke-161", "hueFamily": "emerald", "typographyVoice": "Warm Craft Serif" }, "surface": "local-business", "anti_repetition": "excluded last 3 history tuple(s)…",
  "seed": 42, "request_id": "…uuid…", "kit_version": "18.0.0" }
```

### POST /v1/brand/extract

Extract brand colours from a seed colour **or** a logo URL. **SVG logos are
supported; raster logos (PNG/JPG/…) return a plain error** — raster
extraction needs Chromium and is phase 2.

```bash
curl -s -X POST http://127.0.0.1:8791/v1/brand/extract \
  -H "Authorization: Bearer $HARNESS_API_KEY" -H 'Content-Type: application/json' \
  -d '{"seed_colour":"#0BA58F"}'

curl -s -X POST http://127.0.0.1:8791/v1/brand/extract \
  -H "Authorization: Bearer $HARNESS_API_KEY" -H 'Content-Type: application/json' \
  -d '{"logo_url":"https://example.com/logo.svg"}'
```

```json
{ "brand": { "primary": { "hex": "#0f766e", "oklch": "oklch(…)" }, "accent": { "hex": "…" } }, "tokens_css": ":root { … }", "assumed": [],
  "source": "seed_colour", "request_id": "…uuid…", "kit_version": "18.0.0" }
```

Raster logo → `422` with a plain message saying raster logos are unsupported
(needs Chromium, phase 2). Send exactly one of `seed_colour` / `logo_url`.
`logo_url` is SSRF-guarded: https + port 443 only, no URL credentials, host
must resolve entirely to public IPs (private/loopback/link-local/CGNAT and
mapped/NAT64/6to4 wrappers of non-public addresses are rejected), the
connection is pinned to a validated address, redirects are re-validated,
and the body is streamed under a hard 2 MB cap. Fetch errors are generic.

### POST /v1/verify

Run quality checks over supplied markup. `css` and `business_type` optional.
`checks` is a subset of
`["contrast","labels","duplication","orphans","slop","geometry","axe"]`.

```bash
curl -s -X POST http://127.0.0.1:8791/v1/verify \
  -H "Authorization: Bearer $HARNESS_API_KEY" -H 'Content-Type: application/json' \
  -d '{"html":"<main><h1>Hello</h1></main>","checks":["contrast","labels","axe"]}'
```

```json
{ "score": 92, "subscores": { "contrast": 100, "labels": 85, "axe": null }, "verdict": "incomplete",
  "incomplete": ["axe"],
  "findings": [ { "check": "labels", "severity": "info", "message": "…" } ],
  "request_id": "…uuid…", "kit_version": "18.0.0" }
```

**Scoring + incomplete semantics:**

- `score` is 0–100 over the checks that actually ran.
- **`axe` always returns in `incomplete`** — the vendored axe needs a browser
  DOM, which this service does not have. It is reported, never silently
  dropped, and **incomplete never counts as pass**: a result with
  `incomplete:["axe"]` has *not* passed an axe audit, whatever the score.
  Clients must surface incomplete checks, not fold them into "passed".
- Any other check that cannot run on the given input likewise lands in
  `incomplete` rather than `passed`.
- Verify is concurrency-capped (2 at a time, 2 s queue wait); overload
  returns `429` — back off and retry.

### POST /v1/screenshot — phase 2

Not built yet. Always returns:

```bash
curl -s -X POST http://127.0.0.1:8791/v1/screenshot \
  -H "Authorization: Bearer $HARNESS_API_KEY" -H 'Content-Type: application/json' -d '{}'
```

```json
{ "error": { "code": "phase2", "message": "screenshot is not available yet (phase 2)",
             "request_id": "…uuid…" },
  "request_id": "…uuid…", "kit_version": "18.0.0" }
```

with HTTP `501`. Clients should treat `501 phase2` as "feature absent",
not as a transient failure to retry.

## Error codes

| HTTP | `error.code` | Meaning |
|---|---|---|
| 400 | `validation` | Malformed JSON, missing/invalid fields, unknown check name, both/neither of `seed_colour`/`logo_url` |
| 422 | `unsupported` / `fetch_failed` / `kit_script` | Raster logo (needs Chromium, phase 2), logo fetch failed, kit script failed |
| 422 | (report body, `verdict:"fail"`) | `POST /v1/brief/validate` validation failed — see `errors[]` |
| 503 | `catalogue_unavailable` / `themes_unavailable` | Mounted kit lacks a readable catalogue / theme registries; other endpoints unaffected |
| 401 | `unauthorized` | Missing or invalid `Authorization: Bearer <key>` (health is the only unauthenticated endpoint) |
| 404 | `not_found` | Unknown route, blueprint id, or component id |
| 413 | `too_large` | Body over `MAX_PAYLOAD_BYTES` (1 MiB default) |
| 405 | `method_not_allowed` | Wrong method on a known path; see `Allow` header |
| 415 | `unsupported_media_type` | POST body without `Content-Type: application/json` |
| 429 | `rate_limited` / `busy` | Over per-key or pre-auth IP rate, or verify/child queue full — back off per `Retry-After` |
| 501 | `phase2` | Feature not built yet (`/v1/screenshot`) |
| 500 | `internal` | Unexpected server error; quote `request_id` when reporting |
