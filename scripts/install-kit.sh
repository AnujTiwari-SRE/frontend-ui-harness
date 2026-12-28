#!/bin/bash
# install-kit.sh — install the harness adapters into an EXISTING project.
#   bash scripts/install-kit.sh --dir <project> [--agent auto|muse|claude|codex|gemini|cursor|windsurf|vscode|zed|chat|all]
# Copies only pointers and generated entry files: AGENTS.md stays the canonical
# content (copied from core/AGENTS.md), CLAUDE.md/GEMINI.md are copies of it
# (copies, not symlinks, so Windows works without admin rights), short-form
# rules files point back to core/. Skills are copied as-is. Never fails because
# one agent folder is missing — folders are created as needed.
#
# Security: symlink components are refused in both source (kit) and
# destination paths, and no file is ever written/copied through a symlink.
# A pre-existing symlink at any path this installer would write aborts the
# install (exit 2) instead of following it. Note: this also refuses a
# destination reached through a symlinked parent (e.g. /tmp on macOS) —
# pass the real path. Checks are pre-write; a local attacker racing the
# installer (TOCTOU) is out of scope.
set -u
KIT="$(cd "$(dirname "$0")/.." && pwd -P)"
DIR=""; AGENT="auto"
while [ $# -gt 0 ]; do
  case "$1" in
    --dir) [ $# -ge 2 ] || { echo "--dir needs a value" >&2; exit 2; }; DIR="$2"; shift 2;;
    --agent) [ $# -ge 2 ] || { echo "--agent needs a value" >&2; exit 2; }; AGENT="$2"; shift 2;;
    *) echo "Unknown argument: $1" >&2; exit 2;;
  esac
done
[ -n "$DIR" ] || { echo "--dir is required" >&2; exit 2; }

