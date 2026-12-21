# Changelog

All notable changes to harness-api. Format loosely follows
[Keep a Changelog](https://keepachangelog.com/); versions are semver.

## [0.2.2] — kit v20.8.0
- Brief validation mirrors `parallax_plan` (Blueprint 39); catalogue
  reports 1,340 components / kit_version 20.8.0, 40 blueprints.

## [Unreleased] — kit v20.6.0
- Measured palette-character fit (11 classes), composition mirror, family/source caps; banana-ultraviolet probe 422.

## [Unreleased] — kit v20.5.0

### Added

- Blueprint routing: opt-in 34/35/37 intent routes inside the 1–3
  component cap (explicit matches claim slots before page-row
  defaults; plain animation stays Blueprint 27); contracts 33/36
  returned in a separate `contracts` field beside the cap.
  `active_blueprints` is now 00 + 1 page + at most 3 component/opt-in.
- Brief validation mirrors the CLI's v20.5 additive fields
  (`motion_choreography`, `scene_3d`, `contracts`): missing warns
  (strict fails) only under its blueprint trigger, present-but-invalid
  always errors; audit records all three. `kit_version` reports
  20.5.0 via the kit CHANGELOG; blueprints count 38 once 33–37 land.

## [0.2.1] - 2026-12-14

### Changed

- Brief validation palette character gate removed (kit v20.1 palette
  rollback): stated character recorded in `brief_audit.palette_character`
  with `selection: "v18-roll"`, never rejects; rationales optional.
  `kit_version` reports 20.1.0 via catalogue.

## [0.2.0] - 2026-12-14

### Added

- `GET /v1/catalogue` — v20 catalogue summary (total, per-family/source/route
  counts) plus `?family=&source=&route=` filtered, paginated component list
  (`limit` default 50, cap 200; `offset`); `GET /v1/catalogue/{id}` full
  metadata entry, structured `404` for unknown ids.
- `GET /v1/themes` — business themes + font pairings + palette
  characters (8 classes; summary carries serious/hue bands/chroma
  caps/richness floor/accent-area budget; `?full=1` full registries).
  Each registry degrades independently (`*_available`/`*_error`);
  `503 themes_unavailable` only when all three are missing.
- `POST /v1/brief/validate` — deterministic in-API mirror of the canonical
  kit validator `scripts/enhance-brief.mjs validate <brief.json> [--strict]`:
  schema/enums, slop lexicon, catalogue/theme/pairing existence,
  invented-number check vs `facts_ledger`, diversity repeat vs
  `diversity_baton.previous`, `fallback_reason` enum, palette
  character (`character`/`palette_rationale` accepted; serious
  avoid-band/over-cap rejection mirrored, `allow_loud` lifts;
  proof-manifest rationales required under strict). `200` pass /
  `422` fail with `brief_audit` + `errors[]` / `400` malformed.
- `GET /v1/version` now reports `catalogue_total`, `catalogue_families`,
  `catalogue_available`, `business_themes`, `font_pairings`,
  `palette_characters`.
- Missing/malformed catalogue or registries in the mounted kit degrade to
  structured `503` (`catalogue_unavailable` / `themes_unavailable`) instead
  of crashing startup.

## [0.1.1] - 2026-12-13

### Changed (breaking, pre-deploy compliance fix)

- **Auth contract:** `X-API-Key` replaced by exactly
  `Authorization: Bearer <key>` on every endpoint except `GET /v1/health`
  (unauthenticated, private network/loopback only). `X-API-Key` alone now
  returns `401`. Matches the LocalCraft client (Prompt 1) shared contract.
- **Container networking:** compose no longer publishes a host port.
  harness-api joins the shared external Docker network `harness-net` and is
  reached by service DNS (`http://harness-api:8791`) from LocalCraft, which
  joins via `deploy/localcraft-network.override.yml` (ports/volumes/data
  untouched). Container binds `0.0.0.0:8791` inside its netns only.
  Acceptance script `deploy/acceptance-from-container.sh` proves health +
  verify from inside a container (runs on the Oracle VM; Docker required).
- **Timeouts:** per-route server deadlines — 10 s default
  (`REQUEST_TIMEOUT_MS`), 65 s for `/v1/verify` (`VERIFY_TIMEOUT_MS`) so the
  60 s client verify timeout is never pre-empted. Client timeouts: 5 s
  blueprint/component/token/roll, 60 s verify; any error = embedded
  fallback; client records `manifest.api_used` + `kit_version`.
- **Generic fixtures:** verify/routing fixtures renamed to generic
  failing-fixture names; salon + tea-stall route/verify fixtures added.
  Routing/verify stay business-type generic.
- Honest limits unchanged: screenshot `501 phase2`, axe `incomplete`
  (subscore `null`, verdict never pass when requested), raster logo `422`.

## [0.1.0] - 2026-12-13

### Added

- Initial release. Node-stdlib-only HTTP API over the Frontend UI Harness kit;
  zero dependencies, binds `127.0.0.1:8791` by default.
- Endpoints: `GET /v1/health` (no auth), `GET /v1/version`,
  `POST /v1/blueprints/route`, `GET /v1/blueprints/{id}`,
  `GET /v1/components`, `GET /v1/components/{id}`, `GET /v1/tokens`,
  `POST /v1/brief/roll`, `POST /v1/brand/extract`, `POST /v1/verify`,
  `POST /v1/screenshot` (501 `phase2` stub).
- Auth via `X-API-Key` against SHA-256 hashes in `HARNESS_API_KEY_HASHES`
  (`sha256hex:name`, comma-separated); raw keys are never stored.
- Uniform error shape `{error:{code,message,request_id}}`; every response
  carries `request_id` and `kit_version`.
- Guardrails: per-key rate limit (120/min), 1 MiB payload cap, 10 s request
  timeout, verify concurrency cap (2, 2 s queue wait).
- Deploy pack: `Dockerfile` (node:24-alpine, non-root, healthcheck),
  `docker-compose.yml` (loopback port, read-only root fs, 0.5 CPU / 512 MB /
  64 MB tmpfs caps), systemd unit (`deploy/harness-api.service`),
  `.env.example`, `RUNBOOK.md`, `API.md`, `examples/client.mjs`
  (LocalCraft-style embedded fallback).

### Known divergences

- `axe` verify check always returns `incomplete:["axe"]` — the vendored axe
  needs a browser DOM. Incomplete never counts as pass.
- `POST /v1/screenshot` returns `501 {code:"phase2"}` — not built yet.
- `POST /v1/brand/extract` supports SVG logos; raster logos return a plain
  error (needs Chromium, phase 2).
