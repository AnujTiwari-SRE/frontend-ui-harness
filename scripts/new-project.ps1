# new-project.ps1 - scaffold a new project (PowerShell twin of new-project.sh).
#   powershell -File scripts/new-project.ps1 -Stack <html|react|nextjs|tanstack-start|expo> -Dir <target-path> [-Name <project-name>] [-Agent <auto|muse|claude|codex|gemini|cursor|windsurf|vscode|zed|chat|all>] [-Install]
# Same behaviour, flags and exit codes as the .sh version. Paths use Join-Path / $PSScriptRoot only.
#
# Security (mirror of new-project.sh): -Name must be an npm slug; symlink/
# junction (reparse point) components are refused in source and destination
# paths and nothing is written through a link; package.json/app.json are
# edited with a JSON parser, never regex replace; dependencies are NOT
# installed by default (the command is printed) - -Install opts in with
# `bun install --ignore-scripts`. UNTESTED on Windows (no pwsh in the
# authoring environment).
param(
  [Parameter(Mandatory = $true)][string]$Stack,
  [Parameter(Mandatory = $true)][string]$Dir,
  [string]$Name = "lovable-harness-app",
  [string]$Agent = "auto",
  [string]$Theme = "",
  [switch]$Install
)
$ErrorActionPreference = "Stop"
$Kit = (Resolve-Path (Split-Path $PSScriptRoot -Parent)).Path
$srcRel = switch ($Stack) {
  "html" { "stacks/01-html-css-js" }
  "react" { "stacks/02-react-vite-tailwind-shadcn" }
  "nextjs" { "stacks/03-nextjs" }
  "tanstack-start" { "stacks/11-tanstack-start" }
  "expo" { "stacks/09-react-native-expo" }
  default { [Console]::Error.WriteLine("Usage: new-project.ps1 -Stack <html|react|nextjs|tanstack-start|expo> -Dir <target-path> [-Name <name>] [-Agent <agent>] [-Install]"); exit 2 }
}
# npm slug, validated before any write (mirror of new-project.sh).
if ($Name -notmatch '^[a-z0-9]+([-._][a-z0-9]+)*$' -or $Name.Length -gt 214 -or $Name -in @("node_modules", "favicon.ico")) {
  [Console]::Error.WriteLine("new-project: -Name must be an npm slug (lowercase letters/digits joined by - . _), got: $Name"); exit 2
}
$Src = Join-Path $Kit $srcRel

# --- link-refusing path helpers (mirror of install-kit.ps1) ------------------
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
    [Console]::Error.WriteLine("new-project: refusing symlink/junction component in $Label path: $script:LinkComponent (pass a real path; links are never followed)")
    exit 2
  }
}
function Ensure-Dir([string]$Path) {
  Assert-NoLinkComponents $Path "destination"
  New-Item -ItemType Directory -Force -Path $Path | Out-Null
  Assert-NoLinkComponents $Path "destination"
  if (-not (Test-Path -LiteralPath $Path -PathType Container)) { [Console]::Error.WriteLine("new-project: destination is not a directory: $Path"); exit 2 }
}
function Assert-Source([string]$Path) {
  Assert-NoLinkComponents $Path "source"
  if (-not (Test-Path -LiteralPath $Path)) { [Console]::Error.WriteLine("new-project: source missing: $Path"); exit 2 }
}
function Safe-CopyFile([string]$SrcFile, [string]$DestFile) {
  Assert-Source $SrcFile
  Ensure-Dir (Split-Path $DestFile -Parent)
  if (Test-Reparse $DestFile) { [Console]::Error.WriteLine("new-project: refusing symlink/junction destination: $DestFile"); exit 2 }
  Copy-Item -LiteralPath $SrcFile -Destination $DestFile -Force
}
function Safe-CopyToDir([string]$SrcFile, [string]$DestDir) {
  Ensure-Dir $DestDir
  Safe-CopyFile $SrcFile (Join-Path $DestDir (Split-Path $SrcFile -Leaf))
}
function Safe-CopyTree([string]$SrcDir, [string]$DestDir, [string[]]$Exclude = @()) {
  Assert-Source $SrcDir
  $link = Get-ChildItem -LiteralPath $SrcDir -Recurse -Force -ErrorAction SilentlyContinue |
    Where-Object { $_.Attributes -band [System.IO.FileAttributes]::ReparsePoint } | Select-Object -First 1
  if ($link) { [Console]::Error.WriteLine("new-project: refusing symlink/junction in source tree: $($link.FullName)"); exit 2 }
  Ensure-Dir $DestDir
  Get-ChildItem -LiteralPath $SrcDir -Recurse -Force -Directory -ErrorAction SilentlyContinue | ForEach-Object {
    $rel = $_.FullName.Substring($SrcDir.Length + 1)
    $parts = $rel -split '[\\/]'
    if ($parts | Where-Object { $Exclude -contains $_ }) { return }
    Ensure-Dir (Join-Path $DestDir $rel)
  }
  Get-ChildItem -LiteralPath $SrcDir -Recurse -Force -File -ErrorAction SilentlyContinue | ForEach-Object {
    $rel = $_.FullName.Substring($SrcDir.Length + 1)
    $parts = $rel -split '[\\/]'
    if ($parts | Where-Object { $Exclude -contains $_ }) { return }
    $dest = Join-Path $DestDir $rel
    Ensure-Dir (Split-Path $dest -Parent)
    if (Test-Reparse $dest) { [Console]::Error.WriteLine("new-project: refusing symlink/junction destination: $dest"); exit 2 }
    Copy-Item -LiteralPath $_.FullName -Destination $dest -Force
  }
}