# --- symlink-refusing path helpers -----------------------------------------
# assert_no_link_components <path> <label>: every existing component of the
# path (as given) must not be a symlink.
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
      echo "install-kit: refusing symlink component in $label path: $prefix (pass a real path; links are never followed)" >&2
      exit 2
    fi
  done
}
# ensure_dir <path>: create a directory only through non-link components.
ensure_dir(){
  assert_no_link_components "$1" "destination"
  mkdir -p -- "$1" || { echo "install-kit: cannot create directory $1" >&2; exit 2; }
  assert_no_link_components "$1" "destination"
  [ -d "$1" ] || { echo "install-kit: destination is not a directory: $1" >&2; exit 2; }
}
# assert_source <path>: source must exist and have no symlink components.
assert_source(){
  assert_no_link_components "$1" "source"
  [ -e "$1" ] || { echo "install-kit: source missing: $1" >&2; exit 2; }
}
# safe_cp <src...> <dest-dir>: copy files into a directory, refusing links
# on either side. Missing sources are an error (see safe_cp_optional).
safe_cp(){
  local dest_dir="${@: -1}" src dest_file
  ensure_dir "$dest_dir"
  for src in "${@:1:$#-1}"; do
    assert_source "$src"
    [ -f "$src" ] || { echo "install-kit: source is not a file: $src" >&2; exit 2; }
    dest_file="$dest_dir/$(basename -- "$src")"
    if [ -L "$dest_file" ]; then echo "install-kit: refusing symlink destination: $dest_file" >&2; exit 2; fi
    cp -- "$src" "$dest_file" || { echo "install-kit: copy failed: $src -> $dest_file" >&2; exit 2; }
  done
}
# safe_cp_optional: like safe_cp but skips missing sources (glob leftovers).
safe_cp_optional(){
  local dest_dir="${@: -1}" src dest_file
  ensure_dir "$dest_dir"
  for src in "${@:1:$#-1}"; do
    [ -e "$src" ] || [ -L "$src" ] || continue
    assert_source "$src"
    [ -f "$src" ] || continue
    dest_file="$dest_dir/$(basename -- "$src")"
    if [ -L "$dest_file" ]; then echo "install-kit: refusing symlink destination: $dest_file" >&2; exit 2; fi
    cp -- "$src" "$dest_file" || { echo "install-kit: copy failed: $src -> $dest_file" >&2; exit 2; }
  done
}
# safe_cp_file <src> <dest-file>
safe_cp_file(){
  assert_source "$1"
  ensure_dir "$(dirname -- "$2")"
  if [ -L "$2" ]; then echo "install-kit: refusing symlink destination: $2" >&2; exit 2; fi
  cp -- "$1" "$2" || { echo "install-kit: copy failed: $1 -> $2" >&2; exit 2; }
}
# safe_cp_tree <src-dir> <dest-dir>: recursive copy; any symlink anywhere in
# the source tree refuses the whole tree, and every destination file/dir
# component is checked before it is written.
safe_cp_tree(){
  local src_dir="$1" dest_dir="$2" link entry rel
  assert_source "$src_dir"
  [ -d "$src_dir" ] || { echo "install-kit: source is not a directory: $src_dir" >&2; exit 2; }
  link="$(find "$src_dir" -type l -print -quit 2>/dev/null)"
  if [ -n "$link" ]; then
    echo "install-kit: refusing symlink in source tree: $link" >&2; exit 2
  fi
  ensure_dir "$dest_dir"
  while IFS= read -r -d '' entry; do
    rel="${entry#"$src_dir"/}"
    ensure_dir "$dest_dir/$rel"
  done < <(find "$src_dir" -mindepth 1 -type d -print0 2>/dev/null)
  while IFS= read -r -d '' entry; do
    rel="${entry#"$src_dir"/}"
    if [ -L "$dest_dir/$rel" ]; then echo "install-kit: refusing symlink destination: $dest_dir/$rel" >&2; exit 2; fi
    cp -- "$entry" "$dest_dir/$rel" || { echo "install-kit: copy failed: $entry" >&2; exit 2; }
  done < <(find "$src_dir" -type f -print0 2>/dev/null)
}
# write_generated <dest-file> <src-file>: header + canonical content.
write_generated(){
  assert_source "$2"
  ensure_dir "$(dirname -- "$1")"
  if [ -L "$1" ]; then echo "install-kit: refusing symlink destination: $1" >&2; exit 2; fi
  { printf '%s\n' "$HEADER"; cat -- "$2"; } > "$1" || { echo "install-kit: write failed: $1" >&2; exit 2; }
}

# Preflight: kit source root and destination root, before any write.
assert_no_link_components "$KIT" "source"
assert_source "$KIT/core/AGENTS.md"
assert_no_link_components "$DIR" "destination"
if [ -e "$DIR" ] && [ ! -d "$DIR" ]; then echo "install-kit: --dir exists and is not a directory: $DIR" >&2; exit 2; fi
ensure_dir "$DIR"

if [ "$AGENT" = "auto" ]; then
  if [ -n "${CLAUDECODE:-}" ]; then AGENT="claude";
  elif [ -n "${CODEX_SANDBOX:-}" ] || [ -n "${CODEX_CLI:-}" ]; then AGENT="codex";
  elif [ -n "${GEMINI_CLI:-}" ]; then AGENT="gemini";
  elif [ -n "${CURSOR_CLI:-}" ] || [ -n "${CURSOR_AGENT:-}" ]; then AGENT="cursor";
  else AGENT="all"; fi
  echo "install-kit: auto-detected agent: $AGENT"
