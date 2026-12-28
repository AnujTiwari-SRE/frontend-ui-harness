#!/usr/bin/env bash
# apply-theme.sh --theme <name> [--dir <project>] — set a scaffolded project's
# brand primary + default mode by rewriting the primary tokens in its
# tokens.css. Themes: indigo (default) | teal | violet | rose | amber.
# macOS / Linux. Windows twin: apply-theme.ps1 (same flags, same themes).
set -u
THEME="indigo"; DIR="."
while [ $# -gt 0 ]; do case "$1" in --theme) THEME="$2"; shift 2;; --dir) DIR="$2"; shift 2;; *) echo "apply-theme: unknown argument $1" >&2; exit 2;; esac; done
# Allowlist BEFORE the theme name touches any path (no ../ traversal into
# arbitrary .css files via --theme ../../etc/whatever).
case "$THEME" in
  indigo|teal|violet|rose|amber|vercel-mono|linear-indigo|geist-void|geist-porcelain) ;;
  *) echo "apply-theme: unknown theme '$THEME' (indigo|teal|violet|rose|amber|vercel-mono|linear-indigo|geist-void|geist-porcelain)" >&2; exit 2;;
esac
# Prefer the tokens.css the app actually imports (src/ or app/) over the root reference copy.
CSS=""
for CAND in "$DIR/src/tokens.css" "$DIR/app/tokens.css"; do [ -f "$CAND" ] && CSS="$CAND" && break; done
[ -n "$CSS" ] || CSS=$(find "$DIR" -name tokens.css -not -path "*/node_modules/*" | head -1)
# Full presets (core/themes/<name>.css, or <project>/themes/<name>.css) replace tokens.css wholesale.
SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
for CAND in "$DIR/themes/$THEME.css" "$SCRIPT_DIR/../core/themes/$THEME.css"; do
  if [ -L "$CAND" ] || [ -L "$CSS" ]; then echo "apply-theme: refusing symlinked preset/tokens.css" >&2; exit 1; fi
  if [ -f "$CAND" ] && [ -n "$CSS" ]; then cp "$CAND" "$CSS"; echo "apply-theme: preset '$THEME' applied to $CSS"; exit 0; fi
done
[ -n "$CSS" ] && [ -L "$CSS" ] && { echo "apply-theme: refusing symlinked tokens.css" >&2; exit 1; }
case "$THEME" in
  indigo) L="oklch(0.54 0.19 258)"; D="oklch(0.66 0.17 255)";;
  teal)   L="oklch(0.55 0.12 185)"; D="oklch(0.68 0.11 185)";;
  violet) L="oklch(0.53 0.20 295)"; D="oklch(0.66 0.18 295)";;
  rose)   L="oklch(0.55 0.19 15)";  D="oklch(0.67 0.17 12)";;
  amber)  L="oklch(0.60 0.15 70)";  D="oklch(0.70 0.14 75)";;
  *) echo "apply-theme: unknown theme '$THEME' (indigo|teal|violet|rose|amber|vercel-mono|linear-indigo|geist-void|geist-porcelain)" >&2; exit 2;;
esac
[ -n "$CSS" ] || { echo "apply-theme: no tokens.css under $DIR" >&2; exit 1; }
python3 - "$CSS" "$L" "$D" << 'PY'
import re, sys
path, light, dark = sys.argv[1], sys.argv[2], sys.argv[3]
t = open(path).read()
head, _, tail = t.partition('.dark,[data-theme="dark"]{')
head = re.sub(r"--primary:oklch\([^)]*\)", "--primary:" + light, head, count=1)
if tail:
    tail = re.sub(r"--primary:oklch\([^)]*\)", "--primary:" + dark, tail, count=1)
    t = head + '.dark,[data-theme="dark"]{' + tail
else:
    t = head
open(path, "w").write(t)
print("apply-theme: primary set in " + path)
PY
