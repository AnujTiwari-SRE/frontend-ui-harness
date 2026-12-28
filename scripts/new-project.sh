#!/bin/bash
# new-project.sh --stack <html|react|nextjs|tanstack-start|expo> --dir <target-path> [--name <project-name>] [--agent <auto|muse|claude|codex|gemini|cursor|windsurf|vscode|zed|chat|all>] [--theme <indigo|teal|violet|rose|amber|vercel-mono|linear-indigo>] [--install]
# Agent-agnostic: entry files and skills are installed by scripts/install-kit.sh.
# CLAUDE.md/GEMINI.md are COPIES of AGENTS.md (never symlinks) so Windows works without admin rights.
#
# Security:
# - --name must be an npm slug (lowercase, digits, - . _ separators); anything
#   else is rejected before any file is written.
# - Symlink components are refused in source and destination paths; no file
#   is written/copied through a symlink (same rule as install-kit.sh).
# - package.json / app.json are edited with a JSON parser, never sed.
# - Dependencies are NOT installed by default: the install command is printed
#   for review. --install opts in and runs `bun install --ignore-scripts`
#   (dependency lifecycle scripts never run).
set -e
KIT="$(cd "$(dirname "$0")/.." && pwd -P)"
STACK=""; DIR=""; NAME="lovable-harness-app"; AGENT="auto"; THEME=""; INSTALL=0
while [ $# -gt 0 ]; do
  case "$1" in
    --stack) [ $# -ge 2 ] || { echo "--stack needs a value" >&2; exit 2; }; STACK="$2"; shift 2;;
    --dir) [ $# -ge 2 ] || { echo "--dir needs a value" >&2; exit 2; }; DIR="$2"; shift 2;;
    --name) [ $# -ge 2 ] || { echo "--name needs a value" >&2; exit 2; }; NAME="$2"; shift 2;;
    --agent) [ $# -ge 2 ] || { echo "--agent needs a value" >&2; exit 2; }; AGENT="$2"; shift 2;;
    --theme) [ $# -ge 2 ] || { echo "--theme needs a value" >&2; exit 2; }; THEME="$2"; shift 2;;
    --install) INSTALL=1; shift;;
    *) echo "Unknown argument: $1" >&2; exit 2;;
  esac
done
case "$STACK" in
  html) SRC="$KIT/stacks/01-html-css-js";;
  react) SRC="$KIT/stacks/02-react-vite-tailwind-shadcn";;
  nextjs) SRC="$KIT/stacks/03-nextjs";;
  tanstack-start) SRC="$KIT/stacks/11-tanstack-start";;
  expo) SRC="$KIT/stacks/09-react-native-expo";;
  *) echo "Usage: $0 --stack <html|react|nextjs|tanstack-start|expo> --dir <target-path> [--name <project-name>] [--agent <agent>] [--install]" >&2; exit 2;;
esac
[ -n "$DIR" ] || { echo "--dir is required" >&2; exit 2; }
# npm slug: lowercase alphanumerics joined by single - . _ separators.
# Rejects uppercase, spaces, slashes, leading dot/underscore/dash, shell or
# sed metacharacters, and npm-reserved names. Validated before any write.
case "$NAME" in *[!a-z0-9._-]*) echo "new-project: --name contains invalid/control characters" >&2; exit 2;; esac
if ! printf '%s' "$NAME" | grep -Eq '^[a-z0-9]+([-._][a-z0-9]+)*$' || [ "${#NAME}" -gt 214 ]; then
  echo "new-project: --name must be an npm slug (lowercase letters/digits joined by - . _), got: $NAME" >&2; exit 2
fi
case "$NAME" in node_modules|favicon.ico) echo "new-project: --name is reserved by npm: $NAME" >&2; exit 2;; esac

