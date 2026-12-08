#!/bin/bash
# lint-ui.sh — deterministic UI gate.
#   bash scripts/lint-ui.sh [file-or-dir] [--blocking]
#   bash scripts/lint-ui.sh --hook-stdin [--blocking]   (Claude Code PostToolUse)
# Exit: 0 pass/skip · 1 violations (CLI) · 2 violations with --blocking (stderr feeds back to the agent)
set -u
BLOCKING=0; HOOK=0; TARGET=""
for a in "$@"; do case "$a" in --blocking) BLOCKING=1;; --hook-stdin) HOOK=1;; *) TARGET="$a";; esac; done
report(){ if [ "$BLOCKING" -eq 1 ]; then printf "%b" "$1" >&2; else printf "%b" "$1"; fi; }
VIOLATIONS=""
note(){ VIOLATIONS="${VIOLATIONS}$1
"; }
scan_file(){
  local f="$1"
  case "$f" in *tokens.css|*tailwind-v4-theme.css|*tokens.json|*node_modules*|*.next*|*dist*|*icons.svg|*sprite*|*.md|*.json|*.lock|*bun.lock*|*package-lock*|*yarn.lock*) return 0;; esac
  case "$f" in *.ts|*.tsx|*.js|*.jsx|*.vue|*.svelte|*.html|*.css) : ;; *) return 0;; esac
  [ -f "$f" ] || return 0
  while IFS= read -r l; do note "$f:${l%%:*}: raw-palette: $(echo "$l" | cut -d: -f2- | sed 's/^ *//')"; done < <(grep -nE '(bg|text|border|ring|from|to|via)-(red|blue|green|yellow|purple|indigo|violet|pink|gray|slate|zinc|neutral|stone|amber|emerald|teal|cyan|sky|rose|orange)-[0-9]{2,3}' "$f" 2>/dev/null || true)
  while IFS= read -r l; do note "$f:${l%%:*}: raw-colour: $(echo "$l" | cut -d: -f2- | sed 's/^ *//')"; done < <(grep -nP '#[0-9a-fA-F]{3,8}(?![0-9a-zA-Z-])|rgba?\(' "$f" 2>/dev/null || true)
  while IFS= read -r l; do case "$l" in *hsl\(var*) : ;; *) note "$f:${l%%:*}: raw-colour: $(echo "$l" | cut -d: -f2- | sed 's/^ *//')";; esac; done < <(grep -nE 'hsl\(' "$f" 2>/dev/null | grep -v 'hsl(var' || true)
  if grep -q '<svg' "$f" 2>/dev/null && ! grep -q 'lint-ui-allow-svg' "$f"; then
    while IFS= read -r l; do note "$f:${l%%:*}: inline-svg: use Lucide or the sprite"; done < <(grep -n '<svg' "$f" || true)
  fi
  while IFS= read -r l; do note "$f:${l%%:*}: chart-colour: use var(--chart-*) or var(--*) tokens in chart/SVG props"; done < <(grep -nP '(stroke|fill)=["\x27]#[0-9a-fA-F]{3,8}["\x27]|(stroke|fill)=["\x27]rgba?\(' "$f" 2>/dev/null || true)
  while IFS= read -r l; do note "$f:${l%%:*}: transition-all: target a property (transition-colors, transition-transform, transition-opacity, transition-shadow)"; done < <(grep -n 'transition-all' "$f" 2>/dev/null || true)
  case "$f" in *.css)
    if ! grep -q 'lint-ui-allow-layout-anim' "$f"; then
      while IFS= read -r l; do note "$f:${l%%:*}: layout-anim: do not animate width/height/top/left/margin/padding inside @keyframes — use transform/opacity"; done < <(awk '/@keyframes/{k=1} k&&/^[[:space:]]*(width|height|top|left|margin|padding)[[:space:]]*:/{print NR": "$0} k&&/^}/{k=0}' "$f" 2>/dev/null || true)
    fi;;
  esac
  while IFS= read -r l; do note "$f:${l%%:*}: placeholder: $(echo "$l" | cut -d: -f2- | sed 's/^ *//')"; done < <(grep -nEi 'lorem ipsum|sample text|FIXME|TODO:' "$f" 2>/dev/null || true)
  while IFS= read -r l; do note "$f:${l%%:*}: empty-catch: let errors surface"; done < <(grep -nP 'catch\s*(\([^)]*\))?\s*\{\s*\}' "$f" 2>/dev/null || true)
  while IFS= read -r l; do note "$f:${l%%:*}: emoji-in-control: use a Lucide icon, not an emoji"; done < <(grep -nP '<(button|a|th|label|h[1-6])[^>]*>[^<]*[\x{1F000}-\x{1FAFF}\x{2600}-\x{27BF}]' "$f" 2>/dev/null || true)
  # v5 checks -------------------------------------------------------------
  case "$f" in *.tsx|*.jsx)
    if grep -q '<select' "$f" 2>/dev/null; then
      HAS_SELECT=0; D=$(cd "$(dirname "$f")" 2>/dev/null && pwd)
      for _ in 1 2 3 4 5 6 7 8; do [ -n "$D" ] || break
        { [ -f "$D/components/ui/select.tsx" ] || [ -f "$D/src/components/ui/select.tsx" ]; } && { HAS_SELECT=1; break; }
        D=$(dirname "$D"); done
      if [ "$HAS_SELECT" -eq 0 ]; then D=$(pwd); for _ in 1 2 3 4 5 6; do
        { [ -f "$D/components/ui/select.tsx" ] || [ -f "$D/src/components/ui/select.tsx" ]; } && { HAS_SELECT=1; break; }
        D=$(dirname "$D"); done; fi
      if [ "$HAS_SELECT" -eq 0 ]; then SD=$(cd "$(dirname "${BASH_SOURCE[0]:-$0}")/.." 2>/dev/null && pwd)
        [ -n "$SD" ] && ls "$SD"/stacks/*/src/components/ui/select.tsx "$SD"/stacks/*/components/ui/select.tsx >/dev/null 2>&1 && HAS_SELECT=1; fi
      if [ "$HAS_SELECT" -eq 1 ]; then
        while IFS= read -r l; do note "$f:${l%%:*}: raw-select: use the styled Select primitive (components/ui/select), never a raw <select>"; done < <(grep -nP '<select\b' "$f" 2>/dev/null || true)
      fi
    fi;;
  esac
  while IFS= read -r l; do case "$l" in *"-subtle"*|*"-foreground"*|*"/10"*|*"/15"*|*"/20"*) : ;; *) note "$f:${l%%:*}: solid-status-fill: use bg-<status>-subtle + border-<status>-border (or AlertSurface), never a solid status fill on a container";; esac; done < <(grep -nP '<(div|section|article|tr|li|Card)\b[^>]*\bbg-(warning|destructive|success)\b' "$f" 2>/dev/null || true)
  while IFS= read -r l; do note "$f:${l%%:*}: cramped-card-padding: cards need p-5 (p-4 minimum on compact tiles) - p-0..p-3 on a Card is banned"; done < <(grep -nP '(<Card\b|<CardHeader\b|<CardContent\b|<CardFooter\b|data-card)[^>]*[\s"]p-[0-3][\s"]' "$f" 2>/dev/null || true)
}
typecheck(){
  local root="$1"
  [ -f "$root/tsconfig.json" ] && [ -d "$root/node_modules" ] || return 0
  local tsc="./node_modules/.bin/tsc"; [ -x "$root/node_modules/.bin/tsc" ] || tsc="bun x tsc"
  local out; out=$(cd "$root" && $tsc --noEmit --pretty false 2>&1 | head -30)
  [ -n "$out" ] && note "typecheck: $out"
}
if [ "$HOOK" -eq 1 ]; then
  PAYLOAD=$(cat)
  FILE=""
  if command -v bun >/dev/null 2>&1; then FILE=$(printf '%s' "$PAYLOAD" | bun -e 'const d=JSON.parse(await new Response(Bun.stdin.stream()).text().catch(()=> "")); console.log(d?.tool_input?.file_path||"")' 2>/dev/null || true); fi
  if [ -z "$FILE" ] && command -v python3 >/dev/null 2>&1; then FILE=$(printf '%s' "$PAYLOAD" | python3 -c 'import sys,json
try:
 d=json.load(sys.stdin); print(d.get("tool_input",{}).get("file_path",""))
except Exception: print("")' 2>/dev/null || true); fi
  if [ -z "$FILE" ] && command -v node >/dev/null 2>&1; then FILE=$(printf '%s' "$PAYLOAD" | node -e 'let s="";process.stdin.on("data",c=>s+=c).on("end",()=>{try{console.log(JSON.parse(s)?.tool_input?.file_path||"")}catch{console.log("")}})' 2>/dev/null || true); fi
  [ -n "$FILE" ] || exit 0
  scan_file "$FILE"
  case "$FILE" in *.ts|*.tsx) D=$(dirname "$FILE"); while [ "$D" != "/" ] && [ "$D" != "." ]; do [ -f "$D/tsconfig.json" ] && { typecheck "$D"; break; }; D=$(dirname "$D"); done; [ -f "./tsconfig.json" ] && typecheck ".";; esac
else
  TARGET="${TARGET:-.}"
  if [ -f "$TARGET" ]; then scan_file "$TARGET"; case "$TARGET" in *.ts|*.tsx) [ -f "./tsconfig.json" ] && typecheck ".";; esac
  else
    FILES=""
    for d in "$TARGET/src" "$TARGET/app" "$TARGET/components"; do [ -d "$d" ] && FILES="$FILES $(find "$d" -type f \( -name '*.tsx' -o -name '*.ts' -o -name '*.jsx' -o -name '*.js' -o -name '*.vue' -o -name '*.svelte' -o -name '*.html' -o -name '*.css' \) 2>/dev/null)"; done
    if [ -z "$FILES" ]; then FILES=$(find "$TARGET" -maxdepth 1 -type f \( -name '*.html' -o -name '*.css' -o -name '*.js' \) 2>/dev/null); fi
    for f in $FILES; do scan_file "$f"; done
    typecheck "$TARGET"
  fi
fi
if [ -n "$VIOLATIONS" ]; then
  report "$VIOLATIONS"
  report "lint-ui: FAIL\n"
  [ "$BLOCKING" -eq 1 ] && exit 2
  exit 1
fi
echo "lint-ui: PASS"
exit 0
