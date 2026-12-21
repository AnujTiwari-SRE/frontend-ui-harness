#!/bin/bash
# install-kit.sh — install the harness adapters into an EXISTING project.
#   bash scripts/install-kit.sh --dir <project> [--agent auto|muse|claude|codex|gemini|cursor|windsurf|vscode|zed|chat|all]
# Copies only pointers and generated entry files: AGENTS.md stays the canonical
# content (copied from core/AGENTS.md), CLAUDE.md/GEMINI.md are copies of it
# (copies, not symlinks, so Windows works without admin rights), short-form
# rules files point back to core/. Skills are copied as-is. Never fails because
# one agent folder is missing — folders are created as needed.
set -u
KIT="$(cd "$(dirname "$0")/.." && pwd)"
DIR=""; AGENT="auto"
while [ $# -gt 0 ]; do
  case "$1" in
    --dir) DIR="$2"; shift 2;;
    --agent) AGENT="$2"; shift 2;;
    *) echo "Unknown argument: $1" >&2; exit 2;;
  esac
done
[ -n "$DIR" ] || { echo "--dir is required" >&2; exit 2; }
mkdir -p "$DIR"
if [ "$AGENT" = "auto" ]; then
  if [ -n "${CLAUDECODE:-}" ]; then AGENT="claude";
  elif [ -n "${CODEX_SANDBOX:-}" ] || [ -n "${CODEX_CLI:-}" ]; then AGENT="codex";
  elif [ -n "${GEMINI_CLI:-}" ]; then AGENT="gemini";
  elif [ -n "${CURSOR_CLI:-}" ] || [ -n "${CURSOR_AGENT:-}" ]; then AGENT="cursor";
  else AGENT="all"; fi
  echo "install-kit: auto-detected agent: $AGENT"
