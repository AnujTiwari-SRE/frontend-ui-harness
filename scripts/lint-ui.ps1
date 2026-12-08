# lint-ui.ps1 - deterministic UI gate (PowerShell twin of lint-ui.sh).
#   powershell -File scripts/lint-ui.ps1 [-Target <file-or-dir>] [-Blocking] [-HookStdin]
# Exit: 0 pass/skip - 1 violations - 2 violations with -Blocking (diagnostics on stderr)
param(
  [string]$Target = "",
  [switch]$Blocking,
  [switch]$HookStdin
)
$ErrorActionPreference = "Continue"
$script:Violations = [System.Collections.Generic.List[string]]::new()
$script:HasSelectPrimitive = $false
foreach ($base in @((Get-Location).Path, (Split-Path $PSScriptRoot -Parent))) {
  if (-not $script:HasSelectPrimitive) {
    foreach ($cand in @("components/ui/select.tsx", "src/components/ui/select.tsx")) {
      if (Test-Path (Join-Path $base $cand)) { $script:HasSelectPrimitive = $true; break }
    }
    if (-not $script:HasSelectPrimitive -and (Get-ChildItem -Path (Join-Path $base "stacks") -Recurse -Filter "select.tsx" -ErrorAction SilentlyContinue | Select-Object -First 1)) { $script:HasSelectPrimitive = $true }
  }
}
function Note([string]$m) { $script:Violations.Add($m) }

$SkipPattern = 'tokens\.css|tailwind-v4-theme\.css|tokens\.json|node_modules|\.next|dist|icons\.svg|sprite|\.md$|\.json$|\.lock$|bun\.lock|package-lock|yarn\.lock'
$ExtPattern = '\.(ts|tsx|js|jsx|vue|svelte|html|css)$'
$Palette = '(bg|text|border|ring|from|to|via)-(red|blue|green|yellow|purple|indigo|violet|pink|gray|slate|zinc|neutral|stone|amber|emerald|teal|cyan|sky|rose|orange)-[0-9]{2,3}'
$HexPat = '#[0-9a-fA-F]{3,8}(?![0-9a-zA-Z-])|rgba?\('
$ChartPat = '(stroke|fill)=["'']#[0-9a-fA-F]{3,8}["'']|(stroke|fill)=["'']rgba?\('
$CatchPat = 'catch\s*(\([^)]*\))?\s*\{\s*\}'
$EmojiPat = '<(button|a|th|label|h[1-6])[^>]*>[^<]*([\uD800-\uDBFF][\uDC00-\uDFFF]|[\u2600-\u27BF])'

