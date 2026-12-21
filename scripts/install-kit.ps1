# install-kit.ps1 - install the harness adapters into an EXISTING project (PowerShell twin of install-kit.sh).
#   powershell -File scripts/install-kit.ps1 -Dir <project> [-Agent auto|muse|claude|codex|gemini|cursor|windsurf|vscode|zed|chat|all]
# Copies only pointers and generated entry files. Never fails because one agent folder is missing.
param(
  [Parameter(Mandatory = $true)][string]$Dir,
  [string]$Agent = "auto"
)
$ErrorActionPreference = "Continue"
$Kit = Split-Path $PSScriptRoot -Parent
New-Item -ItemType Directory -Force -Path $Dir | Out-Null
if ($Agent -eq "auto") {
  if ($env:CLAUDECODE) { $Agent = "claude" }
  elseif ($env:CODEX_SANDBOX -or $env:CODEX_CLI) { $Agent = "codex" }
  elseif ($env:GEMINI_CLI) { $Agent = "gemini" }
  elseif ($env:CURSOR_CLI -or $env:CURSOR_AGENT) { $Agent = "cursor" }
  else { $Agent = "all" }
  Write-Output "install-kit: auto-detected agent: $Agent"
}
function Want([string]$a) { return ($Agent -eq "all" -or $Agent -eq $a) }
$header = "<!-- Generated from core/AGENTS.md - the canonical source. Edit core/AGENTS.md, then re-run the installer to regenerate this file. -->"
$core = Get-Content -Raw (Join-Path $Kit "core/AGENTS.md")
Set-Content -Path (Join-Path $Dir "AGENTS.md") -Value ($header + "`n" + $core) -Encoding UTF8
if ((Want "claude") -or (Want "muse")) { Set-Content -Path (Join-Path $Dir "CLAUDE.md") -Value ($header + "`n" + $core) -Encoding UTF8 }
if (Want "gemini") { Set-Content -Path (Join-Path $Dir "GEMINI.md") -Value ($header + "`n" + $core) -Encoding UTF8 }
if (Want "cursor") {
  New-Item -ItemType Directory -Force -Path (Join-Path $Dir ".cursor/rules") | Out-Null
  Copy-Item (Join-Path $Kit ".cursor/rules/harness.mdc") (Join-Path $Dir ".cursor/rules/harness.mdc") -Force
  Copy-Item (Join-Path $Kit "configs/cursor-mcp.json") (Join-Path $Dir ".cursor/mcp.json") -Force
}
if (Want "windsurf") { Copy-Item (Join-Path $Kit ".windsurfrules") (Join-Path $Dir ".windsurfrules") -Force }
if (Want "vscode") {
  New-Item -ItemType Directory -Force -Path (Join-Path $Dir ".vscode") | Out-Null
  Copy-Item (Join-Path $Kit ".vscode/muse-instructions.md") (Join-Path $Dir ".vscode/muse-instructions.md") -Force
  Copy-Item (Join-Path $Kit "configs/vscode-mcp.json") (Join-Path $Dir ".vscode/mcp.json") -Force
}
if (Want "zed") {
  New-Item -ItemType Directory -Force -Path (Join-Path $Dir ".zed") | Out-Null
  Copy-Item (Join-Path $Kit ".zed/rules.md") (Join-Path $Dir ".zed/rules.md") -Force
}
function Copy-Skills([string]$Dest) {
  New-Item -ItemType Directory -Force -Path $Dest | Out-Null
  Copy-Item (Join-Path $Kit "skills/*") $Dest -Recurse -Force
}
Copy-Skills (Join-Path $Dir ".agents/skills")
if ((Want "claude") -or (Want "muse")) { Copy-Skills (Join-Path $Dir ".claude/skills") }
# v12: design-thinking references land at the project root (canonical source: core/references/)
$RefDest = Join-Path $Dir "references"
New-Item -ItemType Directory -Force -Path $RefDest | Out-Null
Copy-Item (Join-Path $Kit "core/references/*.md") $RefDest -Force
# v18: feature scripts + vendored axe + content packs ship into installs
# the same way references do (learned memory below is never overwritten).
New-Item -ItemType Directory -Force -Path (Join-Path $Dir "scripts/lib"), (Join-Path $Dir "verification/vendor"), (Join-Path $Dir "content-packs") | Out-Null
foreach ($s in @("lint-ui.sh", "lint-ui.ps1", "lint-ui.bat", "stop-gate.sh", "stop-gate.ps1", "install-kit.sh", "install-kit.ps1", "apply-theme.sh", "apply-theme.ps1", "roll-brief.mjs", "learn-from-feedback.mjs", "apply-brief.mjs", "check-palettes.mjs", "coherence.mjs", "compare-variants.mjs", "extract-brand.mjs", "reroll.mjs", "generate-visuals.mjs", "enhance-brief.mjs", "build-catalogue.mjs", "check-catalogue.mjs", "check-component-plan.mjs", "check-micro-interactions.mjs", "check-contracts.mjs", "emit-ai-rules.mjs", "check-contracts.ps1", "emit-ai-rules.ps1")) {
  Copy-Item (Join-Path $Kit "scripts/$s") (Join-Path $Dir "scripts/$s") -Force
}
Copy-Item (Join-Path $Kit "scripts/lib/color.mjs") (Join-Path $Dir "scripts/lib/color.mjs") -Force
Copy-Item (Join-Path $Kit "scripts/lib/component-plan.mjs") (Join-Path $Dir "scripts/lib/component-plan.mjs") -Force
Copy-Item (Join-Path $Kit "scripts/lib/palette-character.mjs") (Join-Path $Dir "scripts/lib/palette-character.mjs") -Force
Copy-Item (Join-Path $Kit "scripts/lib/composition.mjs") (Join-Path $Dir "scripts/lib/composition.mjs") -Force
Copy-Item (Join-Path $Kit "scripts/lib/micro-interactions.mjs") (Join-Path $Dir "scripts/lib/micro-interactions.mjs") -Force
foreach ($v in @("verify.mjs", "playwright.config.ts", "visual-checklist.md")) {
  Copy-Item (Join-Path $Kit "verification/$v") (Join-Path $Dir "verification/$v") -Force
}
Copy-Item (Join-Path $Kit "verification/vendor/axe.min.js") (Join-Path $Dir "verification/vendor/axe.min.js") -Force
Copy-Item (Join-Path $Kit "verification/vendor/README.md") (Join-Path $Dir "verification/vendor/README.md") -Force
Copy-Item (Join-Path $Kit "core/content-packs/*.md") (Join-Path $Dir "content-packs") -Force
# v20 registries at validator/roll default paths (scripts/../core/...)
New-Item -ItemType Directory -Force -Path (Join-Path $Dir "core/components-library") | Out-Null
Copy-Item (Join-Path $Kit "core/business-themes.json") (Join-Path $Dir "core/business-themes.json") -Force
Copy-Item (Join-Path $Kit "core/font-pairings.json") (Join-Path $Dir "core/font-pairings.json") -Force
Copy-Item (Join-Path $Kit "core/palette-characters.json") (Join-Path $Dir "core/palette-characters.json") -Force
Copy-Item (Join-Path $Kit "core/concepts.json") (Join-Path $Dir "core/concepts.json") -Force
Copy-Item (Join-Path $Kit "core/micro-interactions.json") (Join-Path $Dir "core/micro-interactions.json") -Force
Copy-Item (Join-Path $Kit "core/components-library/catalogue.json") (Join-Path $Dir "core/components-library/catalogue.json") -Force
# v13: seed memory only when absent (learned state belongs to the user)
$MemDest = Join-Path $Dir "memory"
if (-not (Test-Path $MemDest)) { New-Item -ItemType Directory -Force -Path $MemDest | Out-Null; Copy-Item (Join-Path $Kit "memory/*") $MemDest -Force }
# v16: seed the GLOBAL memory (~/.ui-harness/memory) once, only when absent —
# the anti-repetition ledger shared by every project on this machine.
$GlobalMem = $env:UI_HARNESS_MEMORY_DIR
if (-not $GlobalMem) { $GlobalMem = Join-Path $HOME ".ui-harness/memory" }
if (-not (Test-Path $GlobalMem)) { New-Item -ItemType Directory -Force -Path $GlobalMem | Out-Null; Copy-Item (Join-Path $Kit "memory/*") $GlobalMem -Force }
# v10: blueprint library must arrive complete (39 files) wherever skills land.
foreach ($bpDir in @((Join-Path $Dir ".agents/skills/ui-builder/blueprints"), (Join-Path $Dir ".claude/skills/ui-builder/blueprints"))) {
  if (Test-Path $bpDir) { $n = (Get-ChildItem $bpDir -Filter *.md).Count; if ($n -ne 39) { Write-Warning "install-kit: $bpDir has $n blueprint files (expected 39)" } }
}
if (Want "cursor") { Copy-Skills (Join-Path $Dir ".cursor/skills") }
if (Want "codex") {
  Copy-Skills (Join-Path $Dir ".codex/skills")
  Copy-Item (Join-Path $Kit "configs/codex-config.toml") (Join-Path $Dir ".codex/config.toml") -Force
}
if (Want "claude") {
  New-Item -ItemType Directory -Force -Path (Join-Path $Dir ".claude") | Out-Null
  Copy-Item (Join-Path $Kit "configs/claude-settings.json") (Join-Path $Dir ".claude/settings.json") -Force
  Copy-Item (Join-Path $Kit "configs/mcp.json") (Join-Path $Dir ".mcp.json") -Force
}
if (Want "gemini") {
  New-Item -ItemType Directory -Force -Path (Join-Path $Dir ".gemini") | Out-Null
  Copy-Item (Join-Path $Kit "configs/gemini-settings.json") (Join-Path $Dir ".gemini/settings.json") -Force
}
if ($Agent -eq "muse" -or $Agent -eq "all") {
  $museSkills = $env:MUSE_SKILLS_DIR
  if (-not $museSkills) { $museSkills = Join-Path $HOME "workspace/custom-skills" }
  try { Copy-Skills $museSkills } catch { Write-Output "install-kit: skipped Muse custom-skills (not writable)" }
}
if ($Agent -eq "chat") {
  Write-Output "Browser chat AIs: no files to install. Upload these 6 files as Project Knowledge:"
  Write-Output "  core/AGENTS.md, core/DESIGN.md, core/tokens.css, core/components-manifest.md, core/prompts/architect-prompt.md, core/prompts/builder-prompt.md"
}
Write-Output "install-kit: adapters for agent '$Agent' installed into $Dir"
exit 0
