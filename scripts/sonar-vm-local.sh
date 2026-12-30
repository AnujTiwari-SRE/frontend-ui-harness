#!/usr/bin/env bash
# VM-local SonarQube scan — Route 1 (approved by Anuj, 2026-12-30).
#
# Run ONLY on the shared Ciago VM, ONLY against a checkout of `main`
# (or a scheduled main scan). NEVER run fork/PR code on the VM: PRs
# get the hosted ZAP check; Sonar scans main only.
#
# The one shared SonarQube server is loopback-only on the VM
# (127.0.0.1:19001). Cloudflare Access OTP cannot work for a CI
# scanner, so hosted CI Sonar stays gated/UNKNOWN-neutral; this
# VM-local route is the real scan path.
#
# Project: ciago-frontend-ui-harness (private, created on the shared
# server). Token: root-only file on the VM, read into a variable,
# never printed, never committed.
#
# Usage (on the VM, in a main checkout of this repo):
#   sudo -E bash scripts/sonar-vm-local.sh
# or as a user who can read the token file.
set -euo pipefail

SONAR_HOST_URL="${SONAR_HOST_URL:-http://127.0.0.1:19001}"
TOKEN_FILE="${SONAR_TOKEN_FILE:-/opt/sonarqube/tokens/ciago-frontend-ui-harness.token}"
SCANNER_IMAGE="sonarsource/sonar-scanner-cli@sha256:8bb84373f00346f9a579adb7ccb2999f8cd050ab7167fa9ae08a16069de03c84"

# Refuse anything that is not a main checkout: fork/PR code must
# never execute on the VM.
branch="$(git rev-parse --abbrev-ref HEAD 2>/dev/null || echo unknown)"
if [ "$branch" != "main" ]; then
  echo "REFUSED: branch is '$branch', not main. VM-local Sonar scans main/schedule only; PR code never runs on the VM." >&2
  exit 1
fi

# Server must be UP before scanning; otherwise UNKNOWN, never PASS.
status="$(curl -fsS --max-time 5 "$SONAR_HOST_URL/api/system/status" 2>/dev/null || true)"
case "$status" in
  *'"status":"UP"'*) echo "SonarQube UP at $SONAR_HOST_URL" ;;
  *) echo "UNKNOWN: SonarQube not UP at $SONAR_HOST_URL (got: ${status:-no response}). Scan did not run." >&2; exit 1 ;;
esac

[ -r "$TOKEN_FILE" ] || { echo "UNKNOWN: token file not readable: $TOKEN_FILE (run with sudo on the VM). Scan did not run." >&2; exit 1; }
TOKEN="$(cat "$TOKEN_FILE")"
[ -n "$TOKEN" ] || { echo "UNKNOWN: token file empty. Scan did not run." >&2; exit 1; }

# Scanner image arch: VM is aarch64. If the pinned image has no
# arm64 variant, docker pull fails loudly — then run the scanner
# from a laptop/CI amd64 host against a reachable URL instead;
# do not force it and do not start a second SonarQube server.
docker run --rm --network host \
  -v "$PWD:/usr/src" \
  -e SONAR_SCANNER_OPTS="-Xmx1024m" \
  "$SCANNER_IMAGE" \
  -Dsonar.host.url="$SONAR_HOST_URL" \
  -Dsonar.token="$TOKEN" \
  -Dsonar.qualitygate.wait=false
unset TOKEN

echo "Scan submitted to project ciago-frontend-ui-harness. Read bugs/vulnerabilities/hotspots/smells in the Sonar UI (SSH tunnel) before calling anything clean; report-only until Anuj accepts a baseline."
