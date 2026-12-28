# harness-api Runbook

For **Bandar**, deploying on the shared Oracle VM (2 OCPU / 12 GB) alongside
**CampusMeet, LocalCI, Jenkins, and LocalCraft**. harness-api is a small,
private-network Node service. The rule for this VM: **be a good neighbour** —
check the neighbours before and after every change, keep the caps on, and
never expose anything publicly without the owner's explicit approval.

- Service: `harness-api` container on the shared external Docker network
  `harness-net`, reached by service DNS: `http://harness-api:8791`.
  **No host port is published** — VM-host `127.0.0.1:8791` will not answer
  (that is expected; see Topology). LocalCraft (`localcraft-app-1`,
  host `127.0.0.1:4200`) joins `harness-net` via override.
- Health: `GET http://harness-api:8791/v1/health` from a container on
  `harness-net` (no auth, private network only), or
  `docker compose exec harness-api wget -qO- http://127.0.0.1:8791/v1/health`
- Everything else needs an `Authorization: Bearer <key>` header.
- Caps: 0.5 CPU, 512 MB RAM, 64 MB tmpfs (Docker) — see [Caps](#caps-summary).

Pick **one** deploy path: [Docker](#install--docker-path) (preferred — the
only path a Dockerised LocalCraft can reach) or
[systemd](#install--systemd-path) (host clients only). Don't run both.

## Topology (read first — container loopback != host loopback)

LocalCraft runs as Docker container `localcraft-app-1`. If harness-api were
bound only to the VM host's `127.0.0.1:8791`, LocalCraft could **never**
reach it: inside a container, `127.0.0.1` is the container itself.

**Chosen topology: shared external Docker network `harness-net`.**

- `harness-api` joins `harness-net` (see `docker-compose.yml`), service DNS
  name `harness-api`, **no published host port**.
- The container binds `0.0.0.0:8791` inside its own network namespace only.
  With no published port, that is reachable **solely** from containers on
  `harness-net` — not from the VM host, LAN, or internet. It is not public.
- LocalCraft joins `harness-net` via `deploy/localcraft-network.override.yml`
  (adds network + `HARNESS_API_URL=http://harness-api:8791` +
  `HARNESS_API_KEY` from its VM env file; ports/volumes/data untouched).
  It keeps its existing `default` network too — never disconnect it from
  its neighbours/DB. Verify its real service name and existing networks
  first (comments in the override file).
- Acceptance is from **inside a container** on `harness-net`:
  `deploy/acceptance-from-container.sh` (health + Bearer verify fixture).
  Host-side curl success alone does **not** prove LocalCraft can reach it.

**Fallback topology (only if the shared network is impossible):**
LocalCraft `extra_hosts: ["host.docker.internal:host-gateway"]`, harness-api
bound to the Docker bridge interface only, firewalled to the LocalCraft
container. More moving parts and a host-facing bind — prefer `harness-net`.
**Never** publish `0.0.0.0:8791` on the host; Nginx/public exposure only
with owner approval (gate at the end of this runbook).

## Prerequisites

- SSH access to the VM as a user with `sudo`.
- The Frontend UI Harness kit checked out at `/opt/frontend-ui-harness-kit`
  (read-only to the service), pinned to a known commit. Note the commit SHA —
  you will verify it against `/v1/version` after deploy.
- Docker path: Docker Engine + Compose plugin (`docker compose version` works).
- systemd path: Node 24 at `/usr/bin/node` (`/usr/bin/node --version` → v24.x).
- No host port needed (Docker path). Confirm nothing unexpected already
  publishes 8791: `ss -ltnp | grep 8791` should return nothing — harness-api
  must not add a host listener.
- LocalCraft's compose directory + service name + current networks noted
  (`docker compose config --services`, `docker inspect localcraft-app-1`).
- Disk headroom for one image + kit: `df -h / /opt`.

## Neighbour checklist (before AND after every change)

Run this **before** you touch anything and **again after** the deploy/restart.
Record the results (paste into the deploy note). If a neighbour was already
down before, say so — don't let harness-api take the blame, and don't "fix"
a neighbour you didn't break without telling its owner.

```bash
# 1. Each neighbour answers on its health/home endpoint (expect HTTP 200).
#    Use each service's known local URL; examples of the shape:
curl -s -o /dev/null -w 'campusmeet  %{http_code}\n' http://127.0.0.1:<campusmeet-port>/
curl -s -o /dev/null -w 'localci     %{http_code}\n' http://127.0.0.1:<localci-port>/
curl -s -o /dev/null -w 'jenkins     %{http_code}\n' http://127.0.0.1:<jenkins-port>/login
curl -s -o /dev/null -w 'localcraft  %{http_code}\n' http://127.0.0.1:<localcraft-port>/
# harness-api has no host port: check from inside its container (or the
# acceptance script). Before first deploy this will fail — record that.
docker compose -f /opt/harness-api/docker-compose.yml exec -T harness-api \
  wget -qO- http://127.0.0.1:8791/v1/health || echo 'harness-api not up yet'

# 2. Note start times — if a neighbour restarted during your window, find out why.
systemctl show -p Id,ActiveEnterTimestamp campusmeet localci jenkins localcraft 2>/dev/null
docker ps --format 'table {{.Names}}\t{{.Status}}\t{{.Ports}}'

# 3. VM headroom.
free -h; uptime
```

Fill in the real neighbour ports from `docker ps` / `ss -ltnp` on first use
and keep them in the deploy note; they are deliberately not guessed here.

## Generate an API key (on the VM only)

Keys are generated **on the VM**, hashed immediately, and only the hash is
stored. The raw key is shown **once** to its owner via a secure channel
(password manager share / in person) — **never** in chat, tickets, shell
history, or logs.

```bash
# On the VM, in a private terminal. Type/paste the key at the hidden prompt.
# Generate the key material first, e.g. on the owner's machine or with:
#   openssl rand -hex 32
# then feed it in without it touching history:
read -s -p "Paste new API key: " KEY; echo
printf %s "$KEY" | sha256sum
# Output: <sha256hex>  -
unset KEY
```

- `read -s` keeps the key off screen and out of shell history.
- `printf %s` (no trailing newline) is essential — the hash must be of the
  exact key bytes the client sends as `Authorization: Bearer <key>`.
- Put **only** the hash into the env file, as `sha256hex:name`
  (name = client, e.g. `localcraft`):

  ```
  HARNESS_API_KEY_HASHES=<sha256hex>:localcraft
  ```

- Hand the raw key to the owner once, over a secure channel. If it leaks,
  rotate (below) — there is no way to recover it from the hash, by design.

## Install — Docker path

```bash
# 1. Code + kit on the VM (adjust source paths to how you ship them).
sudo mkdir -p /opt/harness-api /opt/frontend-ui-harness-kit
#    ... copy this api/ folder to /opt/harness-api, kit checkout to /opt/frontend-ui-harness-kit ...

cd /opt/harness-api

# 2. Env file from the example; fill in the key hash (see above).
cp .env.example .env
#    Edit .env: HARNESS_API_KEY_HASHES=<sha256hex>:localcraft
#    KIT_DIR is overridden to /kit by compose; HOST/PORT likewise.
chmod 600 .env

# 3. Pin the base image digest (one-time per Node bump):
docker pull node:24-alpine
docker inspect --format='{{index .RepoDigests 0}}' node:24-alpine
#    Put the digest in the Dockerfile FROM line, then build with a version tag:
docker build -t harness-api:0.1.0 .
docker tag harness-api:0.1.0 harness-api:latest

# 4. Create the shared network once (idempotent), neighbour checklist
#    (before), then start harness-api.
docker network inspect harness-net >/dev/null 2>&1 || docker network create harness-net
docker compose up -d
docker compose ps        # expect (healthy); NO published ports column entry
docker compose logs --tail=50 harness-api

# 5. Join LocalCraft to harness-net (override adds network + env only;
#    ports/volumes/data untouched). First verify service name + existing
#    networks per the comments in the override file. LocalCraft will be
#    recreated by compose to pick up the network/env — its data volumes
#    are untouched, but schedule it like any LocalCraft restart and run
#    the neighbour checklist before AND after.
cp /opt/harness-api/deploy/localcraft-network.override.yml <localcraft-dir>/
cd <localcraft-dir>
#    Ensure HARNESS_API_KEY is set in LocalCraft's VM env file (raw key,
#    chmod 600; harness-api stores only its hash).
docker compose -f docker-compose.yml -f localcraft-network.override.yml up -d
docker inspect localcraft-app-1 --format '{{json .NetworkSettings.Networks}}'
#    Expect both its original network(s) AND harness-net.

# 6. Acceptance FROM INSIDE a container on harness-net (simulates
#    LocalCraft; host curl does not prove this). Key via hidden prompt:
cd /opt/harness-api
read -s -p "Harness API key: " HARNESS_API_KEY; echo; export HARNESS_API_KEY
./deploy/acceptance-from-container.sh   # expect PASS, exit 0
unset HARNESS_API_KEY
# Rollback of the LocalCraft side: drop the override and recreate:
#   cd <localcraft-dir> && docker compose up -d
```

Then run the **neighbour checklist again** and record both results.

## Install — systemd path

```bash
# 1. Dedicated unprivileged user + directories.
sudo useradd --system --no-create-home --shell /usr/sbin/nologin harness-api
sudo mkdir -p /opt/harness-api /opt/frontend-ui-harness-kit /etc/harness-api
#    ... copy this api/ folder to /opt/harness-api, kit checkout to /opt/frontend-ui-harness-kit ...
sudo chown -R harness-api:harness-api /opt/harness-api
#    Kit stays owned by whoever manages it; the service only reads it.

# 2. Env file (hash only, see "Generate an API key").
sudo cp /opt/harness-api/.env.example /etc/harness-api/env
#    Edit: KIT_DIR=/opt/frontend-ui-harness-kit
#          HARNESS_API_KEY_HASHES=<sha256hex>:localcraft
sudo chmod 600 /etc/harness-api/env
sudo chown root:harness-api /etc/harness-api/env

# 3. Unit.
sudo cp /opt/harness-api/deploy/harness-api.service /etc/systemd/system/
sudo systemctl daemon-reload

# 4. Neighbour checklist (before), then start.
sudo systemctl enable --now harness-api

# 5. Verify.
curl -s http://127.0.0.1:8791/v1/health
curl -s -H "Authorization: Bearer $HARNESS_API_KEY" http://127.0.0.1:8791/v1/version
systemctl status harness-api
journalctl -u harness-api -n 50 --no-pager
```

Then run the **neighbour checklist again** and record both results.

## Update the kit

The kit is data, not code: updating it is a directory swap + restart.

1. Note the currently served kit: `kit_version`/SHA from `/v1/version` via a
   container on `harness-net` (acceptance-style) or the temporary loopback
   debug mapping — record it as the rollback point.
2. Check out the new kit **next to** the old one, e.g.
   `/opt/frontend-ui-harness-kit-<newsha>/`. Never edit the live kit in place.
3. Neighbour checklist (before).
4. Swap: point the volume / `KIT_DIR` at the new directory
   (Docker: edit the volume host path in `docker-compose.yml`;
   systemd: edit `KIT_DIR` in `/etc/harness-api/env`), then restart:
   `docker compose up -d` or `sudo systemctl restart harness-api`.
5. Verify: run `deploy/acceptance-from-container.sh` (health + verify from
   inside `harness-net`) and confirm `/v1/version` reports the **new**
   `kit_version`/SHA you intended to pin.
6. Neighbour checklist (after). Keep the old kit directory until the new one
   has soaked; it's your rollback.

## Rotate keys

Zero-downtime rotation — old and new hashes coexist during the handover:

1. Generate the new key + hash (see above) under a **new** client name
   (duplicate names/hashes now abort startup — names are unique identities).
2. Append it: `HARNESS_API_KEY_HASHES=<oldhex>:localcraft,<newhex>:localcraft-2`
3. Restart the service (`docker compose up -d` / `systemctl restart harness-api`).
4. Give the raw new key to the client owner via a secure channel; have them
   deploy it and confirm a successful authenticated call.
5. Remove the old hash from the env file and restart again.
6. Confirm the old key now gets `401` and the new key gets `200`.
   Neighbour checklist before/after each restart.

## Rollback

**Code (Docker):** retag/redeploy the previous image and restart:

```bash
docker tag harness-api:<previous-version> harness-api:latest
docker compose up -d
./deploy/acceptance-from-container.sh   # health + verify from inside harness-net
```

**Code (systemd):** restore the previous `/opt/harness-api` copy, then
`sudo systemctl restart harness-api` and check health.

**Kit:** swap the volume / `KIT_DIR` back to the previous kit directory,
restart, and confirm `/v1/version` reports the previous `kit_version`/SHA
and `/v1/health` is 200.

Always finish a rollback with the neighbour checklist.

## Caps summary

| Cap | Value | Where |
|---|---|---|
| Reachability | `harness-net` only, no host port (Docker); `127.0.0.1:8791` (systemd) | compose `networks:`, no `ports:` |
| CPU | 0.5 core | compose `cpus: 0.5` / systemd `CPUQuota=50%` |
| Memory | 512 MB | compose `mem_limit: 512m` / systemd `MemoryMax=512M` |
| Tmp space | 64 MB tmpfs | compose `tmpfs` (`/tmp/harness-api`) |
| Root fs | read-only, `cap_drop: ALL`, no-new-privileges | compose / `ProtectSystem=strict` |
| Rate limit | 120 req/min per key | `RATE_LIMIT_PER_MIN` |
| Payload | 1 MiB (1048576 B) | `MAX_PAYLOAD_BYTES` |
| Request timeout | 10 s; verify 65 s server (60 s client) | `REQUEST_TIMEOUT_MS`, `VERIFY_TIMEOUT_MS` |
| Verify concurrency | 2, queue wait ≤ 2 s, queue ≤ 8 | `VERIFY_CONCURRENCY`, `VERIFY_QUEUE_TIMEOUT_MS`, `VERIFY_QUEUE_MAX` |
| Child scripts (roll/brand) | concurrency 2, queue ≤ 8 | `CHILD_CONCURRENCY`, `CHILD_QUEUE_TIMEOUT_MS`, `CHILD_QUEUE_MAX` |
| Pre-auth IP rate | 300/min (health + 401s) | `PREAUTH_RATE_PER_MIN` |
| Connections | 128 max | `MAX_CONNECTIONS` |
| Config | malformed numeric env / key hashes abort startup | see `.env.example` |
| Tmp dir | mode 0700, symlink refused | `TMP_DIR` (compose tmpfs `mode=0700,uid=1000,gid=1000`) |

Raising any cap on this shared VM needs the owner's OK — the neighbours
(CampusMeet, LocalCI, Jenkins, LocalCraft) share the same 2 OCPU / 12 GB.

## Public exposure via Nginx — owner approval gate

> **STOP. Default is private-network-only (harness-net / loopback), and that is intentional.**
> Do **not** add an Nginx server block, open a firewall port, or change the
> bind address to expose harness-api publicly **without the owner's explicit
> approval for public exposure** (not just approval to deploy). The API key
> is the only auth layer; publishing it changes the threat model for the
> whole shared VM, including the neighbours.
>
> If approval is given, treat it as its own change: TLS termination, the
> same neighbour checklist before/after, rate limits at the proxy as well as
> in the service, and a note in the deploy log recording who approved it and
> when. No ready-to-paste public config is included here on purpose — write
> it as part of that approved change, not before.

## Troubleshooting

| Symptom | Likely cause | Check / fix |
|---|---|---|
| `401` on every call | Wrong/missing `Authorization: Bearer <key>`, or hash in env doesn't match the key (e.g. hashed with a trailing newline) | Recompute: `printf %s "$KEY" \| sha256sum` and compare with `HARNESS_API_KEY_HASHES`. Confirm the client sends the raw key, not the hash. `/v1/health` needs no key — if health works and the rest 401s, it's the key. |
| `429` | Rate limit: >120 req/min for that key (`RATE_LIMIT_PER_MIN`), or verify queue full (concurrency 2, 2 s wait) | Back off and retry; check for a client retry loop. Only raise limits with owner OK (shared VM). |
| `413` | Body over 1 MiB (`MAX_PAYLOAD_BYTES=1048576`) | Shrink the payload (e.g. trim inline CSS/assets in `/v1/verify`). Don't raise the cap casually. |
| Health down (`curl` fails / unhealthy) | Service crashed, port taken, kit dir missing/unreadable, bad env file | `docker compose ps` + `docker compose logs harness-api`, or `systemctl status harness-api` + `journalctl -u harness-api -n 100`. Check `docker network inspect harness-net`, that `KIT_DIR` exists and is readable by the service user, and that the env file parses (no stray quotes/spaces around `=`). |
| `501` `phase2` | `POST /v1/screenshot` — not built yet, by design | Expected. See API.md divergences; don't page anyone. |
| Verify returns `incomplete:["axe"]` | axe needs a browser DOM; not available in this service | Expected, never counts as pass. See API.md. |

If a **neighbour** is down and harness-api is healthy: check start times in
the neighbour checklist output. If the neighbour restarted during your
window, tell its owner what you changed and when; don't restart neighbours
yourself unless asked.
