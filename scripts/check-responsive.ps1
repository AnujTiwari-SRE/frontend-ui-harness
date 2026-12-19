# check-responsive.ps1 - thin PowerShell wrapper for check-responsive.mjs (v20.6.1).
# The checker itself is one zero-dependency Node script; this wrapper only
# forwards arguments and the exit code (no regex twin to drift).
# Usage: powershell -File scripts/check-responsive.ps1 <dir> [--json]
# NOTE: untested on Windows (no pwsh in the kit CI image used to author
# this) - mirrors the check-contracts.ps1 delegation shape; verify on Windows.
$script = Join-Path $PSScriptRoot "check-responsive.mjs"
$node = Get-Command node -ErrorAction SilentlyContinue
if (-not $node) {
  [Console]::Error.Write("check-responsive: node not found - install Node or run node scripts/check-responsive.mjs elsewhere`n")
  exit 2
}
if (-not (Test-Path $script)) {
  [Console]::Error.Write("check-responsive: $script not found`n")
  exit 2
}
& node $script @args
exit $LASTEXITCODE
