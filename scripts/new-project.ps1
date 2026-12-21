# new-project.ps1 - scaffold a new project (PowerShell twin of new-project.sh).
#   powershell -File scripts/new-project.ps1 -Stack <html|react|nextjs|tanstack-start|expo> -Dir <target-path> [-Name <project-name>] [-Agent <auto|muse|claude|codex|gemini|cursor|windsurf|vscode|zed|chat|all>]
# Same behaviour, flags and exit codes as the .sh version. Paths use Join-Path / $PSScriptRoot only.
param(
  [Parameter(Mandatory = $true)][string]$Stack,
  [Parameter(Mandatory = $true)][string]$Dir,
  [string]$Name = "lovable-harness-app",
  [string]$Agent = "auto",
  [string]$Theme = ""
)
$ErrorActionPreference = "Stop"
$Kit = Split-Path $PSScriptRoot -Parent
$srcRel = switch ($Stack) {
  "html" { "stacks/01-html-css-js" }
  "react" { "stacks/02-react-vite-tailwind-shadcn" }
  "nextjs" { "stacks/03-nextjs" }
  "tanstack-start" { "stacks/11-tanstack-start" }
  "expo" { "stacks/09-react-native-expo" }
  default { Write-Error "Usage: new-project.ps1 -Stack <html|react|nextjs|tanstack-start|expo> -Dir <target-path> [-Name <name>] [-Agent <agent>]"; exit 2 }
}
$Src = Join-Path $Kit $srcRel
New-Item -ItemType Directory -Force -Path $Dir | Out-Null
# copy starter, excluding node_modules / .next / dist
Get-ChildItem -LiteralPath $Src -Recurse -File | ForEach-Object {
  $rel = $_.FullName.Substring($Src.Length + 1)
  if ($rel -match '^(node_modules|\.next|dist)[\\/]') { return }
  $dest = Join-Path $Dir $rel
  New-Item -ItemType Directory -Force -Path (Split-Path $dest -Parent) | Out-Null
  Copy-Item $_.FullName $dest -Force
}
Copy-Item (Join-Path $Kit "core/tokens.css") (Join-Path $Dir "tokens.css") -Force
Copy-Item (Join-Path $Kit "core/DESIGN.md") (Join-Path $Dir "DESIGN.md") -Force
New-Item -ItemType Directory -Force -Path (Join-Path $Dir ".claude/agents"), (Join-Path $Dir "scripts"), (Join-Path $Dir "verification"), (Join-Path $Dir "prompts") | Out-Null
& (Get-Process -Id $PID).Path -ExecutionPolicy Bypass -File (Join-Path $Kit "scripts/install-kit.ps1") -Dir $Dir -Agent $Agent
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
Copy-Item (Join-Path $Kit "configs/agents/*") (Join-Path $Dir ".claude/agents") -Recurse -Force
New-Item -ItemType Directory -Force (Join-Path $Dir "themes") | Out-Null
Copy-Item (Join-Path $Kit "core/themes/*.css") (Join-Path $Dir "themes") -Force
foreach ($s in @("lint-ui.sh", "lint-ui.ps1", "lint-ui.bat", "stop-gate.sh", "stop-gate.ps1", "install-kit.sh", "install-kit.ps1", "apply-theme.sh", "apply-theme.ps1", "roll-brief.mjs", "learn-from-feedback.mjs", "apply-brief.mjs", "check-palettes.mjs", "coherence.mjs", "compare-variants.mjs", "extract-brand.mjs", "reroll.mjs", "generate-visuals.mjs", "enhance-brief.mjs", "build-catalogue.mjs", "check-catalogue.mjs", "check-component-plan.mjs", "check-contracts.mjs", "check-responsive.mjs", "emit-ai-rules.mjs", "check-contracts.ps1", "emit-ai-rules.ps1")) {
  Copy-Item (Join-Path $Kit "scripts/$s") (Join-Path $Dir "scripts/$s") -Force
}
foreach ($p in @("architect-prompt.md", "builder-prompt.md", "review-prompt.md")) {
  Copy-Item (Join-Path $Kit "core/prompts/$p") (Join-Path $Dir "prompts/$p") -Force
}
$stackPrompt = switch ($Stack) {
  "html" { "01-html-css-js" }
  "react" { "02-react-vite" }
  "nextjs" { "03-nextjs" }
  "tanstack-start" { "23-tanstack-start" }
  "expo" { "12-react-native-expo" }
}
Copy-Item (Join-Path $Kit "core/prompts/stacks/$stackPrompt.md") (Join-Path $Dir "prompts/stack-rules.md") -Force
foreach ($v in @("verify.mjs", "playwright.config.ts", "visual-checklist.md")) {
  Copy-Item (Join-Path $Kit "verification/$v") (Join-Path $Dir "verification/$v") -Force
}
# v18: colour lib, vendored axe (hard a11y gate), Stage 0.5 content packs
New-Item -ItemType Directory -Force -Path (Join-Path $Dir "scripts/lib"), (Join-Path $Dir "verification/vendor"), (Join-Path $Dir "content-packs") | Out-Null
Copy-Item (Join-Path $Kit "scripts/lib/color.mjs") (Join-Path $Dir "scripts/lib/color.mjs") -Force
Copy-Item (Join-Path $Kit "scripts/lib/component-plan.mjs") (Join-Path $Dir "scripts/lib/component-plan.mjs") -Force
Copy-Item (Join-Path $Kit "scripts/lib/palette-character.mjs") (Join-Path $Dir "scripts/lib/palette-character.mjs") -Force
Copy-Item (Join-Path $Kit "scripts/lib/composition.mjs") (Join-Path $Dir "scripts/lib/composition.mjs") -Force
Copy-Item (Join-Path $Kit "verification/vendor/axe.min.js") (Join-Path $Dir "verification/vendor/axe.min.js") -Force
Copy-Item (Join-Path $Kit "verification/vendor/README.md") (Join-Path $Dir "verification/vendor/README.md") -Force
Copy-Item (Join-Path $Kit "core/content-packs/*.md") (Join-Path $Dir "content-packs") -Force
# v20 registries at validator/roll default paths (scripts/../core/...)
New-Item -ItemType Directory -Force -Path (Join-Path $Dir "core/components-library") | Out-Null
Copy-Item (Join-Path $Kit "core/business-themes.json") (Join-Path $Dir "core/business-themes.json") -Force
Copy-Item (Join-Path $Kit "core/font-pairings.json") (Join-Path $Dir "core/font-pairings.json") -Force
Copy-Item (Join-Path $Kit "core/palette-characters.json") (Join-Path $Dir "core/palette-characters.json") -Force
Copy-Item (Join-Path $Kit "core/concepts.json") (Join-Path $Dir "core/concepts.json") -Force
Copy-Item (Join-Path $Kit "core/components-library/catalogue.json") (Join-Path $Dir "core/components-library/catalogue.json") -Force
$pkg = Join-Path $Dir "package.json"
if (Test-Path $pkg) { (Get-Content -Raw $pkg) -replace "lovable-harness-app", $Name | Set-Content $pkg }
if ($Stack -ne "html" -and (Test-Path $pkg) -and (Get-Command bun -ErrorAction SilentlyContinue)) {
  Push-Location $Dir; bun install; Pop-Location
}
# Brand theme: apply-theme rewrites the primary tokens (default indigo = shipped tokens).
& (Get-Process -Id $PID).Path -ExecutionPolicy Bypass -File (Join-Path $Dir "scripts/apply-theme.ps1") -Theme $(if ($Theme) { $Theme } elseif ($env:THEME) { $env:THEME } else { "indigo" }) -Dir $Dir
& (Get-Process -Id $PID).Path -ExecutionPolicy Bypass -File (Join-Path $Dir "scripts/lint-ui.ps1") -Target $Dir
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
Write-Output ""
Write-Output "Scaffolded '$Name' ($Stack, agent: $Agent) into $Dir"
Write-Output "Next steps:"
Write-Output "  1. Architect pass first: fill the project choices in DESIGN.md (see core/prompts/architect-prompt.md in the kit)."
if ($Stack -eq "html") { Write-Output "  2. Serve it: cd $Dir; python -m http.server 5173" } else { Write-Output "  2. Start it: cd $Dir; bun run dev" }
Write-Output "  3. Verify: cd $Dir; node verification/verify.mjs --url http://localhost:5173"
exit 0