fi
HEADER="<!-- Generated from core/AGENTS.md - the canonical source. Edit core/AGENTS.md, then re-run the installer to regenerate this file. -->"
want(){ [ "$AGENT" = "all" ] || [ "$AGENT" = "$1" ]; }
write_generated "$DIR/AGENTS.md" "$KIT/core/AGENTS.md"
if want claude || want muse; then write_generated "$DIR/CLAUDE.md" "$KIT/core/AGENTS.md"; fi
if want gemini; then write_generated "$DIR/GEMINI.md" "$KIT/core/AGENTS.md"; fi
if want cursor; then safe_cp_file "$KIT/.cursor/rules/harness.mdc" "$DIR/.cursor/rules/harness.mdc"; safe_cp_file "$KIT/configs/cursor-mcp.json" "$DIR/.cursor/mcp.json"; fi
if want windsurf; then safe_cp_file "$KIT/.windsurfrules" "$DIR/.windsurfrules"; fi
if want vscode; then safe_cp_file "$KIT/.vscode/muse-instructions.md" "$DIR/.vscode/muse-instructions.md"; safe_cp_file "$KIT/configs/vscode-mcp.json" "$DIR/.vscode/mcp.json"; fi
if want zed; then safe_cp_file "$KIT/.zed/rules.md" "$DIR/.zed/rules.md"; fi
# skills: every agent reads the same SKILL.md format; install to all locations that apply
safe_cp_tree "$KIT/skills" "$DIR/.agents/skills"
safe_cp_optional "$KIT/core/references/"*.md "$DIR/references"
# v18: feature scripts + vendored axe + content packs ship into installs
# the same way references do (learned memory below is never overwritten).
ensure_dir "$DIR/scripts/lib"; ensure_dir "$DIR/verification/vendor"; ensure_dir "$DIR/content-packs"
safe_cp_optional "$KIT/scripts/lint-ui.sh" "$KIT/scripts/lint-ui.ps1" "$KIT/scripts/lint-ui.bat" "$KIT/scripts/stop-gate.sh" "$KIT/scripts/stop-gate.ps1" "$KIT/scripts/install-kit.sh" "$KIT/scripts/install-kit.ps1" "$KIT/scripts/apply-theme.sh" "$KIT/scripts/apply-theme.ps1" "$KIT/scripts/roll-brief.mjs" "$KIT/scripts/learn-from-feedback.mjs" "$KIT/scripts/apply-brief.mjs" "$KIT/scripts/check-palettes.mjs" "$KIT/scripts/coherence.mjs" "$KIT/scripts/compare-variants.mjs" "$KIT/scripts/extract-brand.mjs" "$KIT/scripts/reroll.mjs" "$KIT/scripts/generate-visuals.mjs" "$KIT/scripts/enhance-brief.mjs" "$KIT/scripts/build-catalogue.mjs" "$KIT/scripts/check-catalogue.mjs" "$KIT/scripts/check-component-plan.mjs" "$KIT/scripts/check-micro-interactions.mjs" "$KIT/scripts/check-responsive.mjs" "$KIT/scripts/check-parallax-layers.mjs" "$KIT/scripts/check-contracts.mjs" "$KIT/scripts/emit-ai-rules.mjs" "$KIT/scripts/check-contracts.ps1" "$KIT/scripts/emit-ai-rules.ps1" "$DIR/scripts"
safe_cp_optional "$KIT/scripts/lib/color.mjs" "$KIT/scripts/lib/component-plan.mjs" "$KIT/scripts/lib/palette-character.mjs" "$KIT/scripts/lib/composition.mjs" "$KIT/scripts/lib/micro-interactions.mjs" "$KIT/scripts/lib/palette-scoring.mjs" "$KIT/scripts/lib/parallax-plan.mjs" "$KIT/scripts/lib/safe-path.mjs" "$DIR/scripts/lib"
safe_cp_optional "$KIT/verification/verify.mjs" "$KIT/verification/playwright.config.ts" "$KIT/verification/visual-checklist.md" "$DIR/verification"
safe_cp_optional "$KIT/verification/vendor/axe.min.js" "$KIT/verification/vendor/README.md" "$DIR/verification/vendor"
safe_cp_optional "$KIT/core/content-packs/"*.md "$DIR/content-packs"
# v20 registries at validator/roll default paths (scripts/../core/...)
ensure_dir "$DIR/core/components-library"
safe_cp_optional "$KIT/core/business-themes.json" "$KIT/core/font-pairings.json" "$KIT/core/palette-characters.json" "$KIT/core/concepts.json" "$KIT/core/micro-interactions.json" "$DIR/core"
safe_cp_optional "$KIT/core/components-library/catalogue.json" "$DIR/core/components-library"
# v13: self-improvement memory seeds land only when absent (learned state belongs to the user)
if [ -L "$DIR/memory" ]; then echo "install-kit: refusing symlink destination: $DIR/memory" >&2; exit 2; fi
if [ ! -d "$DIR/memory" ]; then ensure_dir "$DIR/memory"; safe_cp_optional "$KIT/memory/"*.json "$KIT/memory/"*.md "$DIR/memory"; fi
# v16: the GLOBAL memory (~/.ui-harness/memory) is the anti-repetition ledger
# shared by EVERY project on this machine; seeded once, only when absent.
# Optional destination: a symlinked path is refused (skipped), never followed.
GLOBAL_MEM="${UI_HARNESS_MEMORY_DIR:-$HOME/.ui-harness/memory}"
if [ -L "$GLOBAL_MEM" ]; then
  echo "install-kit: skipped global memory seed (symlink refused): $GLOBAL_MEM" >&2
