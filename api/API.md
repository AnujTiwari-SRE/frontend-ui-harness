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

- **Limits:** 120 requests/min per key (`RATE_LIMIT_PER_MIN`), 1 MiB max body
  (`MAX_PAYLOAD_BYTES`), server deadlines 10 s (`REQUEST_TIMEOUT_MS`) and
  65 s for `/v1/verify` (`VERIFY_TIMEOUT_MS`).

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

```json
{ "status": "ok", "request_id": "…uuid…", "kit_version": "18.0.0" }
```

### GET /v1/version

Service + kit identity. Use `kit_version` (and the kit SHA, when present) to
pin/verify deploys — see RUNBOOK.md "Update the kit".

```bash
curl -s -H "Authorization: Bearer $HARNESS_API_KEY" http://127.0.0.1:8791/v1/version
```

```json
{ "service": "harness-api", "version": "0.1.0", "kit_version": "18.0.0",
  "request_id": "…uuid…" }
```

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
  "routing_reason": "00 baseline always applies; page blueprint 03 matched …",
  "runner_up_page": null, "request_id": "…uuid…", "kit_version": "18.0.0" }
```

**Routing mapping (summary):** the router maps `business_type` + `screen`
(and the optional `style_hint` as a tie-breaker) onto the kit's blueprint
catalogue (`00`–`32`). Recognised business types route to their dedicated
blueprint; anything unrecognised or ambiguous falls back to blueprint `00`
(the baseline/generic blueprint) rather than guessing. The response always
names the `active_blueprints` (00 baseline + 1 page + component/polish, per
kit ROUTER.md) and a `routing_reason`, so clients
can log why a blueprint was picked. Fetch the full blueprint with
`GET /v1/blueprints/{id}`.

### GET /v1/blueprints/{id}

`id` is a blueprint number (`00`–`32`) or its slug.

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
| 401 | `unauthorized` | Missing or invalid `Authorization: Bearer <key>` (health is the only unauthenticated endpoint) |
| 404 | `not_found` | Unknown route, blueprint id, or component id |
| 413 | `too_large` | Body over `MAX_PAYLOAD_BYTES` (1 MiB default) |
| 429 | `rate_limited` | Over `RATE_LIMIT_PER_MIN` (120/min per key), or verify queue full — back off |
| 501 | `phase2` | Feature not built yet (`/v1/screenshot`) |
| 500 | `internal` | Unexpected server error; quote `request_id` when reporting |
