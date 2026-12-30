# CI security scans — SonarQube + OWASP ZAP

Easy words first: two free security scanners now run in CI.

1. **SonarQube** reads the code and reports bugs and risky patterns.
2. **OWASP ZAP** visits the running app like a browser would and
   reports web problems (missing headers, leaks, and similar).

Both are **report-only** right now. That means:

- Findings are printed in the job log and saved as report files
  (artifacts) for 30 days.
- Findings do **not** fail the pipeline yet.
- If a scan cannot run, or its result cannot be read, the job
  **fails**. A broken scan is **UNKNOWN**, and UNKNOWN is never PASS.
  We never print "clean" when we did not actually check.

Cost is **$0**. No SonarCloud, no paid plan, no stored tokens. Every
image is pinned by digest, so CI always runs the exact same scanner
versions until someone deliberately updates the digest.

## What runs where

### GitLab (`.gitlab-ci.yml`, stage `security`)

- **`sonarqube`** — a fresh SonarQube Community server starts inside
  the job as a service container. The job changes its admin password
  to a random one, creates a token, scans `scripts`, `api/src`, and
  `core/components-library` (tests and `node_modules` excluded), waits
  for the analysis to finish, then saves `sonar-report.json` with the
  BLOCKER + CRITICAL issue count and the quality-gate result. The
  password and token are never printed and die with the job.
- **`zap-baseline`** — the real API starts on `127.0.0.1:8791` with a
  throwaway key (only the key's SHA-256 hash is given to the server).
  ZAP 2.17.1 is downloaded from the official GitHub release and its
  published SHA-256 checksum is verified before it runs. One honest
  detail: `zap-baseline.py` only ships inside the ZAP Docker image,
  not in the downloadable tarball, so this job does the same baseline
  work — spider (follow links) plus passive scan (inspect responses,
  send no attacks) — using an official ZAP Automation Framework plan.
  The scan is unauthenticated, so it sees the public surface (health
  plus 401 responses), not logged-in API data. Reports land in
  `zap-reports/zap-report.html` and `zap-reports/zap-report.json`.

### Bitbucket (`bitbucket-pipelines.yml`)

The same two scans are mirrored as parallel steps, with two honest
differences:

- SonarQube is reached on `localhost:9000` (that is how Bitbucket
  service containers work). Everything else matches GitLab.
- The ZAP step uses the pinned ZAP Docker image and its real
  `zap-baseline.py`, but against the static
  `examples/catalogue-gallery` site, because the ZAP image has no
  Node to run the API. **The API is not covered by the Bitbucket ZAP
  step** — GitLab covers it. ZAP exit codes 0 (clean), 1 (FAIL
  alerts), and 2 (WARN alerts) are all report-only; exit 3 or higher
  means ZAP itself failed, so the step fails as UNKNOWN.

**Bitbucket warning:** Bitbucket Pipelines for this repo is
2FA-blocked and the repo is private. The Bitbucket file is config
only. It has not run, and nobody should claim Bitbucket CI is green
until a real run proves it.

### GitHub

Not changed by this work. Whatever GitHub runs today stays as it is;
this document only covers the GitLab and Bitbucket files above.

## Why report-only first?

This is the first baseline. Nobody knows yet how many findings these
scanners will raise on this codebase, or how many will be noise.
Report-only lets us see the real numbers, fix the real problems, and
tune out false alarms — without blocking every push on day one.
Blocking from a cold start usually ends with people ignoring or
deleting the scan, which is worse than a report people actually read.

Report-only is a starting point, not the destination. The plan is to
make the scans blocking once the baseline is known and clean enough.

## The throwaway SonarQube warning

The CI SonarQube server uses its **embedded database** and is deleted
after every job. That means:

- No history. No trend lines, no "new issues since last week", no
  comparison between runs. Every run is a fresh first scan.
- It is fine for a $0 baseline. It is **not** a production
  SonarQube setup and must not be treated as one.

## How Anuj makes the scans blocking later

These are decisions and steps for Anuj, in order:

1. **Run a persistent SonarQube server** (his own machine/VM is fine —
   Community edition is free) with a real database, so history and
   trends exist.
2. **Create a token there** and store two CI secrets (masked and
   protected): `SONAR_HOST_URL` and `SONAR_TOKEN`. No token values go
   in the repo, ever.
3. **Point the scanner at that server** using those secrets, turn on
   the quality gate wait (`-Dsonar.qualitygate.wait=true`), and set
   the gate rules (for example: zero new BLOCKER/CRITICAL issues).
   From then on, a failed quality gate fails the pipeline.
4. **For ZAP**, once the report is clean enough, add a threshold so
   alerts fail the job: `zap-baseline.py -l FAIL` style level
   settings (and a rules file for accepted warnings), or an
   `exitStatus` job in the Automation Framework plan on GitLab.
5. **Then remove the "report-only" labels** from the job names, logs,
   and this document, so nobody is confused about what blocks a merge.

Until those steps are done, the honest status is: scans run, reports
exist, findings do not block, and a scan error is UNKNOWN — never
PASS.
