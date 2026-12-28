# apply-theme.ps1 -Theme <name> [-Dir <project>] — set a scaffolded project's
# brand primary by rewriting the primary tokens in its tokens.css.
# Themes: indigo (default) | teal | violet | rose | amber.
# Windows PowerShell twin of apply-theme.sh (same flags, same themes).
param([string]$Theme = "indigo", [string]$Dir = ".")
$themes = @{
  indigo = @("oklch(0.54 0.19 258)", "oklch(0.66 0.17 255)")
  teal   = @("oklch(0.55 0.12 185)", "oklch(0.68 0.11 185)")
  violet = @("oklch(0.53 0.20 295)", "oklch(0.66 0.18 295)")
  rose   = @("oklch(0.55 0.19 15)",  "oklch(0.67 0.17 12)")
  amber  = @("oklch(0.60 0.15 70)",  "oklch(0.70 0.14 75)")
}
# Allowlist BEFORE the theme name touches any path (no ../ traversal).
$allowedThemes = @("indigo","teal","violet","rose","amber","vercel-mono","linear-indigo","geist-void","geist-porcelain")
if ($allowedThemes -notcontains $Theme) { Write-Error "apply-theme: unknown theme '$Theme' (indigo|teal|violet|rose|amber|vercel-mono|linear-indigo|geist-void|geist-porcelain)"; exit 2 }
# Prefer the tokens.css the app actually imports (src/ or app/) over the root reference copy.
$css = $null
foreach ($candPath in @((Join-Path $Dir "src/tokens.css"), (Join-Path $Dir "app/tokens.css"))) { if (Test-Path $candPath) { $css = Get-Item $candPath; break } }
if (-not $css) { $css = Get-ChildItem -Path $Dir -Filter tokens.css -Recurse | Where-Object { $_.FullName -notmatch "node_modules" } | Select-Object -First 1 }
# Full presets (core/themes/<name>.css, or <project>/themes/<name>.css) replace tokens.css wholesale.
foreach ($cand in @((Join-Path $Dir "themes/$Theme.css"), (Join-Path $PSScriptRoot "../core/themes/$Theme.css"))) {
  if ((Test-Path $cand) -and $css) {
    if ((Get-Item $cand).Attributes -band [IO.FileAttributes]::ReparsePoint) { Write-Error "apply-theme: refusing symlinked preset"; exit 1 }
    if ($css.Attributes -band [IO.FileAttributes]::ReparsePoint) { Write-Error "apply-theme: refusing symlinked tokens.css"; exit 1 }
    Copy-Item $cand $css.FullName -Force; Write-Output "apply-theme: preset '$Theme' applied to $($css.FullName)"; exit 0
  }
}
if ($css -and ($css.Attributes -band [IO.FileAttributes]::ReparsePoint)) { Write-Error "apply-theme: refusing symlinked tokens.css"; exit 1 }
if (-not $css) { Write-Error "apply-theme: no tokens.css under $Dir"; exit 1 }
$t = Get-Content $css.FullName -Raw
$parts = $t -split [regex]::Escape('.dark,[data-theme="dark"]{'), 2
$head = [regex]::Replace($parts[0], "--primary:oklch\([^)]*\)", "--primary:$($themes[$Theme][0])", 1)
if ($parts.Count -gt 1) { $tail = [regex]::Replace($parts[1], "--primary:oklch\([^)]*\)", "--primary:$($themes[$Theme][1])", 1); $t = $head + '.dark,[data-theme="dark"]{' + $tail } else { $t = $head }
Set-Content -Path $css.FullName -Value $t -NoNewline
Write-Output "apply-theme: primary set in $($css.FullName)"