# --- symlink-refusing path helpers (mirror of install-kit.sh) ---------------
assert_no_link_components(){
  local path="$1" label="$2" prefix="" rest part
  case "$path" in /*) prefix="";; *) prefix=".";; esac
  rest="$path"
  while [ -n "$rest" ]; do
    case "$rest" in
      */*) part="${rest%%/*}"; rest="${rest#*/}";;
      *) part="$rest"; rest="";;
    esac
    [ -z "$part" ] || [ "$part" = "." ] && continue
    if [ -z "$prefix" ]; then prefix="/$part"; else prefix="$prefix/$part"; fi
    if [ -L "$prefix" ]; then
      echo "new-project: refusing symlink component in $label path: $prefix (pass a real path; links are never followed)" >&2
      exit 2
    fi
  done
}
ensure_dir(){
  assert_no_link_components "$1" "destination"
  mkdir -p -- "$1" || { echo "new-project: cannot create directory $1" >&2; exit 2; }
  assert_no_link_components "$1" "destination"
  [ -d "$1" ] || { echo "new-project: destination is not a directory: $1" >&2; exit 2; }
}
assert_source(){
  assert_no_link_components "$1" "source"
  [ -e "$1" ] || { echo "new-project: source missing: $1" >&2; exit 2; }
}
safe_cp(){
  local dest_dir="${@: -1}" src dest_file
  ensure_dir "$dest_dir"
  for src in "${@:1:$#-1}"; do
    assert_source "$src"
    [ -f "$src" ] || { echo "new-project: source is not a file: $src" >&2; exit 2; }
    dest_file="$dest_dir/$(basename -- "$src")"
    if [ -L "$dest_file" ]; then echo "new-project: refusing symlink destination: $dest_file" >&2; exit 2; fi
    cp -- "$src" "$dest_file" || { echo "new-project: copy failed: $src -> $dest_file" >&2; exit 2; }
  done
}
safe_cp_optional(){
  local dest_dir="${@: -1}" src dest_file
  ensure_dir "$dest_dir"
  for src in "${@:1:$#-1}"; do
    [ -e "$src" ] || [ -L "$src" ] || continue
    assert_source "$src"
    [ -f "$src" ] || continue
    dest_file="$dest_dir/$(basename -- "$src")"
    if [ -L "$dest_file" ]; then echo "new-project: refusing symlink destination: $dest_file" >&2; exit 2; fi
    cp -- "$src" "$dest_file" || { echo "new-project: copy failed: $src -> $dest_file" >&2; exit 2; }
  done
}
safe_cp_file(){
  assert_source "$1"
  ensure_dir "$(dirname -- "$2")"
  if [ -L "$2" ]; then echo "new-project: refusing symlink destination: $2" >&2; exit 2; fi
  cp -- "$1" "$2" || { echo "new-project: copy failed: $1 -> $2" >&2; exit 2; }
}
# safe_cp_tree <src-dir> <dest-dir> [exclude-names...]: recursive copy with
# symlink refusal on both sides; excluded directory names are skipped at any
# depth (node_modules/.next/dist for stack starters).
safe_cp_tree(){
  local src_dir="$1" dest_dir="$2"; shift 2
  local link entry rel excl skip
  assert_source "$src_dir"
  [ -d "$src_dir" ] || { echo "new-project: source is not a directory: $src_dir" >&2; exit 2; }
  link="$(find "$src_dir" -type l -print -quit 2>/dev/null)"
  if [ -n "$link" ]; then echo "new-project: refusing symlink in source tree: $link" >&2; exit 2; fi
  ensure_dir "$dest_dir"
  while IFS= read -r -d '' entry; do
    rel="${entry#"$src_dir"/}"; skip=0
    for excl in "$@"; do case "/$rel/" in */"$excl"/*) skip=1;; esac; done
    [ "$skip" -eq 1 ] && continue
    ensure_dir "$dest_dir/$rel"
  done < <(find "$src_dir" -mindepth 1 -type d -print0 2>/dev/null)
  while IFS= read -r -d '' entry; do
    rel="${entry#"$src_dir"/}"; skip=0
    for excl in "$@"; do case "/$rel/" in */"$excl"/*) skip=1;; esac; done
    [ "$skip" -eq 1 ] && continue
    if [ -L "$dest_dir/$rel" ]; then echo "new-project: refusing symlink destination: $dest_dir/$rel" >&2; exit 2; fi
    cp -- "$entry" "$dest_dir/$rel" || { echo "new-project: copy failed: $entry" >&2; exit 2; }
  done < <(find "$src_dir" -type f -print0 2>/dev/null)
}

# Preflight before any write.
assert_no_link_components "$KIT" "source"
assert_source "$SRC"
assert_no_link_components "$DIR" "destination"
if [ -e "$DIR" ] && [ ! -d "$DIR" ]; then echo "new-project: --dir exists and is not a directory: $DIR" >&2; exit 2; fi
ensure_dir "$DIR"
safe_cp_tree "$SRC" "$DIR" node_modules .next dist
safe_cp_file "$KIT/core/tokens.css" "$DIR/tokens.css"
safe_cp_file "$KIT/core/DESIGN.md" "$DIR/DESIGN.md"
ensure_dir "$DIR/.claude/agents"; ensure_dir "$DIR/scripts"; ensure_dir "$DIR/verification"; ensure_dir "$DIR/prompts"; ensure_dir "$DIR/themes"
safe_cp_optional "$KIT/core/themes/"*.css "$DIR/themes"
bash "$KIT/scripts/install-kit.sh" --dir "$DIR" --agent "$AGENT"
safe_cp_tree "$KIT/configs/agents" "$DIR/.claude/agents"
safe_cp "$KIT/scripts/lint-ui.sh" "$KIT/scripts/lint-ui.ps1" "$KIT/scripts/lint-ui.bat" "$KIT/scripts/stop-gate.sh" "$KIT/scripts/stop-gate.ps1" "$KIT/scripts/install-kit.sh" "$KIT/scripts/install-kit.ps1" "$KIT/scripts/apply-theme.sh" "$KIT/scripts/apply-theme.ps1" "$KIT/scripts/roll-brief.mjs" "$KIT/scripts/learn-from-feedback.mjs" "$KIT/scripts/apply-brief.mjs" "$KIT/scripts/check-palettes.mjs" "$KIT/scripts/coherence.mjs" "$KIT/scripts/compare-variants.mjs" "$KIT/scripts/extract-brand.mjs" "$KIT/scripts/reroll.mjs" "$KIT/scripts/generate-visuals.mjs" "$KIT/scripts/enhance-brief.mjs" "$KIT/scripts/build-catalogue.mjs" "$KIT/scripts/check-catalogue.mjs" "$KIT/scripts/check-component-plan.mjs" "$KIT/scripts/check-contracts.mjs" "$KIT/scripts/check-responsive.mjs" "$KIT/scripts/emit-ai-rules.mjs" "$KIT/scripts/check-contracts.ps1" "$KIT/scripts/emit-ai-rules.ps1" "$DIR/scripts"
ensure_dir "$DIR/scripts/lib"; ensure_dir "$DIR/verification/vendor"; ensure_dir "$DIR/content-packs"
safe_cp "$KIT/scripts/lib/color.mjs" "$KIT/scripts/lib/component-plan.mjs" "$KIT/scripts/lib/palette-character.mjs" "$KIT/scripts/lib/composition.mjs" "$KIT/scripts/lib/micro-interactions.mjs" "$KIT/scripts/lib/palette-scoring.mjs" "$KIT/scripts/lib/parallax-plan.mjs" "$KIT/scripts/lib/safe-path.mjs" "$DIR/scripts/lib"
safe_cp_optional "$KIT/core/content-packs/"*.md "$DIR/content-packs"
# v20 registries at the paths the validator/roll resolve by default
# (scripts/../core/...): business themes, font pairings, catalogue index.
ensure_dir "$DIR/core/components-library"
safe_cp "$KIT/core/business-themes.json" "$KIT/core/font-pairings.json" "$KIT/core/palette-characters.json" "$KIT/core/concepts.json" "$DIR/core"
safe_cp "$KIT/core/components-library/catalogue.json" "$DIR/core/components-library"
safe_cp "$KIT/core/prompts/architect-prompt.md" "$KIT/core/prompts/builder-prompt.md" "$KIT/core/prompts/review-prompt.md" "$DIR/prompts"
case "$STACK" in
  html) STACKPROMPT="01-html-css-js";;
  react) STACKPROMPT="02-react-vite";;
  nextjs) STACKPROMPT="03-nextjs";;
  tanstack-start) STACKPROMPT="23-tanstack-start";;
  expo) STACKPROMPT="12-react-native-expo";;
esac
safe_cp_file "$KIT/core/prompts/stacks/$STACKPROMPT.md" "$DIR/prompts/stack-rules.md"
safe_cp "$KIT/verification/verify.mjs" "$KIT/verification/playwright.config.ts" "$KIT/verification/visual-checklist.md" "$DIR/verification"
safe_cp "$KIT/verification/vendor/axe.min.js" "$KIT/verification/vendor/README.md" "$DIR/verification/vendor"
chmod +x "$DIR/scripts/lint-ui.sh" "$DIR/scripts/stop-gate.sh" "$DIR/scripts/install-kit.sh" "$DIR/scripts/apply-theme.sh"
# Brand theme: apply-theme rewrites the primary tokens (default indigo = shipped tokens).
bash "$DIR/scripts/apply-theme.sh" --theme "${THEME:-indigo}" --dir "$DIR" || true
# Project name via a JSON parser (never sed/regex on JSON).
set_json_name(){
  local file="$1" kind="$2"
  [ -f "$file" ] || return 0
  assert_no_link_components "$file" "destination"
  if command -v node >/dev/null 2>&1; then
    NAME="$NAME" KIND="$kind" node -e '
      const fs = require("fs");
      const file = process.argv[1];
      const data = JSON.parse(fs.readFileSync(file, "utf8"));
      if (process.env.KIND === "expo") {
        data.expo = data.expo || {};
        data.expo.name = process.env.NAME;
        data.expo.slug = process.env.NAME;
        data.expo.scheme = process.env.NAME;
      } else {
        data.name = process.env.NAME;
      }
      fs.writeFileSync(file, JSON.stringify(data, null, 2) + "\n");
    ' "$file"
  elif command -v python3 >/dev/null 2>&1; then
    NAME="$NAME" KIND="$kind" python3 -c '
import json, os, sys
path = sys.argv[1]
with open(path, encoding="utf-8") as f:
    data = json.load(f)
if os.environ["KIND"] == "expo":
    expo = data.setdefault("expo", {})
    expo["name"] = expo["slug"] = expo["scheme"] = os.environ["NAME"]
else:
    data["name"] = os.environ["NAME"]
with open(path, "w", encoding="utf-8") as f:
    json.dump(data, f, indent=2)
    f.write("\n")
' "$file"
  else
    echo "new-project: node or python3 is required to set the project name in $file (JSON is never edited with sed)" >&2
    exit 2
  fi
}
set_json_name "$DIR/package.json" package
if [ "$STACK" = "expo" ]; then set_json_name "$DIR/app.json" expo; fi
# Dependencies: never auto-installed. Print the command; --install opts in
# with lifecycle scripts disabled.
if [ "$STACK" != "html" ] && [ -f "$DIR/package.json" ]; then
  if [ "$INSTALL" -eq 1 ]; then
    if command -v bun >/dev/null 2>&1; then
      ( cd "$DIR" && bun install --ignore-scripts )
    else
      echo "new-project: --install given but bun not found; run manually: cd $DIR && bun install --ignore-scripts" >&2
      exit 2
    fi
  else
    echo "Dependencies not installed (review first, then run): cd $DIR && bun install --ignore-scripts"
  fi
fi
( cd "$DIR" && bash scripts/lint-ui.sh . )
echo ""
echo "Scaffolded '$NAME' ($STACK, agent: $AGENT) into $DIR"
echo "Next steps:"
echo "  1. Architect pass first: fill the project choices in DESIGN.md (see core/prompts/architect-prompt.md in the kit)."
if [ "$STACK" = "html" ]; then echo "  2. Serve it: cd $DIR && python3 -m http.server 5173";
elif [ "$STACK" = "expo" ]; then echo "  2. Install + start: cd $DIR && bun install --ignore-scripts && npx expo start (then i/a or Expo Go / dev build)";
else echo "  2. Install + start: cd $DIR && bun install --ignore-scripts && bun run dev"; fi
if [ "$STACK" = "expo" ]; then echo "  3. Verify: cd $DIR && bun run typecheck && npx expo export (bundle proof; device matrix in DEVICE-MATRIX.md)";
else echo "  3. Verify: cd $DIR && node verification/verify.mjs --url http://localhost:5173"; fi
