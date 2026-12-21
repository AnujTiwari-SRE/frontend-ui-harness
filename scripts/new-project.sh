#!/bin/bash
# new-project.sh --stack <html|react|nextjs|tanstack-start|expo> --dir <target-path> [--name <project-name>] [--agent <auto|muse|claude|codex|gemini|cursor|windsurf|vscode|zed|chat|all>] [--theme <indigo|teal|violet|rose|amber|vercel-mono|linear-indigo>]
# Agent-agnostic: entry files and skills are installed by scripts/install-kit.sh.
# CLAUDE.md/GEMINI.md are COPIES of AGENTS.md (never symlinks) so Windows works without admin rights.
set -e
KIT="$(cd "$(dirname "$0")/.." && pwd)"
STACK=""; DIR=""; NAME="lovable-harness-app"; AGENT="auto"
while [ $# -gt 0 ]; do
  case "$1" in
    --stack) STACK="$2"; shift 2;;
    --dir) DIR="$2"; shift 2;;
    --name) NAME="$2"; shift 2;;
    --agent) AGENT="$2"; shift 2;;
    --theme) THEME="$2"; shift 2;;
    *) echo "Unknown argument: $1" >&2; exit 2;;
  esac
done
case "$STACK" in
  html) SRC="$KIT/stacks/01-html-css-js";;
  react) SRC="$KIT/stacks/02-react-vite-tailwind-shadcn";;
  nextjs) SRC="$KIT/stacks/03-nextjs";;
  tanstack-start) SRC="$KIT/stacks/11-tanstack-start";;
  expo) SRC="$KIT/stacks/09-react-native-expo";;
  *) echo "Usage: $0 --stack <html|react|nextjs|tanstack-start|expo> --dir <target-path> [--name <project-name>] [--agent <agent>]" >&2; exit 2;;
esac
[ -n "$DIR" ] || { echo "--dir is required" >&2; exit 2; }
mkdir -p "$DIR"
( cd "$SRC" && tar --exclude=node_modules --exclude=.next --exclude=dist -cf - . ) | ( cd "$DIR" && tar --no-same-owner -xf - )
cp "$KIT/core/tokens.css" "$DIR/tokens.css"
cp "$KIT/core/DESIGN.md" "$DIR/DESIGN.md"
mkdir -p "$DIR/.claude/agents" "$DIR/scripts" "$DIR/verification" "$DIR/prompts" "$DIR/themes"
cp "$KIT/core/themes/"*.css "$DIR/themes/" 2>/dev/null || true
bash "$KIT/scripts/install-kit.sh" --dir "$DIR" --agent "$AGENT"
cp -r "$KIT/configs/agents/." "$DIR/.claude/agents/"
cp "$KIT/scripts/lint-ui.sh" "$KIT/scripts/lint-ui.ps1" "$KIT/scripts/lint-ui.bat" "$KIT/scripts/stop-gate.sh" "$KIT/scripts/stop-gate.ps1" "$KIT/scripts/install-kit.sh" "$KIT/scripts/install-kit.ps1" "$KIT/scripts/apply-theme.sh" "$KIT/scripts/apply-theme.ps1" "$KIT/scripts/roll-brief.mjs" "$KIT/scripts/learn-from-feedback.mjs" "$KIT/scripts/apply-brief.mjs" "$KIT/scripts/check-palettes.mjs" "$KIT/scripts/coherence.mjs" "$KIT/scripts/compare-variants.mjs" "$KIT/scripts/extract-brand.mjs" "$KIT/scripts/reroll.mjs" "$KIT/scripts/generate-visuals.mjs" "$KIT/scripts/enhance-brief.mjs" "$KIT/scripts/build-catalogue.mjs" "$KIT/scripts/check-catalogue.mjs" "$KIT/scripts/check-component-plan.mjs" "$KIT/scripts/check-contracts.mjs" "$KIT/scripts/check-responsive.mjs" "$KIT/scripts/emit-ai-rules.mjs" "$KIT/scripts/check-contracts.ps1" "$KIT/scripts/emit-ai-rules.ps1" "$DIR/scripts/"
mkdir -p "$DIR/scripts/lib" "$DIR/verification/vendor" "$DIR/content-packs"
cp "$KIT/scripts/lib/color.mjs" "$KIT/scripts/lib/component-plan.mjs" "$KIT/scripts/lib/palette-character.mjs" "$KIT/scripts/lib/composition.mjs" "$DIR/scripts/lib/"
cp "$KIT/core/content-packs/"*.md "$DIR/content-packs/"
# v20 registries at the paths the validator/roll resolve by default
# (scripts/../core/...): business themes, font pairings, catalogue index.
mkdir -p "$DIR/core/components-library"
cp "$KIT/core/business-themes.json" "$KIT/core/font-pairings.json" "$KIT/core/palette-characters.json" "$KIT/core/concepts.json" "$DIR/core/"
cp "$KIT/core/components-library/catalogue.json" "$DIR/core/components-library/"
cp "$KIT/core/prompts/architect-prompt.md" "$KIT/core/prompts/builder-prompt.md" "$KIT/core/prompts/review-prompt.md" "$DIR/prompts/"
case "$STACK" in
  html) STACKPROMPT="01-html-css-js";;
  react) STACKPROMPT="02-react-vite";;
  nextjs) STACKPROMPT="03-nextjs";;
  tanstack-start) STACKPROMPT="23-tanstack-start";;
  expo) STACKPROMPT="12-react-native-expo";;
