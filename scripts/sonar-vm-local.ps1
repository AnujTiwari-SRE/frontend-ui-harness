# VM-local SonarQube scan — Route 1 (approved by Anuj, 2026-12-30).
# The real scan runs on the shared Ciago VM (Linux) via
# scripts/sonar-vm-local.sh against 127.0.0.1:19001, main/schedule
# only, never fork/PR code. This PowerShell twin exists for kit
# parity and only explains that; it does not scan from Windows.
# Cloudflare Access OTP cannot work for a CI scanner, and the token
# lives root-only on the VM — never copy it to a Windows machine.
Write-Host "UNKNOWN: Sonar scan did not run here. Route 1 is VM-local: on the shared VM, in a main checkout, run: sudo -E bash scripts/sonar-vm-local.sh"
exit 1