elif [ ! -d "$GLOBAL_MEM" ]; then
  # check components without aborting the whole install for this optional seed
  if ( assert_no_link_components "$GLOBAL_MEM" "destination" ) 2>/dev/null; then
    ensure_dir "$GLOBAL_MEM"; safe_cp_optional "$KIT/memory/"*.json "$KIT/memory/"*.md "$GLOBAL_MEM"
  else
    echo "install-kit: skipped global memory seed (symlink component refused): $GLOBAL_MEM" >&2
  fi
fi
if want claude || want muse; then safe_cp_tree "$KIT/skills" "$DIR/.claude/skills"; fi
# v10: blueprint library must arrive complete (41 files) wherever skills land.
for BP_DIR in "$DIR/.agents/skills/ui-builder/blueprints" "$DIR/.claude/skills/ui-builder/blueprints"; do
  if [ -d "$BP_DIR" ]; then N=$(ls "$BP_DIR"/*.md 2>/dev/null | wc -l); [ "$N" -eq 41 ] || echo "install-kit: warning: $BP_DIR has $N blueprint files (expected 41)" >&2; fi
done
if want cursor; then safe_cp_tree "$KIT/skills" "$DIR/.cursor/skills"; fi
if want codex; then safe_cp_tree "$KIT/skills" "$DIR/.codex/skills"; safe_cp_file "$KIT/configs/codex-config.toml" "$DIR/.codex/config.toml"; fi
if want claude; then safe_cp_file "$KIT/configs/claude-settings.json" "$DIR/.claude/settings.json"; safe_cp_file "$KIT/configs/mcp.json" "$DIR/.mcp.json"; fi
if want gemini; then safe_cp_file "$KIT/configs/gemini-settings.json" "$DIR/.gemini/settings.json"; fi
if [ "$AGENT" = "muse" ] || [ "$AGENT" = "all" ]; then
  MUSE_SKILLS="${MUSE_SKILLS_DIR:-$HOME/workspace/custom-skills}"
  # Optional destination outside the project: refuse links (skip), never follow.
  if ( assert_no_link_components "$MUSE_SKILLS" "destination" ) 2>/dev/null; then
    safe_cp_tree "$KIT/skills" "$MUSE_SKILLS"
  else
    echo "install-kit: skipped Muse custom-skills (symlink component refused): $MUSE_SKILLS"
  fi
fi
if [ "$AGENT" = "chat" ]; then
  echo "Browser chat AIs: no files to install. Upload these 6 files as Project Knowledge:"
  echo "  core/AGENTS.md, core/DESIGN.md, core/tokens.css, core/components-manifest.md, core/prompts/architect-prompt.md, core/prompts/builder-prompt.md"
fi
echo "install-kit: adapters for agent '$AGENT' installed into $DIR"
exit 0