# Preflight before any write.
Assert-NoLinkComponents $Kit "source"
Assert-Source $Src
Assert-NoLinkComponents $Dir "destination"
if ((Test-Path -LiteralPath $Dir) -and -not (Test-Path -LiteralPath $Dir -PathType Container)) {
  [Console]::Error.WriteLine("new-project: -Dir exists and is not a directory: $Dir"); exit 2
}
Ensure-Dir $Dir
# copy starter, excluding node_modules / .next / dist at any depth
Safe-CopyTree $Src $Dir @("node_modules", ".next", "dist")
Safe-CopyFile (Join-Path $Kit "core/tokens.css") (Join-Path $Dir "tokens.css")
Safe-CopyFile (Join-Path $Kit "core/DESIGN.md") (Join-Path $Dir "DESIGN.md")
Ensure-Dir (Join-Path $Dir ".claude/agents"); Ensure-Dir (Join-Path $Dir "scripts")
Ensure-Dir (Join-Path $Dir "verification"); Ensure-Dir (Join-Path $Dir "prompts")
& (Get-Process -Id $PID).Path -ExecutionPolicy Bypass -File (Join-Path $Kit "scripts/install-kit.ps1") -Dir $Dir -Agent $Agent
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
Safe-CopyTree (Join-Path $Kit "configs/agents") (Join-Path $Dir ".claude/agents")
Ensure-Dir (Join-Path $Dir "themes")
Get-ChildItem -LiteralPath (Join-Path $Kit "core/themes") -Filter *.css -File | ForEach-Object { Safe-CopyToDir $_.FullName (Join-Path $Dir "themes") }
foreach ($s in @("lint-ui.sh", "lint-ui.ps1", "lint-ui.bat", "stop-gate.sh", "stop-gate.ps1", "install-kit.sh", "install-kit.ps1", "apply-theme.sh", "apply-theme.ps1", "roll-brief.mjs", "learn-from-feedback.mjs", "apply-brief.mjs", "check-palettes.mjs", "coherence.mjs", "compare-variants.mjs", "extract-brand.mjs", "reroll.mjs", "generate-visuals.mjs", "enhance-brief.mjs", "build-catalogue.mjs", "check-catalogue.mjs", "check-component-plan.mjs", "check-contracts.mjs", "check-responsive.mjs", "emit-ai-rules.mjs", "check-contracts.ps1", "emit-ai-rules.ps1")) {
  Safe-CopyToDir (Join-Path $Kit "scripts/$s") (Join-Path $Dir "scripts")
}
foreach ($p in @("architect-prompt.md", "builder-prompt.md", "review-prompt.md")) {
  Safe-CopyToDir (Join-Path $Kit "core/prompts/$p") (Join-Path $Dir "prompts")
}
$stackPrompt = switch ($Stack) {
  "html" { "01-html-css-js" }
  "react" { "02-react-vite" }
  "nextjs" { "03-nextjs" }
  "tanstack-start" { "23-tanstack-start" }
  "expo" { "12-react-native-expo" }
}
Safe-CopyFile (Join-Path $Kit "core/prompts/stacks/$stackPrompt.md") (Join-Path $Dir "prompts/stack-rules.md")
foreach ($v in @("verify.mjs", "playwright.config.ts", "visual-checklist.md")) {
  Safe-CopyToDir (Join-Path $Kit "verification/$v") (Join-Path $Dir "verification")
}
# v18: colour lib, vendored axe (hard a11y gate), Stage 0.5 content packs
Ensure-Dir (Join-Path $Dir "scripts/lib"); Ensure-Dir (Join-Path $Dir "verification/vendor"); Ensure-Dir (Join-Path $Dir "content-packs")
foreach ($s in @("color.mjs", "component-plan.mjs", "palette-character.mjs", "composition.mjs", "micro-interactions.mjs", "palette-scoring.mjs", "parallax-plan.mjs", "safe-path.mjs")) {
  Safe-CopyToDir (Join-Path $Kit "scripts/lib/$s") (Join-Path $Dir "scripts/lib")
}
Safe-CopyToDir (Join-Path $Kit "verification/vendor/axe.min.js") (Join-Path $Dir "verification/vendor")
Safe-CopyToDir (Join-Path $Kit "verification/vendor/README.md") (Join-Path $Dir "verification/vendor")
Get-ChildItem -LiteralPath (Join-Path $Kit "core/content-packs") -Filter *.md -File | ForEach-Object { Safe-CopyToDir $_.FullName (Join-Path $Dir "content-packs") }
# v20 registries at validator/roll default paths (scripts/../core/...)
Ensure-Dir (Join-Path $Dir "core/components-library")
foreach ($s in @("business-themes.json", "font-pairings.json", "palette-characters.json", "concepts.json")) {
  Safe-CopyToDir (Join-Path $Kit "core/$s") (Join-Path $Dir "core")
}
Safe-CopyToDir (Join-Path $Kit "core/components-library/catalogue.json") (Join-Path $Dir "core/components-library")
# Project name via a JSON parser (never regex replace on JSON).
function Set-JsonName([string]$File, [string]$Kind) {
  if (-not (Test-Path -LiteralPath $File)) { return }
  if (Test-Reparse $File) { [Console]::Error.WriteLine("new-project: refusing symlink/junction destination: $File"); exit 2 }
  $data = Get-Content -Raw -LiteralPath $File | ConvertFrom-Json
  if ($Kind -eq "expo") {
    if (-not $data.expo) { $data | Add-Member -NotePropertyName expo -NotePropertyValue ([pscustomobject]@{}) }
    $data.expo.name = $Name; $data.expo.slug = $Name; $data.expo.scheme = $Name
  } else {
    $data.name = $Name
  }
  ($data | ConvertTo-Json -Depth 100) + "`n" | Set-Content -LiteralPath $File -Encoding UTF8
}
$pkg = Join-Path $Dir "package.json"
Set-JsonName $pkg "package"
if ($Stack -eq "expo") { Set-JsonName (Join-Path $Dir "app.json") "expo" }
# Dependencies: never auto-installed. Print the command; -Install opts in
# with lifecycle scripts disabled.
if ($Stack -ne "html" -and (Test-Path $pkg)) {
  if ($Install) {
    if (Get-Command bun -ErrorAction SilentlyContinue) {
      Push-Location $Dir; bun install --ignore-scripts; Pop-Location
    } else {
      [Console]::Error.WriteLine("new-project: -Install given but bun not found; run manually: cd $Dir; bun install --ignore-scripts"); exit 2
    }
  } else {
    Write-Output "Dependencies not installed (review first, then run): cd $Dir; bun install --ignore-scripts"
  }
}
# Brand theme: apply-theme rewrites the primary tokens (default indigo = shipped tokens).
& (Get-Process -Id $PID).Path -ExecutionPolicy Bypass -File (Join-Path $Dir "scripts/apply-theme.ps1") -Theme $(if ($Theme) { $Theme } elseif ($env:THEME) { $env:THEME } else { "indigo" }) -Dir $Dir
& (Get-Process -Id $PID).Path -ExecutionPolicy Bypass -File (Join-Path $Dir "scripts/lint-ui.ps1") -Target $Dir
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
Write-Output ""
Write-Output "Scaffolded '$Name' ($Stack, agent: $Agent) into $Dir"
Write-Output "Next steps:"
Write-Output "  1. Architect pass first: fill the project choices in DESIGN.md (see core/prompts/architect-prompt.md in the kit)."
if ($Stack -eq "html") { Write-Output "  2. Serve it: cd $Dir; python -m http.server 5173" } else { Write-Output "  2. Install + start: cd $Dir; bun install --ignore-scripts; bun run dev" }
Write-Output "  3. Verify: cd $Dir; node verification/verify.mjs --url http://localhost:5173"
exit 0
