# stop-gate.ps1 - Stop gate (PowerShell twin of stop-gate.sh).
# If this stop was already forced by a hook (stop_hook_active), exit 0 to prevent loops.
# Otherwise run the full project lint; exit 2 with stderr diagnostics if anything remains.
$payload = [Console]::In.ReadToEnd()
if ($payload -match '"stop_hook_active"\s*:\s*true') { exit 0 }
$project = Split-Path $PSScriptRoot -Parent
$lint = Join-Path $PSScriptRoot "lint-ui.ps1"
$out = & (Get-Process -Id $PID).Path -ExecutionPolicy Bypass -File $lint -Target $project 2>&1
if ($LASTEXITCODE -ne 0) {
  [Console]::Error.Write(($out -join "`n") + "`n")
  exit 2
}
exit 0