function Scan-File([string]$f) {
  if ($f -match $SkipPattern) { return }
  if ($f -notmatch $ExtPattern) { return }
  if (-not (Test-Path -LiteralPath $f -PathType Leaf)) { return }
  $lines = @(Get-Content -LiteralPath $f -ErrorAction SilentlyContinue)
  $allowSvg = ($lines -join "`n") -match 'lint-ui-allow-svg'
  $allowLayout = ($lines -join "`n") -match 'lint-ui-allow-layout-anim'
  $inKeyframes = $false
  for ($i = 0; $i -lt $lines.Count; $i++) {
    $line = $lines[$i]; $n = $i + 1
    if ($line -match $Palette) { Note "${f}:${n}: raw-palette: $($line.Trim())" }
    if ($line -match $HexPat) { Note "${f}:${n}: raw-colour: $($line.Trim())" }
    if ($line -match 'hsl\(' -and $line -notmatch 'hsl\(var') { Note "${f}:${n}: raw-colour: $($line.Trim())" }
    if (-not $allowSvg -and $line -match '<svg') { Note "${f}:${n}: inline-svg: use Lucide or the sprite" }
    if ($line -match $ChartPat) { Note "${f}:${n}: chart-colour: use var(--chart-*) or var(--*) tokens in chart/SVG props" }
    if ($line -match 'transition-all') { Note "${f}:${n}: transition-all: target a property (transition-colors, transition-transform, transition-opacity, transition-shadow)" }
    if ($f -match '\.css$' -and -not $allowLayout) {
      if ($line -match '@keyframes') { $inKeyframes = $true }
      elseif ($inKeyframes -and $line -match '^\s*(width|height|top|left|margin|padding)\s*:') { Note "${f}:${n}: layout-anim: do not animate width/height/top/left/margin/padding inside @keyframes - use transform/opacity" }
      elseif ($inKeyframes -and $line -match '^\}') { $inKeyframes = $false }
    }
    if ($line -match '(?i)lorem ipsum|sample text|FIXME|TODO:') { Note "${f}:${n}: placeholder: $($line.Trim())" }
    if ($line -match $CatchPat) { Note "${f}:${n}: empty-catch: let errors surface" }
    if ($line -match $EmojiPat) { Note "${f}:${n}: emoji-in-control: use a Lucide icon, not an emoji" }
    # v5 checks (parity with lint-ui.sh)
    if ($f -match '\.(tsx|jsx)$' -and $line -cmatch '<select\b' -and $script:HasSelectPrimitive) { Note "${f}:${n}: raw-select: use the styled Select primitive (components/ui/select), never a raw <select>" }
    if ($line -match '<(div|section|article|tr|li|Card)\b[^>]*\bbg-(warning|destructive|success)\b' -and $line -notmatch '-subtle|-foreground|/10|/15|/20') { Note "${f}:${n}: solid-status-fill: use bg-<status>-subtle + border-<status>-border (or AlertSurface), never a solid status fill on a container" }
    if ($line -match '(<Card\b|<CardHeader\b|<CardContent\b|<CardFooter\b|data-card)[^>]*[\s""]p-[0-3][\s""]') { Note "${f}:${n}: cramped-card-padding: cards need p-5 (p-4 minimum on compact tiles) - p-0..p-3 on a Card is banned" }
  }
}

function Invoke-Typecheck([string]$Root) {
  $tsconfig = Join-Path $Root "tsconfig.json"
  $tsc = Join-Path $Root "node_modules/.bin/tsc"
  if (-not (Test-Path $tsconfig) -or -not (Test-Path $tsc)) { return }
  $out = (& $tsc --noEmit --pretty false 2>&1 | Select-Object -First 30) -join "`n"
  if ($out) { Note "typecheck: $out" }
}

if ($HookStdin) {
  $payload = [Console]::In.ReadToEnd()
  $file = ""
  try { $file = ($payload | ConvertFrom-Json).tool_input.file_path } catch { $file = "" }
  if (-not $file) { exit 0 }
  Scan-File $file
  if ($file -match '\.(ts|tsx)$') {
    $d = Split-Path $file -Parent
    while ($d -and $d -ne "/" -and $d -ne ".") {
      if (Test-Path (Join-Path $d "tsconfig.json")) { Invoke-Typecheck $d; break }
      $d = Split-Path $d -Parent
    }
    if (Test-Path "./tsconfig.json") { Invoke-Typecheck "." }
  }
} else {
  if (-not $Target) { $Target = "." }
  if (Test-Path -LiteralPath $Target -PathType Leaf) {
    Scan-File $Target
    if ($Target -match '\.(ts|tsx)$' -and (Test-Path "./tsconfig.json")) { Invoke-Typecheck "." }
  } else {
    $files = @()
    foreach ($sub in @("src", "app", "components")) {
      $d = Join-Path $Target $sub
      if (Test-Path $d) { $files += Get-ChildItem -LiteralPath $d -Recurse -File | Where-Object { $_.Name -match $ExtPattern } | ForEach-Object { $_.FullName } }
    }
    if ($files.Count -eq 0) {
      $files = Get-ChildItem -LiteralPath $Target -File | Where-Object { $_.Name -match '\.(html|css|js)$' } | ForEach-Object { $_.FullName }
    }
    foreach ($f in $files) { Scan-File $f }
    Invoke-Typecheck $Target
  }
}

if ($script:Violations.Count -gt 0) {
  $text = ($script:Violations -join "`n") + "`n"
  if ($Blocking) {
    [Console]::Error.Write($text)
    [Console]::Error.Write("lint-ui: FAIL`n")
    exit 2
  }
  Write-Output $text.TrimEnd()
  Write-Output "lint-ui: FAIL"
  exit 1
}
Write-Output "lint-ui: PASS"
exit 0
