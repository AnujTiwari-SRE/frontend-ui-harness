# lint-ui.ps1 - deterministic UI gate (PowerShell twin of lint-ui.sh).
#   powershell -File scripts/lint-ui.ps1 [-Target <file-or-dir>] [-Blocking] [-HookStdin] [-Typecheck]
# Typecheck is OPT-IN (-Typecheck) and trusted-target only: it executes the
# target's node_modules/.bin/tsc.cmd. Without the switch lint never executes
# target code (no target tsc, never a fetched tsc). UNTESTED on Windows
# (no pwsh in the authoring environment) - mirrors lint-ui.sh.
# Exit: 0 pass/skip - 1 violations - 2 violations with -Blocking (diagnostics on stderr)
param(
  [string]$Target = "",
  [switch]$Blocking,
[switch]$HookStdin,
  [switch]$Typecheck
)
$ErrorActionPreference = "Continue"
$script:Violations = [System.Collections.Generic.List[string]]::new()
$script:SeoRootsSeen = [System.Collections.Generic.List[string]]::new()
$script:HasSelectPrimitive = $false
foreach ($base in @((Get-Location).Path, (Split-Path $PSScriptRoot -Parent))) {
  if (-not $script:HasSelectPrimitive) {
    foreach ($cand in @("components/ui/select.tsx", "src/components/ui/select.tsx")) {
      if (Test-Path (Join-Path $base $cand)) { $script:HasSelectPrimitive = $true; break }
    }
    if (-not $script:HasSelectPrimitive -and (Get-ChildItem -Path (Join-Path $base "stacks") -Recurse -Filter "select.tsx" -ErrorAction SilentlyContinue | Select-Object -First 1)) { $script:HasSelectPrimitive = $true }
  }
}
function Cap-Text([string]$m, [int]$max) { if ($m.Length -gt $max) { return $m.Substring(0, $max) }; return $m }
$script:NoteCount = 0
function Note([string]$m) { if ($script:NoteCount -ge 1000) { return }; $script:NoteCount++; $script:Violations.Add((Cap-Text $m 5000)) }
$script:Warnings = [System.Collections.Generic.List[string]]::new()
function Warn([string]$m) { if ($script:NoteCount -ge 1000) { return }; $script:NoteCount++; $script:Warnings.Add("WARN " + (Cap-Text $m 500)) }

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
  $script:AllowNativeSelect = ($lines -join "`n") -match 'lint-ui-allow-native-select'
  $allowLayout = ($lines -join "`n") -match 'lint-ui-allow-layout-anim'
  $allowPurple = ($lines -join "`n") -match 'lint-ui-allow-purple'
  $allowSlop = ($lines -join "`n") -match 'lint-ui-allow-slop'
  # v20.8.0 B2 micro-interaction DEFAULT LAYER (advisory; parity with lint-ui.sh)
  $joined = $lines -join "`n"
  if ($f -match '\.(tsx|jsx|html|vue|svelte|astro)$' -and $joined -notmatch 'lint-ui-allow-micro' -and $joined -match '<(button|input|select|textarea)\b|<a\s|onClick|@click|cursor-pointer|role="(button|tab|switch|menuitem)"' -and $joined -notmatch 'transition(-|\[|\s|:)|motion\.|animate-|@keyframes|animation\s*:|active:scale|whileTap|requestAnimationFrame|data-micro-interaction') {
    Warn "${f}:1: micro-interaction: interactive element(s) with no transition/press feedback or data-micro-interaction spec reference in file - apply the family spec from core/micro-interactions.json (default layer; docs/MICRO-INTERACTIONS.md; opt-out: lint-ui-allow-micro)"
  }
  $inKeyframes = $false
  for ($i = 0; $i -lt $lines.Count; $i++) {
    $line = $lines[$i]; $n = $i + 1
    if ($line -match $Palette) { Note "${f}:${n}: raw-palette: $(Cap-Text $line.Trim() 240)" }
    if ($line -match $HexPat) { Note "${f}:${n}: raw-colour: $(Cap-Text $line.Trim() 240)" }
    if ($line -match 'hsl\(' -and $line -notmatch 'hsl\(var') { Note "${f}:${n}: raw-colour: $(Cap-Text $line.Trim() 240)" }
    if ($line -match '<svg') {
      # Artwork (<use> sprite refs, data-illustration, or file-level lint-ui-allow-svg) is allowed ONLY with CSS-variable colours.
      $artwork = ($line -match '<use' -or $line -match 'data-illustration' -or $allowSvg)
      $hardColor = ($line -match '#[0-9a-fA-F]{3,8}(?![0-9a-zA-Z-])' -or $line -match 'rgba?\(' -or $line -match 'hsla?\(')
      if ($artwork -and $hardColor) { Note "${f}:${n}: illustration-svg-colors: artwork SVGs must use CSS variables only - no hardcoded hex/rgb/hsl colours" }
      elseif (-not $artwork) { Note "${f}:${n}: inline-svg: use Lucide or the sprite (artwork: <svg data-illustration> with var() colours only)" }
    }
    if ($line -match $ChartPat) { Note "${f}:${n}: chart-colour: use var(--chart-*) or var(--*) tokens in chart/SVG props" }
    if ($line -match 'transition-all') { Note "${f}:${n}: transition-all: target a property (transition-colors, transition-transform, transition-opacity, transition-shadow)" }
    if ($line -match 'background-attachment\s*:\s*fixed') { Note "${f}:${n}: fixed-attachment: background-attachment: fixed is banned (mobile bug, not parallax) - use the data-parallax engine" }
    if ($line -match 'transition:[^;}]*\b(top|left|right|bottom|width|height)\b') { Note "${f}:${n}: layout-transition: transitions must target transform/opacity/colors - never top/left/width/height" }
    if (-not $allowPurple -and $line -match '(?i)linear-gradient\([^)]*(violet|purple|#7c3aed|#8b5cf6|#a855f7|#9333ea|#6d28d9)') { Note "${f}:${n}: ai-purple-gradient: unrequested purple/violet gradients are banned - pick a curated palette (opt-out: lint-ui-allow-purple when the user asked for purple)" }
    if (-not $allowSlop -and $line -match '(?i)\b(unleash|elevate|seamless|next-gen|next-generation|empower|supercharge|delve|tapestry|testament|revolutionize|cutting-edge|streamline|all-in-one|built for modern teams)\b') { Warn "${f}:${n}: slop-lexical: possible AI cliche in UI copy - rewrite with a concrete mechanism or drop it (human-craft-and-unslop-gate.md; opt-out: lint-ui-allow-slop)" }
    # v20.3 impeccable/unslop tells (advisory; parity with lint-ui.sh)
    if (-not $allowSlop -and $line -match 'bg-clip-text') { $script:GradTextCount = 1 + [int]$script:GradTextCount; if ($script:GradTextCount -eq 2) { Warn "${f}:${n}: slop-gradient-text: multiple gradient-text usages - one orchestrated moment, not every heading (opt-out: lint-ui-allow-slop)" } }
    if (-not $allowSlop -and $line -match '>\s*0[1-9]\s*<') { Warn "${f}:${n}: slop-numbered-marker: decorative 01/02/03 section markers are a default tell unless the content is a real sequence (opt-out: lint-ui-allow-slop)" }
    if ($f -match '\.css$' -and -not $allowLayout) {
      if ($line -match '@keyframes') { $inKeyframes = $true }
      elseif ($inKeyframes -and $line -match '^\s*(width|height|top|left|margin|padding)\s*:') { Note "${f}:${n}: layout-anim: do not animate width/height/top/left/margin/padding inside @keyframes - use transform/opacity" }
      elseif ($inKeyframes -and $line -match '^\}') { $inKeyframes = $false }
    }
    if ($line -match '(?i)lorem ipsum|sample text|FIXME|TODO:') { Note "${f}:${n}: placeholder: $(Cap-Text $line.Trim() 240)" }
    if ($line -match $CatchPat) { Note "${f}:${n}: empty-catch: let errors surface" }
    if ($line -match $EmojiPat) { Note "${f}:${n}: emoji-in-control: use a Lucide icon, not an emoji" }
    # v5 checks (parity with lint-ui.sh)
    if ($f -match '\.(tsx|jsx|html|vue|svelte)$' -and $line -cmatch '<select\b' -and -not $script:AllowNativeSelect) { Note "${f}:${n}: raw-select: use a custom ARIA listbox (Blueprint 13) or the styled Select primitive, never a raw <select>" }
    if ($line -match '<(div|section|article|tr|li|Card)\b[^>]*\bbg-(warning|destructive|success)\b' -and $line -notmatch '-subtle|-foreground|/10|/15|/20') { Note "${f}:${n}: solid-status-fill: use bg-<status>-subtle + border-<status>-border (or AlertSurface), never a solid status fill on a container" }
    if ($line -match '(<Card\b|<CardHeader\b|<CardContent\b|<CardFooter\b|data-card)[^>]*[\s""]p-[0-3][\s""]') { Note "${f}:${n}: cramped-card-padding: cards need p-5 (p-4 minimum on compact tiles) - p-0..p-3 on a Card is banned" }
    # v9 anti-slop: placeholder copy + un-tokenized AI gradient cliches (parity with lint-ui.sh)
    if ($line -match '(?i)lorem ipsum|john doe|jane doe|acme (corp|inc)') { Note "${f}:${n}: anti-slop-copy: realistic domain names and microcopy only - no Lorem ipsum / John Doe / Jane Doe / Acme Inc / Acme Corp" }
    if ($f -match '\.(tsx|jsx|html|vue|svelte)$' -and $line -match 'from-purple-|via-purple-|from-indigo-[0-9]+\s+to-cyan-') { Note "${f}:${n}: anti-slop-gradient: no un-tokenized purple/cyan AI gradients (from-purple-*, via-purple-*, from-indigo-* to-cyan-*) - use token surfaces and subtle tints" }
    # v18 elevation + honesty checks (parity with lint-ui.sh)
    if ($line -match '(drop-)?shadow-\[') {
      $tokenRing = ($line -match 'var\(--') -and ($line -notmatch 'rgb\(|oklch\(|hsl\(')
      if (-not $tokenRing) { Note "${f}:${n}: arbitrary-shadow: use an elevation token class (shadow-xs/sm/md/lg/xl) - raw shadow values live in tokens.css only" }
    }
    if ($line -match 'shadow-(2xl|inner)\b') { Note "${f}:${n}: arbitrary-shadow: shadow-2xl/shadow-inner are not elevation tokens - use shadow-xs/sm/md/lg/xl (levels 0-4, DESIGN.md)" }
    if ($f -match '\.css$' -and $line -match 'box-shadow\s*:' -and $line -notmatch 'var\(--') { Note "${f}:${n}: raw-box-shadow: box-shadow must reference var(--shadow-*) / var(--elevation-*) - raw values live in tokens.css only" }
    # v7 craft checks (parity with lint-ui.sh)
    if ($f -match '\.(tsx|jsx|html|vue|svelte)$' -and $line -match '(?<![\w-])(min-h-screen|h-screen)(?![\w-])') { Note "${f}:${n}: viewport-unit: use h-dvh / min-h-dvh, never h-screen / min-h-screen (100vh clips behind mobile browser chrome)" }
    if ($f -match '\.(tsx|jsx)$' -and $line -match '<(Input|Textarea|SelectTrigger)\b[^>]*\btext-xs\b') { Note "${f}:${n}: input-text-size: form controls need text-base md:text-sm (16px on mobile prevents iOS focus-zoom), never text-xs" }
    if ($f -match 'components[\\/](ui|golden)[\\/]' -and $f -notmatch 'LandingPage\.tsx$' -and $line -match '\bfont-(bold|extrabold)\b') { Note "${f}:${n}: font-weight-restraint: use font-medium / font-semibold in primitives and goldens (font-bold / font-extrabold is hero-marketing only)" }
    if ($f -match '\.(tsx|jsx|html)$' -and $line -match '(^|[\s""])truncate([\s""]|$)' -and $line -notmatch 'min-w-0') { Note "${f}:${n}: truncate-min-w-0: truncate must be paired with min-w-0 in the same class list, or long text pushes siblings off-screen" }
  }
  $bareHash = ([regex]::Matches(($lines -join "`n"), 'href=("#"|''#'')')).Count
  if ($bareHash -gt 0) { Warn "${f}:1: honesty-placeholder-link: $bareHash bare href=`"#`" placeholder link(s) - point at a real route/id or use a button (verify dead-anchor gate)" }
  # v11 SEO head contract (parity with lint-ui.sh): every shipped index.html carries the full head + discovery files
  if ([System.IO.Path]::GetFileName($f) -eq 'index.html') {
    $content = $lines -join "`n"
    if ($content -notmatch '<html lang="') { Note "${f}:1: seo-lang: <html> needs a lang attribute (e.g. lang=`"en`")" }
    $tm = [regex]::Match($content, '<title>([^<]*)</title>')
    if (-not $tm.Success -or -not $tm.Groups[1].Value) { Note "${f}:1: seo-title: missing or empty <title>" }
    elseif ($tm.Groups[1].Value.Length -lt 10 -or $tm.Groups[1].Value.Length -gt 65) { Note "${f}:1: seo-title: title is $($tm.Groups[1].Value.Length) chars - keep 10-65 so it survives search-result truncation" }
    $dm = [regex]::Match($content, '<meta name="description" content="([^"]*)"')
    if (-not $dm.Success -or -not $dm.Groups[1].Value) { Note "${f}:1: seo-description: missing meta description" }
    elseif ($dm.Groups[1].Value.Length -lt 50 -or $dm.Groups[1].Value.Length -gt 170) { Note "${f}:1: seo-description: description is $($dm.Groups[1].Value.Length) chars - keep 50-170" }
    if ($content -notmatch 'property="og:title"') { Note "${f}:1: seo-og: missing og:title" }
    if ($content -notmatch 'property="og:description"') { Note "${f}:1: seo-og: missing og:description" }
    if ($content -notmatch 'property="og:type"') { Note "${f}:1: seo-og: missing og:type" }
    if ($content -notmatch 'rel="canonical" href="https://') { Note "${f}:1: seo-canonical: missing absolute https canonical link" }
    if ($content -match 'rel="canonical" href="https://(www\.)?example\.(com|org|net)') { Warn "${f}:1: honesty-canonical: canonical still points at the example.com starter placeholder - set the production origin (verify hard-fails this)" } elseif ($content -match 'rel="canonical" href="https://[^"/]*\.example(/|")') { Warn "${f}:1: honesty-canonical: canonical still points at the your-domain.example starter placeholder - set the production origin before launch" }
    if ($content -notmatch 'application/ld\+json') { Note "${f}:1: seo-jsonld: missing JSON-LD structured data (WebSite + Organization minimum, Blueprint 03)" }
    $seoRoot = Split-Path $f -Parent
    $pubDir = Join-Path $seoRoot "public"
    if (Test-Path $pubDir) { $seoRoot = $pubDir }
    if (-not $script:SeoRootsSeen.Contains($seoRoot)) {
      $script:SeoRootsSeen.Add($seoRoot)
      if (-not (Test-Path (Join-Path $seoRoot "robots.txt"))) { Note "${seoRoot}/robots.txt: seo-robots: missing robots.txt in the static root" }
      if (-not (Test-Path (Join-Path $seoRoot "sitemap.xml"))) { Note "${seoRoot}/sitemap.xml: seo-sitemap: missing sitemap.xml in the static root" }
      $robotsPath = Join-Path $seoRoot "robots.txt"
      if ((Test-Path $robotsPath) -and ((Get-Content -LiteralPath $robotsPath -Raw) -notmatch '(?m)^Sitemap: https://')) { Note "${robotsPath}:1: seo-robots: robots.txt needs a Sitemap: line with the absolute sitemap URL" }
    }
  }
}

$script:TypecheckWarned = $false
function Invoke-Typecheck([string]$Root) {
  $tsconfig = Join-Path $Root "tsconfig.json"
  if (-not (Test-Path $tsconfig)) { return }
  if (-not $Typecheck) {
    if (-not $script:TypecheckWarned) { $script:TypecheckWarned = $true; Warn "typecheck: skipped (lint never executes target code by default; re-run with -Typecheck only for a target you trust)" }
    return
  }
  # Opt-in trusted path only: the target's own tsc, never a fetched one.
  $tsc = Join-Path $Root "node_modules/.bin/tsc.cmd"
  if (-not (Test-Path $tsc)) { $tsc = Join-Path $Root "node_modules/.bin/tsc.exe" }
  if (-not (Test-Path $tsc)) { Warn "typecheck: -Typecheck given but $Root/node_modules/.bin/tsc.cmd is missing - skipped (lint will not fetch tsc)"; return }
  $out = ((& $tsc --noEmit --pretty false 2>&1 | Select-Object -First 30 | ForEach-Object { Cap-Text ([string]$_) 300 }) -join "`n")
  if ($out) { Note ("typecheck: " + (Cap-Text $out 4000)) }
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
    # v17: target-level scrollbar gate (mirror of lint-ui.sh) — the root
    # stylesheet (tokens.css) must carry the universal scrollbar layer.
    $tokCss = $null
    foreach ($cand in @("tokens.css", "src/tokens.css", "app/tokens.css")) {
      $p = Join-Path $Target $cand
      if (Test-Path $p) { $tokCss = $p; break }
    }
    if ($tokCss) {
      $tokText = Get-Content -LiteralPath $tokCss -Raw
      if ($tokText -notmatch '--scrollbar-size') { Note "${tokCss}:1: scrollbar-rules: root stylesheet is missing the v17 scrollbar tokens (--scrollbar-size/--scrollbar-thumb) - add the universal scrollbar layer from core/tokens.css" }
      if ($tokText -notmatch '::-webkit-scrollbar') { Note "${tokCss}:1: scrollbar-rules: root stylesheet is missing ::-webkit-scrollbar rules - the thin rounded scrollbar must cover root + every scroll container" }
      if ($tokText -notmatch '--scrollbar-thumb') { Note "${tokCss}:1: scrollbar-rules: root stylesheet is missing --scrollbar-thumb (OKLCH token, never a raw value)" }
    }
    $files = @()
    foreach ($sub in @("src", "app", "components", "components-library", "templates")) {
      $d = Join-Path $Target $sub
      if (Test-Path $d) { $files += Get-ChildItem -LiteralPath $d -Recurse -File | Where-Object { $_.Name -match $ExtPattern } | ForEach-Object { $_.FullName } }
    }
    if ($files.Count -eq 0) {
      $files = Get-ChildItem -LiteralPath $Target -File | Where-Object { $_.Name -match '\.(html|css|js)$' } | ForEach-Object { $_.FullName }
    }
    $rootIndex = Join-Path $Target "index.html"
    if (Test-Path $rootIndex) { $resolvedIndex = (Resolve-Path $rootIndex).Path; if ($files -notcontains $resolvedIndex) { $files += $resolvedIndex } }
    foreach ($f in $files) { Scan-File $f }
    # v20 catalogue gate (mirror of lint-ui.sh, simplified): when a
    # components-library catalogue is present in the target, run the
    # deterministic Node gate. Absent catalogue = unchanged behaviour.
    # Node or the gate script missing = warn-skip, never silent.
    # NOTE: untested on Windows (no pwsh in the kit CI image used to author
    # this) - logic mirrors the .sh twin; verify on a Windows machine.
    $catalogue = $null; $catRoot = $null
    foreach ($cand in @("core/components-library/catalogue.json", "components-library/catalogue.json")) {
      $p = Join-Path $Target $cand
      if (Test-Path $p) {
        $catalogue = $p
        $catRoot = Split-Path (Split-Path $p -Parent) -Parent
        if ((Split-Path $catRoot -Leaf) -eq "core") { $catRoot = Split-Path $catRoot -Parent }
        break
      }
    }
    # Registry-only catalogue.json (scaffold/install) has no library
    # sources beside it: warn-skip, mirroring lint-ui.sh.
    if ($catalogue) {
      $libDir = Split-Path $catalogue -Parent
      $src = Get-ChildItem -LiteralPath $libDir -Recurse -File -Include *.tsx, *.html, *.vue -ErrorAction SilentlyContinue | Select-Object -First 1
      if (-not $src) { Warn "catalogue: $catalogue is a registry-only copy (no library sources beside it) - catalogue gate skipped; run it in the kit"; $catalogue = $null }
    }
    if ($catalogue) {
      $check = $null
      foreach ($cand in @((Join-Path $PSScriptRoot "check-catalogue.mjs"))) {
        if (Test-Path $cand) { $check = $cand; break }
      }
      $node = Get-Command node -ErrorAction SilentlyContinue
      if (-not $check) { Warn "catalogue: $catalogue present but scripts/check-catalogue.mjs not found - catalogue gate skipped" }
      elseif (-not $node) { Warn "catalogue: node not found - catalogue gate skipped (install Node or run node scripts/check-catalogue.mjs elsewhere)" }
      else {
        $catOut = & node $check --root $catRoot --catalogue $catalogue --summary 2>&1
        $catOut | ForEach-Object { Write-Output $_ }
        if ($LASTEXITCODE -ne 0) { Note "catalogue: check-catalogue gate failed (see FAIL lines above)" }
      }
    }
    # v20.5 contract gate: delegate to scripts/check-contracts.mjs
    # (dynamic classes, unreverted GSAP, Canvas isolation, Spline/R3F
    # fallback, AI_RULES drift; v20.6.1 theme-button default law) -
    # catalogue-gate precedent, no regex twin. Project-shaped targets only
    # (src/app/components, AI_RULES.md, or a root index.html so HTML-stack
    # builds reach the theme gate), so linting the kit tree itself is
    # unchanged. Script or node missing = warn-skip, never silent.
    # NOTE: untested on Windows (no pwsh in the kit CI image used to author
    # this) - logic mirrors the .sh twin; verify on a Windows machine.
    if ((Test-Path (Join-Path $Target "src")) -or (Test-Path (Join-Path $Target "app")) -or (Test-Path (Join-Path $Target "components")) -or (Test-Path (Join-Path $Target "AI_RULES.md")) -or (Test-Path (Join-Path $Target "index.html"))) {
      $contracts = $null
      foreach ($cand in @((Join-Path $PSScriptRoot "check-contracts.mjs"))) {
        if (Test-Path $cand) { $contracts = $cand; break }
      }
      $node = Get-Command node -ErrorAction SilentlyContinue
      if (-not $contracts) { Warn "contracts: project target but scripts/check-contracts.mjs not found - contract gate skipped" }
      elseif (-not $node) { Warn "contracts: node not found - contract gate skipped (install Node or run node scripts/check-contracts.mjs elsewhere)" }
      else {
        $conOut = & node $contracts $Target 2>&1
        $conOut | ForEach-Object { Write-Output $_ }
        if ($LASTEXITCODE -ne 0) { Note "contracts: check-contracts gate failed (see violations above)" }
      }
    }

    # v20.6 page-level aggregates (mirror of lint-ui.sh page_aggregate):
    # card-cell / py-16 shell / identical text-3xl h2 / eyebrow / bg-surface
    # band counts across PAGE files; hard when brief commits frameless mode.
    # NOTE: untested on Windows (no pwsh here) - mirrors the .sh twin.
    $briefMode = ""
    foreach ($cand in @((Join-Path $Target "design-brief.json"), "design-brief.json")) {
      if (Test-Path $cand) {
        $m = Select-String -Path $cand -Pattern '"mode"\s*:\s*"([a-z-]+)"' | Select-Object -First 1
        if ($m) { $briefMode = $m.Matches[0].Groups[1].Value }
        break
      }
    }
    $agg = @{ "card-cell" = 0; "py-16-shell" = 0; "identical-text-3xl-h2" = 0; "eyebrow" = 0; "bg-surface-band" = 0 }
    $aggPatterns = @{ "card-cell" = 'rounded-(xl|lg|2xl)[^"]*border[^"]*bg-card'; "py-16-shell" = 'py-16';
      "identical-text-3xl-h2" = '<h2[^>]*text-3xl'; "eyebrow" = 'uppercase[^"]*tracking-(wide|widest)'; "bg-surface-band" = 'bg-surface' }
    foreach ($f in $files) {
      if ((Split-Path $f -Leaf) -notin @("App.tsx","App.jsx","page.tsx","page.jsx","index.html","main.tsx")) { continue }
      $text = Get-Content -LiteralPath $f -Raw -ErrorAction SilentlyContinue
      if (-not $text) { continue }
      foreach ($k in $agg.Keys) { $agg[$k] += ([regex]::Matches($text, $aggPatterns[$k])).Count }
    }
    $aggThresholds = @{ "card-cell" = 6; "py-16-shell" = 3; "identical-text-3xl-h2" = 3; "eyebrow" = 4; "bg-surface-band" = 4 }
    $hardAgg = $briefMode -in @("frameless-editorial","ledger-hairline","monumental-type","product-stage","split-bleed")
    foreach ($k in $agg.Keys) {
      if ($agg[$k] -gt $aggThresholds[$k]) {
        if ($hardAgg) { Note "page-aggregate: $k count $($agg[$k]) above $($aggThresholds[$k]) for composition mode $briefMode - reframe sections frameless/hairline (v20.6 box budget)" }
        else { Warn "page-aggregate: $k count $($agg[$k]) above $($aggThresholds[$k]) - boxes/rhythm monotony risk (v20.6)" }
      }
    }
    # v20.6.1 responsiveness law: delegate to scripts/check-responsive.mjs
    # (mirror of lint-ui.sh; NOTE untested on Windows - no pwsh here).
    if ((Test-Path (Join-Path $Target "src")) -or (Test-Path (Join-Path $Target "app")) -or (Test-Path (Join-Path $Target "components")) -or (Test-Path (Join-Path $Target "index.html"))) {
      $responsive = $null
      foreach ($cand in @((Join-Path $PSScriptRoot "check-responsive.mjs"))) {
        if (Test-Path $cand) { $responsive = $cand; break }
      }
      $node = Get-Command node -ErrorAction SilentlyContinue
      if (-not $responsive) { Warn "responsive: project target but scripts/check-responsive.mjs not found - responsive gate skipped" }
      elseif (-not $node) { Warn "responsive: node not found - responsive gate skipped (install Node or run node scripts/check-responsive.mjs elsewhere)" }
      else {
        $respOut = & node $responsive $Target 2>&1
        $respOut | ForEach-Object { Write-Output $_ }
        if ($LASTEXITCODE -ne 0) { Note "responsive: check-responsive gate failed (see violations above)" }
      }
    }

    Invoke-Typecheck $Target
  }
}

if ($script:Warnings.Count -gt 0) { Write-Output (($script:Warnings -join "`n")) }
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
