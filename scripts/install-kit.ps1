# install-kit.ps1 - install the harness adapters into an EXISTING project (PowerShell twin of install-kit.sh).
#   powershell -File scripts/install-kit.ps1 -Dir <project> [-Agent auto|muse|claude|codex|gemini|cursor|windsurf|vscode|zed|chat|all]
# Copies only pointers and generated entry files. Never fails because one agent folder is missing.
#
# Security (mirror of install-kit.sh): symlink/junction (reparse point)
# components are refused in both source (kit) and destination paths, and no
# file is ever written/copied through a link. A pre-existing link at any
# path this installer would write aborts the install (exit 2) instead of
# following it. UNTESTED on Windows (no pwsh in the authoring environment).
param(
  [Parameter(Mandatory = $true)][string]$Dir,
  [string]$Agent = "auto"
)
$ErrorActionPreference = "Continue"
$Kit = (Resolve-Path (Split-Path $PSScriptRoot -Parent)).Path

# --- link-refusing path helpers ---------------------------------------------
function Test-Reparse([string]$Path) {
  $item = Get-Item -LiteralPath $Path -Force -ErrorAction SilentlyContinue
  return ($null -ne $item -and ($item.Attributes -band [System.IO.FileAttributes]::ReparsePoint))
}
function Test-NoLinkComponents([string]$Path) {
  $root = [System.IO.Path]::GetPathRoot($Path)
  $rest = $Path
  $prefix = "."
  if ($root) { $rest = $Path.Substring($root.Length); $prefix = $root }
  foreach ($part in ($rest -split '[\\/]')) {
    if (-not $part -or $part -eq ".") { continue }
    if ($prefix -eq ".") { $prefix = Join-Path "." $part }
    elseif ($prefix.EndsWith("\") -or $prefix.EndsWith("/")) { $prefix = $prefix + $part }
    else { $prefix = Join-Path $prefix $part }
    if (Test-Reparse $prefix) { $script:LinkComponent = $prefix; return $false }
  }
  return $true
}
function Assert-NoLinkComponents([string]$Path, [string]$Label) {
  if (-not (Test-NoLinkComponents $Path)) {
    Write-Error "install-kit: refusing symlink/junction component in $Label path: $script:LinkComponent (pass a real path; links are never followed)"
    exit 2
  }
}
function Ensure-Dir([string]$Path) {
  Assert-NoLinkComponents $Path "destination"
  New-Item -ItemType Directory -Force -Path $Path | Out-Null
  Assert-NoLinkComponents $Path "destination"
  if (-not (Test-Path -LiteralPath $Path -PathType Container)) { Write-Error "install-kit: destination is not a directory: $Path"; exit 2 }
}
function Assert-Source([string]$Path) {
  Assert-NoLinkComponents $Path "source"
  if (-not (Test-Path -LiteralPath $Path)) { Write-Error "install-kit: source missing: $Path"; exit 2 }
}
function Safe-CopyFile([string]$Src, [string]$DestFile) {
  Assert-Source $Src
  Ensure-Dir (Split-Path $DestFile -Parent)
  if (Test-Reparse $DestFile) { Write-Error "install-kit: refusing symlink/junction destination: $DestFile"; exit 2 }
  Copy-Item -LiteralPath $Src -Destination $DestFile -Force
}
function Safe-CopyToDir([string]$Src, [string]$DestDir) {
  Ensure-Dir $DestDir
  Safe-CopyFile $Src (Join-Path $DestDir (Split-Path $Src -Leaf))
}
function Safe-CopyOptionalToDir([string]$Src, [string]$DestDir) {
  Ensure-Dir $DestDir
  if (-not (Test-Path -LiteralPath $Src) -and -not (Test-Reparse $Src)) { return }
  Safe-CopyFile $Src (Join-Path $DestDir (Split-Path $Src -Leaf))
}
function Safe-CopyTree([string]$SrcDir, [string]$DestDir) {
  Assert-Source $SrcDir
  $link = Get-ChildItem -LiteralPath $SrcDir -Recurse -Force -ErrorAction SilentlyContinue |
    Where-Object { $_.Attributes -band [System.IO.FileAttributes]::ReparsePoint } | Select-Object -First 1
  if ($link) { Write-Error "install-kit: refusing symlink/junction in source tree: $($link.FullName)"; exit 2 }
  Ensure-Dir $DestDir
  Get-ChildItem -LiteralPath $SrcDir -Recurse -Force -Directory -ErrorAction SilentlyContinue | ForEach-Object {
    $rel = $_.FullName.Substring($SrcDir.Length + 1)
    Ensure-Dir (Join-Path $DestDir $rel)
  }
  Get-ChildItem -LiteralPath $SrcDir -Recurse -Force -File -ErrorAction SilentlyContinue | ForEach-Object {
    $rel = $_.FullName.Substring($SrcDir.Length + 1)
    $dest = Join-Path $DestDir $rel
    Ensure-Dir (Split-Path $dest -Parent)
    if (Test-Reparse $dest) { Write-Error "install-kit: refusing symlink/junction destination: $dest"; exit 2 }
    Copy-Item -LiteralPath $_.FullName -Destination $dest -Force
  }
}
function Write-Generated([string]$DestFile, [string]$Content) {
  Ensure-Dir (Split-Path $DestFile -Parent)
  if (Test-Reparse $DestFile) { Write-Error "install-kit: refusing symlink/junction destination: $DestFile"; exit 2 }
  Set-Content -LiteralPath $DestFile -Value $Content -Encoding UTF8
}

# Preflight: kit source root and destination root, before any write.
Assert-NoLinkComponents $Kit "source"
Assert-Source (Join-Path $Kit "core/AGENTS.md")
Assert-NoLinkComponents $Dir "destination"
if ((Test-Path -LiteralPath $Dir) -and -not (Test-Path -LiteralPath $Dir -PathType Container)) {
  Write-Error "install-kit: -Dir exists and is not a directory: $Dir"; exit 2
}
Ensure-Dir $Dir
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
$core = Get-Content -Raw -LiteralPath (Join-Path $Kit "core/AGENTS.md")
Write-Generated (Join-Path $Dir "AGENTS.md") ($header + "`n" + $core)
if ((Want "claude") -or (Want "muse")) { Write-Generated (Join-Path $Dir "CLAUDE.md") ($header + "`n" + $core) }
if (Want "gemini") { Write-Generated (Join-Path $Dir "GEMINI.md") ($header + "`n" + $core) }
if (Want "cursor") {
  Safe-CopyFile (Join-Path $Kit ".cursor/rules/harness.mdc") (Join-Path $Dir ".cursor/rules/harness.mdc")
  Safe-CopyFile (Join-Path $Kit "configs/cursor-mcp.json") (Join-Path $Dir ".cursor/mcp.json")
}
if (Want "windsurf") { Safe-CopyFile (Join-Path $Kit ".windsurfrules") (Join-Path $Dir ".windsurfrules") }
if (Want "vscode") {
  Safe-CopyFile (Join-Path $Kit ".vscode/muse-instructions.md") (Join-Path $Dir ".vscode/muse-instructions.md")
  Safe-CopyFile (Join-Path $Kit "configs/vscode-mcp.json") (Join-Path $Dir ".vscode/mcp.json")
}
if (Want "zed") { Safe-CopyFile (Join-Path $Kit ".zed/rules.md") (Join-Path $Dir ".zed/rules.md") }
Safe-CopyTree (Join-Path $Kit "skills") (Join-Path $Dir ".agents/skills")
if ((Want "claude") -or (Want "muse")) { Safe-CopyTree (Join-Path $Kit "skills") (Join-Path $Dir ".claude/skills") }
# v12: design-thinking references land at the project root (canonical source: core/references/)
$RefDest = Join-Path $Dir "references"
Ensure-Dir $RefDest
Get-ChildItem -LiteralPath (Join-Path $Kit "core/references") -Filter *.md -File | ForEach-Object { Safe-CopyToDir $_.FullName $RefDest }
# v18: feature scripts + vendored axe + content packs ship into installs
# the same way references do (learned memory below is never overwritten).
Ensure-Dir (Join-Path $Dir "scripts/lib"); Ensure-Dir (Join-Path $Dir "verification/vendor"); Ensure-Dir (Join-Path $Dir "content-packs")
foreach ($s in @("lint-ui.sh", "lint-ui.ps1", "lint-ui.bat", "stop-gate.sh", "stop-gate.ps1", "install-kit.sh", "install-kit.ps1", "apply-theme.sh", "apply-theme.ps1", "roll-brief.mjs", "learn-from-feedback.mjs", "apply-brief.mjs", "check-palettes.mjs", "coherence.mjs", "compare-variants.mjs", "extract-brand.mjs", "reroll.mjs", "generate-visuals.mjs", "enhance-brief.mjs", "build-catalogue.mjs", "check-catalogue.mjs", "check-component-plan.mjs", "check-micro-interactions.mjs", "check-responsive.mjs", "check-parallax-layers.mjs", "check-contracts.mjs", "emit-ai-rules.mjs", "check-contracts.ps1", "emit-ai-rules.ps1")) {
  Safe-CopyOptionalToDir (Join-Path $Kit "scripts/$s") (Join-Path $Dir "scripts")
}
foreach ($s in @("color.mjs", "component-plan.mjs", "palette-character.mjs", "composition.mjs", "micro-interactions.mjs", "palette-scoring.mjs", "parallax-plan.mjs", "safe-path.mjs")) {
  Safe-CopyOptionalToDir (Join-Path $Kit "scripts/lib/$s") (Join-Path $Dir "scripts/lib")
}
foreach ($v in @("verify.mjs", "playwright.config.ts", "visual-checklist.md")) {
  Safe-CopyOptionalToDir (Join-Path $Kit "verification/$v") (Join-Path $Dir "verification")
}
Safe-CopyOptionalToDir (Join-Path $Kit "verification/vendor/axe.min.js") (Join-Path $Dir "verification/vendor")
Safe-CopyOptionalToDir (Join-Path $Kit "verification/vendor/README.md") (Join-Path $Dir "verification/vendor")
Get-ChildItem -LiteralPath (Join-Path $Kit "core/content-packs") -Filter *.md -File | ForEach-Object { Safe-CopyToDir $_.FullName (Join-Path $Dir "content-packs") }
# v20 registries at validator/roll default paths (scripts/../core/...)
Ensure-Dir (Join-Path $Dir "core/components-library")
foreach ($s in @("business-themes.json", "font-pairings.json", "palette-characters.json", "concepts.json", "micro-interactions.json")) {
  Safe-CopyOptionalToDir (Join-Path $Kit "core/$s") (Join-Path $Dir "core")
}
Safe-CopyOptionalToDir (Join-Path $Kit "core/components-library/catalogue.json") (Join-Path $Dir "core/components-library")
# v13: seed memory only when absent (learned state belongs to the user)
$MemDest = Join-Path $Dir "memory"
if (Test-Reparse $MemDest) { Write-Error "install-kit: refusing symlink/junction destination: $MemDest"; exit 2 }
if (-not (Test-Path -LiteralPath $MemDest)) {
  Ensure-Dir $MemDest
  Get-ChildItem -LiteralPath (Join-Path $Kit "memory") -File | ForEach-Object { Safe-CopyToDir $_.FullName $MemDest }
}
# v16: seed the GLOBAL memory (~/.ui-harness/memory) once, only when absent.
# Optional destination: a linked path is refused (skipped), never followed.
$GlobalMem = $env:UI_HARNESS_MEMORY_DIR
if (-not $GlobalMem) { $GlobalMem = Join-Path $HOME ".ui-harness/memory" }
if (Test-Reparse $GlobalMem) {
  Write-Warning "install-kit: skipped global memory seed (symlink/junction refused): $GlobalMem"
} elseif (-not (Test-Path -LiteralPath $GlobalMem)) {
  if (Test-NoLinkComponents $GlobalMem) {
    Ensure-Dir $GlobalMem
    Get-ChildItem -LiteralPath (Join-Path $Kit "memory") -File | ForEach-Object { Safe-CopyToDir $_.FullName $GlobalMem }
  } else {
    Write-Warning "install-kit: skipped global memory seed (symlink/junction component refused): $GlobalMem"
  }
}
# v10: blueprint library must arrive complete (41 files) wherever skills land.
foreach ($bpDir in @((Join-Path $Dir ".agents/skills/ui-builder/blueprints"), (Join-Path $Dir ".claude/skills/ui-builder/blueprints"))) {
  if (Test-Path $bpDir) { $n = (Get-ChildItem $bpDir -Filter *.md).Count; if ($n -ne 41) { Write-Warning "install-kit: $bpDir has $n blueprint files (expected 41)" } }
}
if (Want "cursor") { Safe-CopyTree (Join-Path $Kit "skills") (Join-Path $Dir ".cursor/skills") }
if (Want "codex") {
  Safe-CopyTree (Join-Path $Kit "skills") (Join-Path $Dir ".codex/skills")
  Safe-CopyFile (Join-Path $Kit "configs/codex-config.toml") (Join-Path $Dir ".codex/config.toml")
}
if (Want "claude") {
  Safe-CopyFile (Join-Path $Kit "configs/claude-settings.json") (Join-Path $Dir ".claude/settings.json")
  Safe-CopyFile (Join-Path $Kit "configs/mcp.json") (Join-Path $Dir ".mcp.json")
}
if (Want "gemini") {
  Safe-CopyFile (Join-Path $Kit "configs/gemini-settings.json") (Join-Path $Dir ".gemini/settings.json")
}
if ($Agent -eq "muse" -or $Agent -eq "all") {
  $museSkills = $env:MUSE_SKILLS_DIR
  if (-not $museSkills) { $museSkills = Join-Path $HOME "workspace/custom-skills" }
  # Optional destination outside the project: refuse links (skip), never follow.
  if (Test-NoLinkComponents $museSkills) {
    Safe-CopyTree (Join-Path $Kit "skills") $museSkills
  } else {
    Write-Output "install-kit: skipped Muse custom-skills (symlink/junction component refused): $museSkills"
  }
}
if ($Agent -eq "chat") {
  Write-Output "Browser chat AIs: no files to install. Upload these 6 files as Project Knowledge:"
  Write-Output "  core/AGENTS.md, core/DESIGN.md, core/tokens.css, core/components-manifest.md, core/prompts/architect-prompt.md, core/prompts/builder-prompt.md"
}
Write-Output "install-kit: adapters for agent '$Agent' installed into $Dir"
exit 0
