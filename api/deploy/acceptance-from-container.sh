#!/usr/bin/env bash
# Acceptance: prove harness-api is reachable FROM INSIDE a container on the
# shared harness-net network (simulating LocalCraft), not just from the VM
# host. Run on the Oracle VM by Bandar after deploy — Docker is required,
# so this cannot run on the build VM.
#
# Usage (key via hidden prompt, never echoed / never in history):
#   read -s -p "Harness API key: " HARNESS_API_KEY; echo; export HARNESS_API_KEY
#   ./deploy/acceptance-from-container.sh
#   unset HARNESS_API_KEY
#
# Exit 0 = health 200 + authenticated verify returned findings for a
# deliberately failing fixture. Non-zero otherwise.
set -eu

: "${HARNESS_API_KEY:?set HARNESS_API_KEY in the environment (hidden prompt, see header)}"
NETWORK="${HARNESS_NET:-harness-net}"
IMAGE="${ACCEPTANCE_IMAGE:-node:24-alpine}"
BASE="http://harness-api:8791"

command -v docker >/dev/null 2>&1 || { echo "FAIL: docker not found"; exit 1; }
docker network inspect "$NETWORK" >/dev/null 2>&1 || { echo "FAIL: network $NETWORK does not exist"; exit 1; }

# Throwaway container on harness-net; BusyBox wget ships with alpine.
# The key is passed via container env and expanded inside the container,
# so it never appears in this script's output or the host process list
# beyond the env assignment.
docker run --rm --network "$NETWORK" -e HARNESS_API_KEY "$IMAGE" sh -eu -c '
  BASE="http://harness-api:8791"
  echo "== GET /v1/health (no auth, from inside container) =="
  health="$(wget -qO- "$BASE/v1/health")"
  echo "$health"
  case "$health" in
    *\"status\":\"ok\"*) ;;
    *) echo "FAIL: health did not return status ok"; exit 1 ;;
  esac

  echo "== POST /v1/verify (Bearer auth, white-on-light failing fixture) =="
  payload="{\"html\":\"<html lang=\\\"en\\\"><body style=\\\"background:#fafafa\\\"><h1 style=\\\"color:#ffffff\\\">Special offer</h1><img src=\\\"/x.jpg\\\"></body></html>\",\"checks\":[\"contrast\",\"labels\"]}"
  verify="$(wget -qO- \
    --header="Content-Type: application/json" \
    --header="Authorization: Bearer $HARNESS_API_KEY" \
    --post-data="$payload" \
    "$BASE/v1/verify")"
  echo "$verify"
  case "$verify" in
    *\"verdict\":\"fail\"*\"findings\"*) ;;
    *) echo "FAIL: verify did not return verdict fail with findings"; exit 1 ;;
  esac
  case "$verify" in
    *\"kit_version\"*\"request_id\"*) ;;
    *) echo "FAIL: verify response missing kit_version/request_id"; exit 1 ;;
  esac
  echo "PASS: health + verify reachable from inside a container on harness-net"
'
