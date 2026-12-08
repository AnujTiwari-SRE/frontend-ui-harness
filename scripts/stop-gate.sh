#!/bin/bash
# Stop hook gate: if this stop was already forced by a hook (stop_hook_active), exit 0 to prevent loops.
# Otherwise run the full project lint; exit 2 with stderr diagnostics if anything remains.
PAYLOAD=$(cat)
if printf '%s' "$PAYLOAD" | grep -Eq '"stop_hook_active"[[:space:]]*:[[:space:]]*true'; then exit 0; fi
PROJECT="$(cd "$(dirname "$0")/.." && pwd)"
OUT=$(bash "$PROJECT/scripts/lint-ui.sh" "$PROJECT" 2>&1)
RC=$?
if [ "$RC" -ne 0 ]; then printf '%s
' "$OUT" >&2; exit 2; fi
exit 0