fi
HEADER="<!-- Generated from core/AGENTS.md - the canonical source. Edit core/AGENTS.md, then re-run the installer to regenerate this file. -->"
{ echo "$HEADER"; cat "$KIT/core/AGENTS.md"; } > "$DIR/AGENTS.md"
want(){ [ "$AGENT" = "all" ] || [ "$AGENT" = "$1" ]; }
if want claude || want muse; then { echo "$HEADER"; cat "$KIT/core/AGENTS.md"; } > "$DIR/CLAUDE.md"; fi
if want gemini; then { echo "$HEADER"; cat "$KIT/core/AGENTS.md"; } > "$DIR/GEMINI.md"; fi
if want cursor; then mkdir -p "$DIR/.cursor/rules"; cp "$KIT/.cursor/rules/harness.mdc" "$DIR/.cursor/rules/harness.mdc"; cp "$KIT/configs/cursor-mcp.json" "$DIR/.cursor/mcp.json"; fi
if want windsurf; then cp "$KIT/.windsurfrules" "$DIR/.windsurfrules"; fi
if want vscode; then mkdir -p "$DIR/.vscode"; cp "$KIT/.vscode/muse-instructions.md" "$DIR/.vscode/muse-instructions.md"; cp "$KIT/configs/vscode-mcp.json" "$DIR/.vscode/mcp.json"; fi
if want zed; then mkdir -p "$DIR/.zed"; cp "$KIT/.zed/rules.md" "$DIR/.zed/rules.md"; fi
# skills: every agent reads the same SKILL.md format; install to all locations that apply
mkdir -p "$DIR/.agents/skills"; cp -r "$KIT/skills/." "$DIR/.agents/skills/"
mkdir -p "$DIR/references"; cp "$KIT/core/references/"*.md "$DIR/references/" 2>/dev/null || true
# v18: feature scripts + vendored axe + content packs ship into installs
# the same way references do (learned memory below is never overwritten).
mkdir -p "$DIR/scripts/lib" "$DIR/verification/vendor" "$DIR/content-packs"
cp "$KIT/scripts/lint-ui.sh" "$KIT/scripts/lint-ui.ps1" "$KIT/scripts/lint-ui.bat" "$KIT/scripts/stop-gate.sh" "$KIT/scripts/stop-gate.ps1" "$KIT/scripts/install-kit.sh" "$KIT/scripts/install-kit.ps1" "$KIT/scripts/apply-theme.sh" "$KIT/scripts/apply-theme.ps1" "$KIT/scripts/roll-brief.mjs" "$KIT/scripts/learn-from-feedback.mjs" "$KIT/scripts/apply-brief.mjs" "$KIT/scripts/check-palettes.mjs" "$KIT/scripts/coherence.mjs" "$KIT/scripts/compare-variants.mjs" "$KIT/scripts/extract-brand.mjs" "$KIT/scripts/reroll.mjs" "$KIT/scripts/generate-visuals.mjs" "$KIT/scripts/enhance-brief.mjs" "$KIT/scripts/build-catalogue.mjs" "$KIT/scripts/check-catalogue.mjs" "$KIT/scripts/check-component-plan.mjs" "$KIT/scripts/check-micro-interactions.mjs" "$KIT/scripts/check-contracts.mjs" "$KIT/scripts/emit-ai-rules.mjs" "$KIT/scripts/check-contracts.ps1" "$KIT/scripts/emit-ai-rules.ps1" "$DIR/scripts/" 2>/dev/null || true
cp "$KIT/scripts/lib/color.mjs" "$KIT/scripts/lib/component-plan.mjs" "$KIT/scripts/lib/palette-character.mjs" "$KIT/scripts/lib/composition.mjs" "$KIT/scripts/lib/micro-interactions.mjs" "$DIR/scripts/lib/" 2>/dev/null || true
cp "$KIT/verification/verify.mjs" "$KIT/verification/playwright.config.ts" "$KIT/verification/visual-checklist.md" "$DIR/verification/" 2>/dev/null || true
cp "$KIT/verification/vendor/axe.min.js" "$KIT/verification/vendor/README.md" "$DIR/verification/vendor/" 2>/dev/null || true
cp "$KIT/core/content-packs/"*.md "$DIR/content-packs/" 2>/dev/null || true
# v20 registries at validator/roll default paths (scripts/../core/...)
mkdir -p "$DIR/core/components-library"
cp "$KIT/core/business-themes.json" "$KIT/core/font-pairings.json" "$KIT/core/palette-characters.json" "$KIT/core/concepts.json" "$KIT/core/micro-interactions.json" "$DIR/core/" 2>/dev/null || true
cp "$KIT/core/components-library/catalogue.json" "$DIR/core/components-library/" 2>/dev/null || true
# v13: self-improvement memory seeds land only when absent (learned state belongs to the user)
if [ ! -d "$DIR/memory" ]; then mkdir -p "$DIR/memory"; cp "$KIT/memory/"*.json "$KIT/memory/"*.md "$DIR/memory/" 2>/dev/null || true; fi
# v16: the GLOBAL memory (~/.ui-harness/memory) is the anti-repetition ledger
# shared by EVERY project on this machine; seeded once, only when absent.
GLOBAL_MEM="${UI_HARNESS_MEMORY_DIR:-$HOME/.ui-harness/memory}"
if [ ! -d "$GLOBAL_MEM" ]; then mkdir -p "$GLOBAL_MEM"; cp "$KIT/memory/"*.json "$KIT/memory/"*.md "$GLOBAL_MEM/" 2>/dev/null || true; fi
if want claude || want muse; then mkdir -p "$DIR/.claude/skills"; cp -r "$KIT/skills/." "$DIR/.claude/skills/"; fi
# v10: blueprint library must arrive complete (39 files) wherever skills land.
for BP_DIR in "$DIR/.agents/skills/ui-builder/blueprints" "$DIR/.claude/skills/ui-builder/blueprints"; do
  if [ -d "$BP_DIR" ]; then N=$(ls "$BP_DIR"/*.md 2>/dev/null | wc -l); [ "$N" -eq 39 ] || echo "install-kit: warning: $BP_DIR has $N blueprint files (expected 39)" >&2; fi
done
if want cursor; then mkdir -p "$DIR/.cursor/skills"; cp -r "$KIT/skills/." "$DIR/.cursor/skills/"; fi
if want codex; then mkdir -p "$DIR/.codex/skills"; cp -r "$KIT/skills/." "$DIR/.codex/skills/"; cp "$KIT/configs/codex-config.toml" "$DIR/.codex/config.toml"; fi
if want claude; then mkdir -p "$DIR/.claude"; cp "$KIT/configs/claude-settings.json" "$DIR/.claude/settings.json"; cp "$KIT/configs/mcp.json" "$DIR/.mcp.json"; fi
if want gemini; then mkdir -p "$DIR/.gemini"; cp "$KIT/configs/gemini-settings.json" "$DIR/.gemini/settings.json"; fi
if [ "$AGENT" = "muse" ] || [ "$AGENT" = "all" ]; then
  MUSE_SKILLS="${MUSE_SKILLS_DIR:-$HOME/workspace/custom-skills}"
  mkdir -p "$MUSE_SKILLS" 2>/dev/null && cp -r "$KIT/skills/." "$MUSE_SKILLS/" 2>/dev/null || echo "install-kit: skipped Muse custom-skills (not writable)"
fi
if [ "$AGENT" = "chat" ]; then
  echo "Browser chat AIs: no files to install. Upload these 6 files as Project Knowledge:"
  echo "  core/AGENTS.md, core/DESIGN.md, core/tokens.css, core/components-manifest.md, core/prompts/architect-prompt.md, core/prompts/builder-prompt.md"
fi
echo "install-kit: adapters for agent '$AGENT' installed into $DIR"
exit 0
