# emit-ai-rules.ps1 - thin PowerShell wrapper for emit-ai-rules.mjs (v20.5).
# The generator itself is one zero-dependency Node script; this wrapper only
# forwards arguments and the exit code (no logic twin to drift).
# Usage: powershell -File scripts/emit-ai-rules.ps1 --brief design-brief.json --tokens src/tokens.css --out AI_RULES.md [--check]
# NOTE: untested on Windows (no pwsh in the kit CI image used to author
# this) - mirrors the lint-ui.ps1 delegation shape; verify on Windows.
$script = Join-Path $PSScriptRoot "emit-ai-rules.mjs"
$node = Get-Command node -ErrorAction SilentlyContinue
if (-not $node) {
  [Console]::Error.Write("emit-ai-rules: node not found - install Node or run node scripts/emit-ai-rules.mjs elsewhere`n")
  exit 2
}
if (-not (Test-Path $script)) {
  [Console]::Error.Write("emit-ai-rules: $script not found`n")
  exit 2
}
& node $script @args
exit $LASTEXITCODE
