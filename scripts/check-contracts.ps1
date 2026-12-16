# check-contracts.ps1 - thin PowerShell wrapper for check-contracts.mjs (v20.5).
# The checker itself is one zero-dependency Node script; this wrapper only
# forwards arguments and the exit code (no regex twin to drift).
# Usage: powershell -File scripts/check-contracts.ps1 <dir> [--json]
# NOTE: untested on Windows (no pwsh in the kit CI image used to author
# this) - mirrors the lint-ui.ps1 delegation shape; verify on Windows.
$script = Join-Path $PSScriptRoot "check-contracts.mjs"
$node = Get-Command node -ErrorAction SilentlyContinue
if (-not $node) {
  [Console]::Error.Write("check-contracts: node not found - install Node or run node scripts/check-contracts.mjs elsewhere`n")
  exit 2
}
if (-not (Test-Path $script)) {
  [Console]::Error.Write("check-contracts: $script not found`n")
  exit 2
}
& node $script @args
exit $LASTEXITCODE
