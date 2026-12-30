# CI security scans — SonarQube + OWASP ZAP

Easy words first: two free security scanners are wired into CI.

1. **SonarQube** reads the code and reports bugs and risky patterns.
2. **OWASP ZAP** visits the running app like a browser would and
   reports web problems (missing headers, leaks, and similar).

Neither one blocks a merge yet:

- **SonarQube is gated and report-only.** It has not run for this
  repo yet, so its honest status today is **UNKNOWN** — never PASS.
- **ZAP is report-only.** Findings are printed in the job log and
  saved as report artifacts. Findings do not fail the pipeline yet.
  If a ZAP scan cannot run, or its result cannot be read, the job
  **fails**: a broken scan is UNKNOWN, and UNKNOWN is never PASS.
  We never print "clean" when we did not actually check.

Cost is **$0**. No SonarCloud, no paid plan. Every scanner image is
pinned by digest, so CI always runs the exact same scanner versions
until someone deliberately updates the digest.

## SonarQube: Route 1 — VM-local scan on main

**Route 1, approved by Anuj 2026-12-30.** There is **one shared
Ciago SonarQube server for all Ciago projects**, private and
loopback-only on its VM (`127.0.0.1:19001`). This repo never
starts its own SonarQube server — no second server, ever.

Project **`ciago-frontend-ui-harness`** exists on the shared
server (private). Its analysis token lives root-only on the VM at
`/opt/sonarqube/tokens/ciago-frontend-ui-harness.token`. The token
value is never in this repo, chat, or CI logs.

Why hosted CI does not scan: GitHub/GitLab/Bitbucket runners
cannot reach a loopback-only server, and Cloudflare Access OTP
login cannot work for a CI scanner. So hosted Sonar jobs are
**gated/UNKNOWN-neutral**: they print UNKNOWN plainly (never
PASS), save `sonar-scanner.log`, and do not block. Exit 0 there
means "no scan ran here", not "code is clean".

The real scan runs **on the VM, on `main` or schedule only** —
never fork/PR code on the VM. PRs get the hosted ZAP check
instead. On the VM, in a `main` checkout:

```bash
sudo -E bash scripts/sonar-vm-local.sh
```

The script refuses non-main branches, checks the server is UP,
reads the token file into a variable (never prints it), and runs
the pinned scanner against `127.0.0.1:19001` with
`qualitygate.wait=false` (report-only). Scanner settings:
`sonar-project.properties`.

Sonar becomes a **required** check only after one real VM scan
is proven and Anuj accepts the baseline; until then its status
is UNKNOWN. If a reachable `SONAR_HOST_URL` ever exists for CI,
set masked `SONAR_HOST_URL` + `SONAR_TOKEN` CI secrets (token
value copied by Anuj from the VM file, never via chat) and remove
`continue-on-error` (GitHub) / manual+`allow_failure` (GitLab)
to make it blocking.

## OWASP ZAP: report-only, unchanged targets

ZAP is separate from SonarQube: SonarQube is static (reads code),
ZAP is dynamic (visits the running app). ZAP only ever targets the
copy started inside CI — never production, never real user data.

### GitHub (`.github/workflows/ci.yml`, job `zap-baseline`)

The harness API starts on `127.0.0.1:8791` with a throwaway key
(only its SHA-256 hash is given to the server), plus the static
catalogue gallery when present. The pinned ZAP image runs
`zap-baseline.py` against both. Exit codes 0/1/2 (clean / FAIL
alerts / warnings) are report-only; exit 3 or higher means ZAP
itself errored, so the job fails as UNKNOWN.

### GitLab (`.gitlab-ci.yml`, stage `security`, job `zap-baseline`)

The real API starts on `127.0.0.1:8791` with a throwaway key (only
the key's SHA-256 hash is given to the server). ZAP 2.17.1 is
downloaded from the official GitHub release and its published
SHA-256 checksum is verified before it runs. One honest detail:
`zap-baseline.py` only ships inside the ZAP Docker image, not in
the downloadable tarball, so this job does the same baseline work
— spider (follow links) plus passive scan (inspect responses, send
no attacks) — using an official ZAP Automation Framework plan.
The scan is unauthenticated, so it sees the public surface (health
plus 401 responses), not logged-in API data. Reports land in
`zap-reports/zap-report.html` and `zap-reports/zap-report.json`.

The plan ends with a report-only `exitStatus` job
(`warnExitValue: 0`, `errorExitValue: 1`). Reason: the spider
visits authenticated endpoints and gets the expected **401**
answers, which ZAP counts as plan warnings — that used to make
the whole job exit 2 even though the scan ran and reports were
generated. Now warnings exit 0 and stay visible in the reports,
while real plan errors still exit 1 and fail the job as UNKNOWN.
Targets are unchanged.

### Bitbucket (`bitbucket-pipelines.yml`, default pipeline)

The ZAP step runs in parallel with lint, using the pinned ZAP
Docker image and its real `zap-baseline.py`, against the static
`examples/catalogue-gallery` site, because the ZAP image has no
Node to run the API. **The API is not covered by the Bitbucket
ZAP step** — GitLab and GitHub cover it. ZAP exit codes 0 (clean),
1 (FAIL alerts), and 2 (WARN alerts) are all report-only; exit 3
or higher means ZAP itself failed, so the step fails as UNKNOWN.
Same 2FA warning as above: config only, no green claim.

## Why report-only / gated first?

This is the first baseline. Nobody knows yet how many findings
these scanners will raise on this codebase, or how many will be
noise. Report-only lets us see the real numbers, fix the real
problems, and tune out false alarms — without blocking every push
on day one. Blocking from a cold start usually ends with people
ignoring or deleting the scan, which is worse than a report
people actually read.

Report-only is a starting point, not the destination. The plan is
to make the scans blocking once the baseline is known and clean
enough.

## What Anuj does to switch SonarQube on, then make it blocking

These are Anuj's steps, in order. Nothing here is done yet:

1. **Confirm the project key** `ciago-frontend-ui-harness` (or pick
   another key and update `sonar-project.properties`).
2. **Create the project on the shared server** (private
   visibility) and a `PROJECT_ANALYSIS_TOKEN` for it — that token
   can only submit analysis for this one project. Token values
   never go in the repo or in chat.
3. **Finish the tunnel** so CI can reach the loopback-only server
   (Cloudflare Tunnel + Access is the recommended route; never
   bind SonarQube to a public port).
4. **Set the two CI variables** in each host — GitHub secrets,
   GitLab CI/CD variables, Bitbucket secured variables:
   `SONAR_HOST_URL` (the tunnel address) and `SONAR_TOKEN` (the
   project token), masked/protected everywhere.
5. **Run each Sonar job once by hand** and read the first
   findings on the shared server. Fix or accept them with
   reasons; never silently suppress.
6. **Make it blocking** when the baseline is clean enough:
   remove `continue-on-error` on GitHub, remove manual +
   `allow_failure` on GitLab, move the Bitbucket step into the
   default pipeline, and set `qualitygate.wait=true` so a failed
   quality gate actually fails the job. Then remove the
   "gated/report-only" labels from job names, logs, and this
   document.
7. **For ZAP**, once the report is clean enough, add a threshold
   so alerts fail the job: `zap-baseline.py -l FAIL` style level
   settings (and a rules file for accepted warnings), or tighten
   the GitLab `exitStatus` job to fail on alert levels.

Until those steps are done, the honest status is: ZAP scans run
report-only, SonarQube is gated **UNKNOWN** (project, token, and
tunnel pending Anuj), and a scan error is UNKNOWN — never PASS.
