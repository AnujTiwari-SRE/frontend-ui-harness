#!/bin/bash
# lint-ui.sh — deterministic UI gate.
#   bash scripts/lint-ui.sh [file-or-dir] [--blocking] [--typecheck]
#   bash scripts/lint-ui.sh --hook-stdin [--blocking] [--typecheck]   (Claude Code PostToolUse)
# Typecheck is OPT-IN (--typecheck) and trusted-target only: it executes the
# target's node_modules/.bin/tsc. Without the flag lint never executes target
# code (no target tsc, never `bun x tsc` / any package fetch).
# Exit: 0 pass/skip · 1 violations (CLI) · 2 violations with --blocking (stderr feeds back to the agent)
set -u
BLOCKING=0; HOOK=0; TYPECHECK=0; TARGET=""
for a in "$@"; do case "$a" in --blocking) BLOCKING=1;; --hook-stdin) HOOK=1;; --typecheck) TYPECHECK=1;; *) TARGET="$a";; esac; done
report(){ if [ "$BLOCKING" -eq 1 ]; then printf '%s' "$1" >&2; else printf '%s' "$1"; fi; }
VIOLATIONS=""
SEO_ROOTS_SEEN=""
WARNINGS=""
NOTE_COUNT=0; TYPECHECK_WARNED=0
excerpt(){ printf '%s' "$1" | cut -c1-240; }
warn(){ [ "$NOTE_COUNT" -ge 1000 ] && return 0; NOTE_COUNT=$((NOTE_COUNT+1)); WARNINGS="${WARNINGS}WARN ${1:0:500}
"; }
note(){ if [ "$NOTE_COUNT" -ge 1000 ]; then return 0; fi; NOTE_COUNT=$((NOTE_COUNT+1)); VIOLATIONS="${VIOLATIONS}${1:0:5000}
"; }
scan_file(){
  local f="$1"
  case "$f" in *tokens.css|*tailwind-v4-theme.css|*tokens.json|*/lib/tokens.ts|*lib/theme/tokens.ts|*node_modules*|*.next*|*dist*|*icons.svg|*sprite*|*.md|*.json|*.lock|*bun.lock*|*package-lock*|*yarn.lock*) return 0;; esac
  case "$f" in *.ts|*.tsx|*.js|*.jsx|*.vue|*.svelte|*.html|*.css) : ;; *) return 0;; esac
  [ -f "$f" ] || return 0
  while IFS= read -r l; do note "$f:${l%%:*}: raw-palette: $(excerpt "${l#*:}" | sed 's/^ *//')"; done < <(grep -nE '(bg|text|border|ring|from|to|via)-(red|blue|green|yellow|purple|indigo|violet|pink|gray|slate|zinc|neutral|stone|amber|emerald|teal|cyan|sky|rose|orange)-[0-9]{2,3}' -- "$f" 2>/dev/null || true)
  while IFS= read -r l; do note "$f:${l%%:*}: raw-colour: $(excerpt "${l#*:}" | sed 's/^ *//')"; done < <(grep -nP '#[0-9a-fA-F]{3,8}(?![0-9a-zA-Z-])|rgba?\(' -- "$f" 2>/dev/null || true)
  while IFS= read -r l; do case "$l" in *hsl\(var*) : ;; *) note "$f:${l%%:*}: raw-colour: $(excerpt "${l#*:}" | sed 's/^ *//')";; esac; done < <(grep -nE 'hsl\(' -- "$f" 2>/dev/null | grep -v 'hsl(var' || true)
  # Inline SVG: UI icons come from Lucide / the sprite (<use>). Artwork marked
  # data-illustration (or a file-level lint-ui-allow-svg) is allowed ONLY with
  # CSS-variable colours - a hardcoded hex/rgb/hsl on an artwork line fails.
  ALLOW_SVG_FILE=0; grep -q 'lint-ui-allow-svg' -- "$f" 2>/dev/null && ALLOW_SVG_FILE=1
  while IFS= read -r l; do
    body="${l#*:}"
    if printf '%s' "$body" | grep -qP '#[0-9a-fA-F]{3,8}(?![0-9a-zA-Z-])|rgba?\(|hsla?\('; then HARD=1; else HARD=0; fi
    case "$body" in
      *"<use"*|*data-illustration*) [ "$HARD" = "1" ] && note "$f:${l%%:*}: illustration-svg-colors: data-illustration artwork must use CSS variables only - no hardcoded hex/rgb/hsl colours";;
      *) if [ "$ALLOW_SVG_FILE" = "1" ]; then [ "$HARD" = "1" ] && note "$f:${l%%:*}: illustration-svg-colors: lint-ui-allow-svg artwork must use CSS variables only - no hardcoded hex/rgb/hsl colours"; else note "$f:${l%%:*}: inline-svg: use Lucide or the sprite (artwork: <svg data-illustration> with var() colours only)"; fi;;
    esac
  done < <(grep -n '<svg' -- "$f" 2>/dev/null || true)
  while IFS= read -r l; do note "$f:${l%%:*}: chart-colour: use var(--chart-*) or var(--*) tokens in chart/SVG props"; done < <(grep -nP '(stroke|fill)=["\x27]#[0-9a-fA-F]{3,8}["\x27]|(stroke|fill)=["\x27]rgba?\(' -- "$f" 2>/dev/null || true)
  while IFS= read -r l; do note "$f:${l%%:*}: transition-all: target a property (transition-colors, transition-transform, transition-opacity, transition-shadow)"; done < <(grep -n 'transition-all' -- "$f" 2>/dev/null || true)
  while IFS= read -r l; do note "$f:${l%%:*}: fixed-attachment: background-attachment: fixed is banned (mobile bug, not parallax) - use the data-parallax engine"; done < <(grep -nE 'background-attachment[[:space:]]*:[[:space:]]*fixed' -- "$f" 2>/dev/null || true)
  while IFS= read -r l; do note "$f:${l%%:*}: layout-transition: transitions must target transform/opacity/colors - never top/left/width/height"; done < <(grep -nE 'transition:[^;}]*\b(top|left|right|bottom|width|height)\b' -- "$f" 2>/dev/null || true)
  # v20.8.0 B2 micro-interaction DEFAULT LAYER (advisory here, gated in
  # check-catalogue for library entries / check-micro-interactions --strict
  # for project code): an interactive file with no transition/motion/spec
  # evidence anywhere has dead-feeling controls. Tag-level scan:
  # node scripts/check-micro-interactions.mjs [--strict] <dir>.
  # Opt-out: lint-ui-allow-micro (record the reason next to it).
  case "$f" in *.tsx|*.jsx|*.html|*.vue|*.svelte|*.astro)
    if ! grep -q 'lint-ui-allow-micro' -- "$f" 2>/dev/null \
      && grep -qE '<(button|input|select|textarea)\b|<a[[:space:]]|onClick|@click|cursor-pointer|role="(button|tab|switch|menuitem)"' -- "$f" 2>/dev/null \
      && ! grep -qE 'transition(-|\[|[[:space:]]|:)|motion\.|animate-|@keyframes|animation[[:space:]]*:|active:scale|whileTap|requestAnimationFrame|data-micro-interaction' -- "$f" 2>/dev/null; then
      warn "$f:1: micro-interaction: interactive element(s) with no transition/press feedback or data-micro-interaction spec reference in file - apply the family spec from core/micro-interactions.json (default layer; docs/MICRO-INTERACTIONS.md; opt-out: lint-ui-allow-micro)"
    fi;;
  esac
  if ! grep -q 'lint-ui-allow-purple' -- "$f" 2>/dev/null; then
    while IFS= read -r l; do note "$f:${l%%:*}: ai-purple-gradient: unrequested purple/violet gradients are banned - pick a curated palette (opt-out: lint-ui-allow-purple when the user asked for purple)"; done < <(grep -niE 'linear-gradient\([^)]*(violet|purple|#7c3aed|#8b5cf6|#a855f7|#9333ea|#6d28d9)' -- "$f" 2>/dev/null || true)
  fi
  # v15: lexical slop WARNING (advisory — never fails the run; the human-craft gate judges context).
  if ! grep -q 'lint-ui-allow-slop' -- "$f" 2>/dev/null; then
    while IFS= read -r l; do warn "$f:${l%%:*}: slop-lexical: possible AI cliche in UI copy — rewrite with a concrete mechanism or drop it (human-craft-and-unslop-gate.md; opt-out: lint-ui-allow-slop)"; done < <(grep -niE '\b(unleash|elevate|seamless|next-gen|next-generation|empower|supercharge|delve|tapestry|testament|revolutionize|cutting-edge|streamline|all-in-one|built for modern teams)\b' -- "$f" 2>/dev/null || true)
  fi
  # v20.3 impeccable/unslop tells (advisory warnings; distilled own-words
  # from frontend-design Apache-2.0 + ai-design-skills MIT): measurable
  # default-cluster residue. Opt-out: lint-ui-allow-slop.
  if ! grep -q 'lint-ui-allow-slop' -- "$f" 2>/dev/null; then
    eyebrow_count=$(grep -cE 'uppercase[^"]*tracking-(wide|widest)|tracking-(wide|widest)[^"]*uppercase' -- "$f" 2>/dev/null || true)
    if [ "${eyebrow_count:-0}" -gt 3 ]; then warn "$f:1: slop-eyebrow-overuse: $eyebrow_count all-caps tracked eyebrows in one file - the default-cluster tell; vary section openings (opt-out: lint-ui-allow-slop)"; fi
    gradtext_count=$(grep -c 'bg-clip-text' -- "$f" 2>/dev/null || true)
    if [ "${gradtext_count:-0}" -gt 1 ]; then warn "$f:1: slop-gradient-text: $gradtext_count gradient-text usages - one orchestrated moment, not every heading (opt-out: lint-ui-allow-slop)"; fi
    while IFS= read -r l; do warn "$f:${l%%:*}: slop-numbered-marker: decorative 01/02/03 section markers are a default tell unless the content is a real sequence (opt-out: lint-ui-allow-slop)"; done < <(grep -nE '>[[:space:]]*0[1-9][[:space:]]*<' -- "$f" 2>/dev/null | head -3 || true)
  fi
  case "$f" in *.css)
    if ! grep -q 'lint-ui-allow-layout-anim' -- "$f"; then
      while IFS= read -r l; do note "$f:${l%%:*}: layout-anim: do not animate width/height/top/left/margin/padding inside @keyframes — use transform/opacity"; done < <(awk '/@keyframes/{k=1} k&&/^[[:space:]]*(width|height|top|left|margin|padding)[[:space:]]*:/{print NR": "$0} k&&/^}/{k=0}' -- "$f" 2>/dev/null || true)
    fi;;
  esac
  while IFS= read -r l; do note "$f:${l%%:*}: placeholder: $(excerpt "${l#*:}" | sed 's/^ *//')"; done < <(grep -nEi 'lorem ipsum|sample text|FIXME|TODO:' -- "$f" 2>/dev/null || true)
  while IFS= read -r l; do note "$f:${l%%:*}: empty-catch: let errors surface"; done < <(grep -nP 'catch\s*(\([^)]*\))?\s*\{\s*\}' -- "$f" 2>/dev/null || true)
  while IFS= read -r l; do note "$f:${l%%:*}: emoji-in-control: use a Lucide icon, not an emoji"; done < <(grep -nP '<(button|a|th|label|h[1-6])[^>]*>[^<]*[\x{1F000}-\x{1FAFF}\x{2600}-\x{27BF}]' -- "$f" 2>/dev/null || true)
  # v5 checks -------------------------------------------------------------
  # v10: raw <select> banned unconditionally in UI markup (Blueprint 13) — custom ARIA listbox instead.
  case "$f" in *.tsx|*.jsx|*.html|*.vue|*.svelte)
    if ! grep -q 'lint-ui-allow-native-select' -- "$f" 2>/dev/null; then
      while IFS= read -r l; do note "$f:${l%%:*}: raw-select: use a custom ARIA listbox (Blueprint 13) or the styled Select primitive, never a raw <select>"; done < <(grep -nP '<select\b' -- "$f" 2>/dev/null || true)
    fi;;
  esac
  # Expo / React Native (stack 09): no DOM, no hover. Files importing
  # react-native must not use DOM elements or hover: variants (touch has
  # no hover; use pressed/active states). Raw hex/palette rules above
  # already apply; lib/tokens.ts is the one raw-colour home.
  case "$f" in *.tsx|*.jsx)
    if grep -q "from 'react-native'\|from \"react-native\"" -- "$f" 2>/dev/null; then
      while IFS= read -r l; do note "$f:${l%%:*}: expo-dom-element: React Native has no DOM - use View/Text/Pressable, not div/span/button/p/a"; done < <(grep -nP '<(div|span|button|p|a|section|main|header|footer)[\s>]' -- "$f" 2>/dev/null || true)
      while IFS= read -r l; do note "$f:${l%%:*}: expo-hover: hover: variants do not exist on touch - use active:/pressed state"; done < <(grep -nE '(^|[\s"\x27])hover:' -- "$f" 2>/dev/null || true)
    fi;;
  esac
  # v11 SEO head contract (ui-seo skill / DESIGN.md): every shipped index.html carries the full head + discovery files
  case "$f" in */index.html|index.html)
    grep -q '<html lang="' -- "$f" || note "$f:1: seo-lang: <html> needs a lang attribute (e.g. lang=\"en\")"
    seo_title=$(sed -n 's/.*<title>\([^<]*\)<\/title>.*/\1/p' -- "$f" | head -1)
    if [ -z "$seo_title" ]; then note "$f:1: seo-title: missing or empty <title>"; elif [ "${#seo_title}" -lt 10 ] || [ "${#seo_title}" -gt 65 ]; then note "$f:1: seo-title: title is ${#seo_title} chars - keep 10-65 so it survives search-result truncation"; fi
    seo_desc=$(sed -n 's/.*<meta name="description" content="\([^"]*\)".*/\1/p' -- "$f" | head -1)
    if [ -z "$seo_desc" ]; then note "$f:1: seo-description: missing meta description"; elif [ "${#seo_desc}" -lt 50 ] || [ "${#seo_desc}" -gt 170 ]; then note "$f:1: seo-description: description is ${#seo_desc} chars - keep 50-170"; fi
    grep -q 'property="og:title"' -- "$f" || note "$f:1: seo-og: missing og:title"
    grep -q 'property="og:description"' -- "$f" || note "$f:1: seo-og: missing og:description"
    grep -q 'property="og:type"' -- "$f" || note "$f:1: seo-og: missing og:type"
    grep -qP 'rel="canonical" href="https://' -- "$f" || note "$f:1: seo-canonical: missing absolute https canonical link"
    if grep -qP 'rel="canonical" href="https://(www\.)?example\.(com|org|net)' -- "$f"; then warn "$f:1: honesty-canonical: canonical still points at the example.com starter placeholder - set the production origin (verify hard-fails this)"; elif grep -qP 'rel="canonical" href="https://[^"/]*\.example(/|")' -- "$f"; then warn "$f:1: honesty-canonical: canonical still points at the your-domain.example starter placeholder - set the production origin before launch"; fi
    grep -q 'application/ld+json' -- "$f" || note "$f:1: seo-jsonld: missing JSON-LD structured data (WebSite + Organization minimum, Blueprint 03)"
    seo_root=$(dirname "$f"); [ -d "$seo_root/public" ] && seo_root="$seo_root/public"
    case " $SEO_ROOTS_SEEN " in *" $seo_root "*) : ;; *)
      SEO_ROOTS_SEEN="$SEO_ROOTS_SEEN $seo_root"
      [ -f "$seo_root/robots.txt" ] || note "$seo_root/robots.txt: seo-robots: missing robots.txt in the static root"
      [ -f "$seo_root/sitemap.xml" ] || note "$seo_root/sitemap.xml: seo-sitemap: missing sitemap.xml in the static root"
      if [ -f "$seo_root/robots.txt" ]; then grep -q '^Sitemap: https://' "$seo_root/robots.txt" || note "$seo_root/robots.txt:1: seo-robots: robots.txt needs a Sitemap: line with the absolute sitemap URL"; fi
      ;; esac
    ;;
  esac
  while IFS= read -r l; do case "$l" in *"-subtle"*|*"-foreground"*|*"/10"*|*"/15"*|*"/20"*) : ;; *) note "$f:${l%%:*}: solid-status-fill: use bg-<status>-subtle + border-<status>-border (or AlertSurface), never a solid status fill on a container";; esac; done < <(grep -nP '<(div|section|article|tr|li|Card)\b[^>]*\bbg-(warning|destructive|success)\b' -- "$f" 2>/dev/null || true)
  while IFS= read -r l; do note "$f:${l%%:*}: cramped-card-padding: cards need p-5 (p-4 minimum on compact tiles) - p-0..p-3 on a Card is banned"; done < <(grep -nP '(<Card\b|<CardHeader\b|<CardContent\b|<CardFooter\b|data-card)[^>]*[\s"]p-[0-3][\s"]' -- "$f" 2>/dev/null || true)
  # v9 anti-slop: placeholder copy + un-tokenized AI gradient cliches
  while IFS= read -r l; do note "$f:${l%%:*}: anti-slop-copy: realistic domain names and microcopy only - no Lorem ipsum / John Doe / Jane Doe / Acme Inc / Acme Corp"; done < <(grep -niE 'lorem ipsum|john doe|jane doe|acme (corp|inc)' -- "$f" 2>/dev/null || true)
  case "$f" in *.tsx|*.jsx|*.html|*.vue|*.svelte)
    while IFS= read -r l; do note "$f:${l%%:*}: anti-slop-gradient: no un-tokenized purple/cyan AI gradients (from-purple-*, via-purple-*, from-indigo-* to-cyan-*) - use token surfaces and subtle tints"; done < <(grep -nE 'from-purple-|via-purple-|from-indigo-[0-9]+[[:space:]]+to-cyan-' -- "$f" 2>/dev/null || true);;
  esac
  # v18 elevation + honesty checks -------------------------------------------
  # Shadows come from the elevation tokens only (shadow-xs/sm/md/lg/xl map to
  # --shadow-* in the theme). Arbitrary shadow-[...] is banned, except a
  # token-coloured ring shadow (shadow-[0_0_0_1px_var(--border)]).
  while IFS= read -r l; do case "$l" in *"var(--"*) case "$l" in *"# "*|*"rgb("*|*"oklch("*|*"hsl("*) note "$f:${l%%:*}: arbitrary-shadow: use an elevation token class (shadow-xs/sm/md/lg/xl) - raw shadow values live in tokens.css only";; *) : ;; esac;; *) note "$f:${l%%:*}: arbitrary-shadow: use an elevation token class (shadow-xs/sm/md/lg/xl) - raw shadow values live in tokens.css only";; esac; done < <(grep -nE '(drop-)?shadow-\[' -- "$f" 2>/dev/null || true)
  while IFS= read -r l; do note "$f:${l%%:*}: arbitrary-shadow: shadow-2xl/shadow-inner are not elevation tokens - use shadow-xs/sm/md/lg/xl (levels 0-4, DESIGN.md)"; done < <(grep -nE 'shadow-(2xl|inner)\b' -- "$f" 2>/dev/null || true)
  case "$f" in *.css)
    while IFS= read -r l; do case "$l" in *"var(--"*) : ;; *) note "$f:${l%%:*}: raw-box-shadow: box-shadow must reference var(--shadow-*) / var(--elevation-*) - raw values live in tokens.css only";; esac; done < <(grep -nE 'box-shadow[[:space:]]*:' -- "$f" 2>/dev/null || true);;
  esac
  # Honesty: bare href="#" placeholder links (counted, warned - verify hard-fails dead anchors)
  bare_hash=$(grep -oE 'href=("#"|'"'"'#'"'"')' -- "$f" 2>/dev/null | wc -l | tr -d ' ')
  if [ "${bare_hash:-0}" -gt 0 ]; then warn "$f:1: honesty-placeholder-link: $bare_hash bare href=\"#\" placeholder link(s) - point at a real route/id or use a button (verify dead-anchor gate)"; fi
  # v7 craft checks ---------------------------------------------------------
  case "$f" in *.tsx|*.jsx|*.html|*.vue|*.svelte)
    while IFS= read -r l; do note "$f:${l%%:*}: viewport-unit: use h-dvh / min-h-dvh, never h-screen / min-h-screen (100vh clips behind mobile browser chrome)"; done < <(grep -nP '(?<![\w-])(min-h-screen|h-screen)(?![\w-])' -- "$f" 2>/dev/null || true);;
  esac
  case "$f" in *.tsx|*.jsx)
    while IFS= read -r l; do note "$f:${l%%:*}: input-text-size: form controls need text-base md:text-sm (16px on mobile prevents iOS focus-zoom), never text-xs"; done < <(grep -nP '<(Input|Textarea|SelectTrigger)\b[^>]*\btext-xs\b' -- "$f" 2>/dev/null || true);;
  esac
  case "$f" in *components/ui/*|*components/golden/*)
    case "$f" in *LandingPage.tsx) : ;;
      *) while IFS= read -r l; do note "$f:${l%%:*}: font-weight-restraint: use font-medium / font-semibold in primitives and goldens (font-bold / font-extrabold is hero-marketing only)"; done < <(grep -nP '\bfont-(bold|extrabold)\b' -- "$f" 2>/dev/null || true);;
    esac;;
  esac
  case "$f" in *.tsx|*.jsx|*.html)
    while IFS= read -r l; do case "$l" in *min-w-0*) : ;; *) note "$f:${l%%:*}: truncate-min-w-0: truncate must be paired with min-w-0 in the same class list, or long text pushes siblings off-screen";; esac; done < <(grep -nP '(^|[\s"])truncate([\s"]|$)' -- "$f" 2>/dev/null || true);;
  esac
}

# v20.6 page-level aggregates (not per file): card-cell / py-16 shell /
# identical text-3xl h2 / eyebrow / bg-surface band counts across PAGE
# files. Thresholds harden when design-brief.json commits a frameless
# composition mode; otherwise advisory warnings.
page_aggregate(){
  local files="$1" brief_mode="" f
  for cand in "$TARGET/design-brief.json" "./design-brief.json"; do
    if [ -f "$cand" ]; then brief_mode=$(grep -oE '"mode"[[:space:]]*:[[:space:]]*"[a-z-]+"' -- "$cand" | head -1 | sed 's/.*: *"//;s/"//'); break; fi
  done
  local card=0 shell=0 h2=0 eyebrow=0 band=0 n
  for f in $files; do
    case "$f" in *App.tsx|*App.jsx|*page.tsx|*page.jsx|*index.html|*main.tsx) : ;; *) continue;; esac
    n=$(grep -oE 'rounded-(xl|lg|2xl)[^"]*border[^"]*bg-card' -- "$f" 2>/dev/null | wc -l); card=$((card+n))
    n=$(grep -oE 'py-16' -- "$f" 2>/dev/null | wc -l); shell=$((shell+n))
    n=$(grep -oE '<h2[^>]*text-3xl' -- "$f" 2>/dev/null | wc -l); h2=$((h2+n))
    n=$(grep -oE 'uppercase[^"]*tracking-(wide|widest)' -- "$f" 2>/dev/null | wc -l); eyebrow=$((eyebrow+n))
    n=$(grep -oE 'bg-surface' -- "$f" 2>/dev/null | wc -l); band=$((band+n))
  done
  local hard=0
  case "$brief_mode" in frameless-editorial|ledger-hairline|monumental-type|product-stage|split-bleed) hard=1;; esac
  agg_check(){ # name count threshold
    if [ "$2" -gt "$3" ]; then
      if [ "$hard" -eq 1 ]; then note "page-aggregate: $1 count $2 above $3 for composition mode $brief_mode - reframe sections frameless/hairline (v20.6 box budget)";
      else warn "page-aggregate: $1 count $2 above $3 - boxes/rhythm monotony risk (v20.6; commit composition in design-brief.json)"; fi
    fi
  }
  agg_check "card-cell" "$card" 6
  agg_check "py-16-shell" "$shell" 3
  agg_check "identical-text-3xl-h2" "$h2" 3
  agg_check "eyebrow" "$eyebrow" 4
  agg_check "bg-surface-band" "$band" 4
}
typecheck(){
  local root="$1"
  [ -f "$root/tsconfig.json" ] || return 0
  if [ "$TYPECHECK" -ne 1 ]; then
    [ "$TYPECHECK_WARNED" -eq 1 ] && return 0; TYPECHECK_WARNED=1
    warn "typecheck: skipped (lint never executes target code by default; re-run with --typecheck only for a target you trust)"
    return 0
  fi
  # Opt-in trusted path only: the target's own tsc, never a fetched one
  # (no `bun x tsc`, no npx). Missing tsc = warn-skip, never a download.
  if [ ! -x "$root/node_modules/.bin/tsc" ]; then
    warn "typecheck: --typecheck given but $root/node_modules/.bin/tsc is missing/not executable - skipped (lint will not fetch tsc)"
    return 0
  fi
  local out; out=$(cd "$root" && ./node_modules/.bin/tsc --noEmit --pretty false 2>&1 | head -n 30 | cut -c1-300)
  [ -n "$out" ] && note "typecheck: ${out:0:4000}"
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
    # v17: the target-level scrollbar gate — a project root stylesheet
    # (tokens.css) must carry the universal thin rounded OKLCH scrollbar
    # layer (Part 1): size token + webkit rules + thumb token.
    TOKCSS=""
    for cand in "$TARGET/tokens.css" "$TARGET/src/tokens.css" "$TARGET/app/tokens.css"; do [ -f "$cand" ] && { TOKCSS="$cand"; break; }; done
    if [ -n "$TOKCSS" ]; then
      grep -q -e '--scrollbar-size' -- "$TOKCSS" || note "$TOKCSS:1: scrollbar-rules: root stylesheet is missing the v17 scrollbar tokens (--scrollbar-size/--scrollbar-thumb) - add the universal scrollbar layer from core/tokens.css"
      grep -q '::-webkit-scrollbar' -- "$TOKCSS" || note "$TOKCSS:1: scrollbar-rules: root stylesheet is missing ::-webkit-scrollbar rules - the thin rounded scrollbar must cover root + every scroll container"
      grep -q -e '--scrollbar-thumb' -- "$TOKCSS" || note "$TOKCSS:1: scrollbar-rules: root stylesheet is missing --scrollbar-thumb (OKLCH token, never a raw value)"
    fi
    FILES=""
    for d in "$TARGET/src" "$TARGET/app" "$TARGET/components" "$TARGET/components-library" "$TARGET/templates" "$TARGET/lib"; do [ -d "$d" ] && FILES="$FILES $(find "$d" -type f \( -name '*.tsx' -o -name '*.ts' -o -name '*.jsx' -o -name '*.js' -o -name '*.vue' -o -name '*.svelte' -o -name '*.html' -o -name '*.css' \) 2>/dev/null)"; done
    if [ -z "$FILES" ]; then FILES=$(find "$TARGET" -maxdepth 1 -type f \( -name '*.html' -o -name '*.css' -o -name '*.js' \) 2>/dev/null); fi
    if [ -f "$TARGET/index.html" ]; then case " $FILES " in *" $TARGET/index.html "*) : ;; *) FILES="$FILES $TARGET/index.html";; esac; fi
    for f in $FILES; do scan_file "$f"; done
    page_aggregate "$FILES"
    # v20 catalogue gate: when a components-library catalogue is present in
    # the target (kit root, core/, or an installed project), run the
    # deterministic check-catalogue gate. Absent catalogue = unchanged
    # behaviour. Node or the gate script missing = warn-skip, never silent.
    CATALOGUE=""; CAT_ROOT=""
    for cand in "$TARGET/core/components-library/catalogue.json" "$TARGET/components-library/catalogue.json"; do
      if [ -f "$cand" ]; then CATALOGUE="$cand"; CAT_ROOT=$(dirname "$(dirname "$cand")"); [ "$(basename "$CAT_ROOT")" = "core" ] && CAT_ROOT=$(dirname "$CAT_ROOT"); break; fi
    done
    # Scaffolded/installed projects ship catalogue.json as a registry only
    # (validator/roll lookup) without the library source tree: gate only
    # when component sources sit beside the index, warn-skip otherwise.
    if [ -n "$CATALOGUE" ] && [ -z "$(find "$(dirname "$CATALOGUE")" -mindepth 2 -type f \( -name '*.tsx' -o -name '*.html' -o -name '*.vue' \) -print -quit 2>/dev/null)" ]; then
      warn "catalogue: $CATALOGUE is a registry-only copy (no library sources beside it) - catalogue gate skipped; run it in the kit"
      CATALOGUE=""
    fi
    if [ -n "$CATALOGUE" ]; then
      SCRIPT_DIR=$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)
      CHECK=""
      for cand in "$SCRIPT_DIR/check-catalogue.mjs"; do [ -f "$cand" ] && { CHECK="$cand"; break; }; done
      if [ -z "$CHECK" ]; then warn "catalogue: $CATALOGUE present but scripts/check-catalogue.mjs not found - catalogue gate skipped"
      elif ! command -v node >/dev/null 2>&1; then warn "catalogue: node not found - catalogue gate skipped (install Node or run node scripts/check-catalogue.mjs elsewhere)"
      else
        CAT_OUT=$(node "$CHECK" --root "$CAT_ROOT" --catalogue "$CATALOGUE" --summary 2>&1); CAT_RC=$?
        printf '%s\n' "$CAT_OUT"
        [ "$CAT_RC" -ne 0 ] && note "catalogue: check-catalogue gate failed (see FAIL lines above)"
      fi
    fi
    # v20.5 contract gate: delegate to scripts/check-contracts.mjs
    # (dynamic classes, unreverted GSAP, Canvas isolation, Spline/R3F
    # fallback, AI_RULES drift; v20.6.1 theme-button default law) —
    # catalogue-gate precedent, no grep twin. Project-shaped targets only
    # (src/app/components, AI_RULES.md, or a root index.html so HTML-stack
    # builds reach the theme gate), so linting the kit tree itself is
    # unchanged. Script or node missing = warn-skip, never silent.
    if [ -d "$TARGET/src" ] || [ -d "$TARGET/app" ] || [ -d "$TARGET/components" ] || [ -f "$TARGET/AI_RULES.md" ] || [ -f "$TARGET/index.html" ]; then
      SCRIPT_DIR=$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)
      CONTRACTS=""
      for cand in "$SCRIPT_DIR/check-contracts.mjs"; do [ -f "$cand" ] && { CONTRACTS="$cand"; break; }; done
      if [ -z "$CONTRACTS" ]; then warn "contracts: project target but scripts/check-contracts.mjs not found - contract gate skipped"
      elif ! command -v node >/dev/null 2>&1; then warn "contracts: node not found - contract gate skipped (install Node or run node scripts/check-contracts.mjs elsewhere)"
      else
        CON_OUT=$(node "$CONTRACTS" "$TARGET" 2>&1); CON_RC=$?
        printf '%s\n' "$CON_OUT"
        [ "$CON_RC" -ne 0 ] && note "contracts: check-contracts gate failed (see violations above)"
      fi
    fi
    # v20.6.1 responsiveness law: delegate to scripts/check-responsive.mjs
    # (viewport/zoom, fixed geometry, 100vw, fluid media, table wrappers,
    # hover-only, touch floor, mobile nav, toggle-on-mobile, parallax
    # guards, brief responsive block) — same project-shaped trigger and
    # warn-skip discipline as the contract gate above.
    if [ -d "$TARGET/src" ] || [ -d "$TARGET/app" ] || [ -d "$TARGET/components" ] || [ -f "$TARGET/index.html" ]; then
      SCRIPT_DIR=$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)
      RESPONSIVE=""
      for cand in "$SCRIPT_DIR/check-responsive.mjs"; do [ -f "$cand" ] && { RESPONSIVE="$cand"; break; }; done
      if [ -z "$RESPONSIVE" ]; then warn "responsive: project target but scripts/check-responsive.mjs not found - responsive gate skipped"
      elif ! command -v node >/dev/null 2>&1; then warn "responsive: node not found - responsive gate skipped (install Node or run node scripts/check-responsive.mjs elsewhere)"
      else
        RESP_OUT=$(node "$RESPONSIVE" "$TARGET" 2>&1); RESP_RC=$?
        printf '%s\n' "$RESP_OUT"
        [ "$RESP_RC" -ne 0 ] && note "responsive: check-responsive gate failed (see violations above)"
      fi
    fi
    typecheck "$TARGET"
  fi
fi
if [ -n "$WARNINGS" ]; then report "$WARNINGS"; fi
if [ -n "$VIOLATIONS" ]; then
  report "$VIOLATIONS"
  report "lint-ui: FAIL
"
  [ "$BLOCKING" -eq 1 ] && exit 2
  exit 1
fi
echo "lint-ui: PASS"
exit 0