esac
cp "$KIT/core/prompts/stacks/$STACKPROMPT.md" "$DIR/prompts/stack-rules.md"
cp "$KIT/verification/verify.mjs" "$KIT/verification/playwright.config.ts" "$KIT/verification/visual-checklist.md" "$DIR/verification/"
cp "$KIT/verification/vendor/axe.min.js" "$KIT/verification/vendor/README.md" "$DIR/verification/vendor/"
chmod +x "$DIR/scripts/lint-ui.sh" "$DIR/scripts/stop-gate.sh" "$DIR/scripts/install-kit.sh" "$DIR/scripts/apply-theme.sh"
# Brand theme: apply-theme rewrites the primary tokens (default indigo = shipped tokens).
bash "$DIR/scripts/apply-theme.sh" --theme "${THEME:-indigo}" --dir "$DIR" || true
if [ -f "$DIR/package.json" ]; then sed -i "s/lovable-harness-app/$NAME/" "$DIR/package.json"; fi
if [ "$STACK" = "expo" ] && [ -f "$DIR/app.json" ]; then sed -i "s/lovable-harness-app/$NAME/g" "$DIR/app.json"; fi
if [ "$STACK" != "html" ] && [ -f "$DIR/package.json" ] && command -v bun >/dev/null 2>&1; then ( cd "$DIR" && bun install ); fi
( cd "$DIR" && bash scripts/lint-ui.sh . )
echo ""
echo "Scaffolded '$NAME' ($STACK, agent: $AGENT) into $DIR"
echo "Next steps:"
echo "  1. Architect pass first: fill the project choices in DESIGN.md (see core/prompts/architect-prompt.md in the kit)."
if [ "$STACK" = "html" ]; then echo "  2. Serve it: cd $DIR && python3 -m http.server 5173";
elif [ "$STACK" = "expo" ]; then echo "  2. Start it: cd $DIR && npx expo start (then i/a or Expo Go / dev build)";
else echo "  2. Start it: cd $DIR && bun run dev"; fi
if [ "$STACK" = "expo" ]; then echo "  3. Verify: cd $DIR && bun run typecheck && npx expo export (bundle proof; device matrix in DEVICE-MATRIX.md)";
else echo "  3. Verify: cd $DIR && node verification/verify.mjs --url http://localhost:5173"; fi
