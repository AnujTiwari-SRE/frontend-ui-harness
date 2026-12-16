# harness-api

A tiny **Node-stdlib-only** HTTP API (zero dependencies) that serves the
Frontend UI Harness kit — blueprint routing, components, tokens, brief
rolls, brand extraction, markup verification, the v20 component catalogue
(`GET /v1/catalogue`), business themes + font pairings + palette characters (`GET /v1/themes`),
deterministic brief validation (`POST /v1/brief/validate`, mirroring
the canonical kit validator `scripts/enhance-brief.mjs validate`, incl.
v20.5 `motion_choreography`/`scene_3d`/`contracts`), and blueprint
routing with opt-in 34/35/37 inside the 1–3 component cap plus
contracts 33/36 in a separate `contracts` field — to clients like
LocalCraft. It lives in the `api/` folder of the Frontend UI Harness kit
repo; run from a kit checkout, `KIT_DIR` defaults to the parent directory
(the kit root) when unset.

## Why

**Hybrid: embedded core + API enhancement.** Clients such as LocalCraft ship
an embedded baseline (blueprint `00` + generic behaviour) so they always
work offline/standalone. When harness-api is reachable, the same client
upgrades itself: real blueprint routing, the full component/token catalogue,
brief rolls, and verify checks from the pinned kit. If the API is down,
slow, or unauthorised, the client falls back to the embedded core — the API
is an enhancement, never a single point of failure (see
[`examples/client.mjs`](examples/client.mjs)).

It runs as a private-network service for LocalCraft on a shared VM and can
be shared with more clients later (per-client API keys are already
supported via named hashes) — public exposure is a separate, owner-approved
step (see RUNBOOK.md).

## Shape

| Item | Value |
|---|---|
| Service name | `harness-api` |
| Reachability | Docker: shared external network `harness-net`, service DNS `http://harness-api:8791`, **no published host port**. Host/systemd: `127.0.0.1:8791` |
| Health URL | `GET http://harness-api:8791/v1/health` from a container on `harness-net` (no auth); host form only via debug mapping/systemd |
| Auth | `Authorization: Bearer <key>` header on every other endpoint; server stores SHA-256 hashes only |
| Kit mount | read-only; `KIT_DIR=/kit` in Docker, `/opt/frontend-ui-harness-kit` on VM |
| Writable path | `TMP_DIR=/tmp/harness-api` only (read-only root fs compatible) |
| Caps | 0.5 CPU, 512 MB RAM, 64 MB tmpfs, 120 req/min/key, 1 MiB payload, 10 s timeout (verify 65 s server / 60 s client), verify concurrency 2 (2 s queue) |
| Errors | `{error:{code,message,request_id}}`; every response has `request_id` + `kit_version` |

### Environment

| Variable | Default | Meaning |
|---|---|---|
| `HOST` | `127.0.0.1` host / `0.0.0.0` in container netns | Bind address (container 0.0.0.0 is harness-net-only, no host port; never public) |
| `PORT` | `8791` | Listen port |
| `KIT_DIR` | parent kit checkout (in-repo) / `/kit` (container) / `/opt/frontend-ui-harness-kit` (VM) | Read-only kit directory |
| `HARNESS_API_KEY_HASHES` | — (required) | `sha256hex:name`, comma-separated |
| `RATE_LIMIT_PER_MIN` | `120` | Per-key request budget |
| `MAX_PAYLOAD_BYTES` | `1048576` | Request body cap (1 MiB) |
| `REQUEST_TIMEOUT_MS` | `10000` | Server deadline, non-verify routes |
| `VERIFY_TIMEOUT_MS` | `65000` | Server deadline for `/v1/verify` (above the 60 s client timeout) |
| `VERIFY_CONCURRENCY` | `2` | Concurrent `/v1/verify` runs |
| `VERIFY_QUEUE_TIMEOUT_MS` | `2000` | Max wait for a verify slot |
| `TMP_DIR` | `/tmp/harness-api` | Only writable path |

See [`.env.example`](.env.example) for a commented template. **Never commit
a real `.env`; only key hashes go in it, never raw keys.**

## Run locally

```bash
# Point KIT_DIR at a local kit checkout and provide at least one key hash.
# Hash of a throwaway dev key:
#   printf %s 'dev-key' | sha256sum
KIT_DIR=/path/to/frontend-ui-harness-kit \
HARNESS_API_KEY_HASHES='<sha256hex>:local' \
node src/server.mjs

curl -s http://127.0.0.1:8791/v1/health
```

## Test

```bash
node --test
```

## Container topology (why harness-net)

LocalCraft runs as a Docker container (`localcraft-app-1`). A service bound
only to the VM host's `127.0.0.1:8791` is **unreachable** from inside that
container — container loopback is not host loopback. So harness-api joins a
shared external Docker network, `harness-net`, and LocalCraft joins the same
network via [`deploy/localcraft-network.override.yml`](deploy/localcraft-network.override.yml)
(ports/volumes/data untouched). Clients use `HARNESS_API_URL=http://harness-api:8791`.
No host port is published; the container's `0.0.0.0:8791` bind exists only
inside its network namespace, reachable solely from `harness-net` members.
Acceptance from inside a container: `deploy/acceptance-from-container.sh`
(runs on the Oracle VM; Docker required).

Shared client contract (Bearer auth, 5 s / 60 s timeouts, any-error fallback,
`api_used` manifest): see API.md "Shared client contract".

## Deploy

Docker (preferred) or systemd on the shared Oracle VM — full procedure,
key generation, neighbour checks, kit updates, rotation, and rollback are
in [`RUNBOOK.md`](RUNBOOK.md). Endpoint reference: [`API.md`](API.md).

## Divergences (known, deliberate)

- **`axe` verify check always returns `incomplete:["axe"]`.** The vendored
  axe needs a browser DOM; this service has none. Incomplete is reported
  explicitly and **never counts as pass**.
- **`POST /v1/screenshot` returns `501 {code:"phase2"}`.** Not built yet.
- **Missing catalogue/registries degrade, never crash.** If the mounted kit
  lacks `core/components-library/catalogue.json` (or the theme/pairing
  registries), the affected endpoints return structured `503`
  (`catalogue_unavailable` / `themes_unavailable`); everything else serves.
- **Raster logos unsupported in `POST /v1/brand/extract`.** SVG logos work;
  PNG/JPG/etc. return a plain error (raster extraction needs Chromium,
  phase 2).
