import { useRef } from "react";
import { ArrowRight, Boxes, GitBranch, Server, TerminalSquare } from "lucide-react";
import { DotPattern } from "../../magicui/DotPattern";
import { GridPattern } from "../../magicui/GridPattern";
import { AnimatedGradientText } from "../../magicui/AnimatedGradientText";
import { AnimatedBeam } from "../../magicui/AnimatedBeam";
import { SafariMockup } from "../../magicui/SafariMockup";
import { Iphone15ProMockup } from "../../magicui/Iphone15ProMockup";
import { NumberTicker } from "../../magicui/NumberTicker";
import { Marquee } from "../../magicui/Marquee";
import { MagicCard } from "../../magicui/MagicCard";
import { PricingTierMatrix } from "../../bolt/PricingTierMatrix";
import { Button } from "../../../ui/button";
import { Badge } from "../../../ui/badge";

/*
 * MagicDevToolsLandingPage — landing page for Forgepipe, a self-hosted CI
 * platform that runs pipelines on a team's own machines with no per-minute
 * billing. Sections: dot-pattern hero, beam architecture diagram, browser
 * and phone mockups, ticker metrics, logo marquee, pricing, footer.
 */

const METRICS = [
  { value: 12400, suffix: "", label: "Pipelines run every day across self-hosted installs" },
  { value: 38, suffix: " min", label: "Median time saved per engineer, per week, from the local cache" },
  { value: 99.2, suffix: "%", decimals: 1, label: "Of runs finish without touching a hosted queue" },
  { value: 6, suffix: "", label: "Operating systems supported by the runner, including Windows ARM" },
];

const PRICING_TIERS = [
  {
    name: "Community",
    monthly: 0,
    annual: 0,
    blurb: "The full server and runner, free, for teams running their own hardware.",
    features: [
      "Unlimited pipelines and runners",
      "Local content-addressed cache",
      "Flaky-test quarantine",
      "Review findings on merge requests",
      "Community support forum",
    ],
  },
  {
    name: "Team Support",
    monthly: 290,
    annual: 3132,
    blurb: "For companies that want a named engineer and a response-time promise.",
    features: [
      "Everything in Community",
      "Support response within four working hours",
      "Upgrade assistance for major releases",
      "Quarterly pipeline performance review",
      "Security advisories 14 days early",
    ],
    flagship: true,
  },
  {
    name: "Hosted Control Plane",
    monthly: 590,
    annual: 6372,
    blurb: "We host the coordinating server; your runners and code stay on your machines.",
    features: [
      "Everything in Team Support",
      "Hosted server with daily backups",
      "Central audit log retention, 13 months",
      "Single sign-on (SAML and OIDC)",
      "99.9% control-plane uptime commitment",
    ],
  },
];

const LOGOS = [
  "Hartley Pumps",
  "Copperline Rail",
  "Bramble Foods",
  "Tern Marine",
  "Lowther Textiles",
  "Granary Inns",
  "Vale Surveyors",
  "Sable Print",
];

const FEATURES = [
  {
    title: "Runs where your code already lives",
    body: "Install the runner on a spare workstation or a rack in the office. Pipelines execute there, behind your firewall, and the server only coordinates — source code never leaves the building.",
  },
  {
    title: "A cache that survives the weekend",
    body: "Dependencies and build layers are stored on your own disk, keyed by content hash. Monday's first build is as fast as Friday's last one, and a cache miss tells you exactly which input changed.",
  },
  {
    title: "Flaky tests get quarantined, not ignored",
    body: "A test that passes and fails on the same commit three times is marked flaky, reported separately, and kept out of the merge decision until someone owns it.",
  },
];

export function MagicDevToolsLandingPage() {
  const diagramRef = useRef<HTMLDivElement>(null);
  const sourceRef = useRef<HTMLDivElement>(null);
  const runnerRef = useRef<HTMLDivElement>(null);
  const reportRef = useRef<HTMLDivElement>(null);

  return (
    <div className="min-h-svh bg-background text-foreground">
      <main>
        {/* Hero */}
        <section className="relative overflow-hidden">
          <GridPattern className="opacity-30" />
          <DotPattern className="opacity-40" />
          <div className="relative mx-auto w-full max-w-7xl px-4 pt-28 pb-20 sm:px-6">
            <div className="mx-auto max-w-3xl text-center">
              <Badge variant="secondary" className="mb-6">
                Forgepipe 2.4 — now with Windows ARM runners
              </Badge>
              <h1 className="text-4xl font-semibold tracking-tight text-balance sm:text-6xl">
                CI that runs on your machines,{" "}
                <AnimatedGradientText>at your speed</AnimatedGradientText>
              </h1>
              <p className="mx-auto mt-6 max-w-xl text-lg text-muted-foreground">
                Forgepipe coordinates build, test and review pipelines on hardware you own. No
                minute quotas, no queue behind another company's release day, and a full audit
                log of every run.
              </p>
              <div className="mt-9 flex flex-wrap justify-center gap-3">
                <Button size="lg" asChild>
                  <a href="#pricing">
                    Download the server <ArrowRight className="ml-2 h-4 w-4" />
                  </a>
                </Button>
                <Button size="lg" variant="outline" asChild>
                  <a href="#architecture">
                    <TerminalSquare className="mr-2 h-4 w-4" /> Read the install guide
                  </a>
                </Button>
              </div>
              <p className="mt-5 font-mono text-sm text-muted-foreground">
                $ curl -fsSL https://forgepipe.example/install.sh | sh
              </p>
            </div>

            {/* Metrics */}
            <dl className="mx-auto mt-16 grid max-w-5xl grid-cols-2 gap-4 lg:grid-cols-4">
              {METRICS.map((metric) => (
                <div key={metric.label} className="rounded-xl border border-border bg-card p-5">
                  <dd className="text-3xl font-semibold tracking-tight tabular-nums">
                    <NumberTicker value={metric.value} decimals={metric.decimals ?? 0} suffix={metric.suffix} />
                  </dd>
                  <dt className="mt-2 text-sm text-muted-foreground">{metric.label}</dt>
                </div>
              ))}
            </dl>
          </div>
        </section>

        {/* Architecture diagram */}
        <section id="architecture" className="border-y border-border bg-card">
          <div className="mx-auto w-full max-w-7xl px-4 py-24 sm:px-6">
            <div className="mb-12 max-w-2xl">
              <h2 className="text-3xl font-semibold tracking-tight">Three parts, one machine room</h2>
              <p className="mt-3 text-muted-foreground">
                A push reaches the server, the server hands the job to a runner on your network,
                and the report lands back in the merge request. The beams below trace that path.
              </p>
            </div>
            <div
              ref={diagramRef}
              className="relative flex flex-col items-center justify-between gap-10 rounded-xl border border-border bg-background p-8 md:flex-row md:gap-6"
            >
              <div
                ref={sourceRef}
                className="z-10 flex w-48 flex-col items-center gap-2 rounded-xl border border-border bg-card p-5 text-center"
              >
                <GitBranch className="h-6 w-6 text-muted-foreground" />
                <p className="font-medium">Your repository</p>
                <p className="text-sm text-muted-foreground">GitLab, GitHub or a plain Git remote</p>
              </div>
              <div
                ref={runnerRef}
                className="z-10 flex w-48 flex-col items-center gap-2 rounded-xl border border-primary-border bg-primary-subtle p-5 text-center"
              >
                <Server className="h-6 w-6 text-primary" />
                <p className="font-medium">Forgepipe runner</p>
                <p className="text-sm text-muted-foreground">Builds and tests on your hardware, in containers</p>
              </div>
              <div
                ref={reportRef}
                className="z-10 flex w-48 flex-col items-center gap-2 rounded-xl border border-border bg-card p-5 text-center"
              >
                <Boxes className="h-6 w-6 text-muted-foreground" />
                <p className="font-medium">Run report</p>
                <p className="text-sm text-muted-foreground">Logs, artefacts and review findings on the merge request</p>
              </div>
              <AnimatedBeam containerRef={diagramRef} fromRef={sourceRef} toRef={runnerRef} />
              <AnimatedBeam containerRef={diagramRef} fromRef={runnerRef} toRef={reportRef} />
            </div>

            <div className="mt-10 grid gap-4 md:grid-cols-3">
              {FEATURES.map((feature) => (
                <MagicCard key={feature.title} className="rounded-xl">
                  <div className="p-6">
                    <h3 className="font-semibold tracking-tight">{feature.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{feature.body}</p>
                  </div>
                </MagicCard>
              ))}
            </div>
          </div>
        </section>

        {/* Showcase */}
        <section className="mx-auto w-full max-w-7xl px-4 py-24 sm:px-6">
          <div className="mb-12 max-w-2xl">
            <h2 className="text-3xl font-semibold tracking-tight">Watch a run from anywhere</h2>
            <p className="mt-3 text-muted-foreground">
              The web view shows the pipeline graph and live logs. The phone app is read-and-approve
              only: check a run over coffee, approve a deployment from the train, and nothing on the
              phone can change a pipeline definition.
            </p>
          </div>
          <div className="grid items-start gap-10 lg:grid-cols-[1fr_280px]">
            <SafariMockup url="forgepipe.internal/runs/4812" className="w-full">
              <div className="space-y-3 bg-background p-6">
                <div className="flex items-center justify-between">
                  <p className="font-medium">Run 4812 — release/2.4 branch</p>
                  <Badge variant="secondary">Passed in 6m 12s</Badge>
                </div>
                {[
                  { stage: "Build", detail: "Server and runner binaries, 3 targets", time: "1m 04s" },
                  { stage: "Test", detail: "1,842 tests, 2 quarantined as flaky", time: "3m 47s" },
                  { stage: "Review", detail: "14 findings, each with file and line evidence", time: "58s" },
                  { stage: "Package", detail: "Signed installers for Linux, Windows, macOS", time: "23s" },
                ].map((row) => (
                  <div
                    key={row.stage}
                    className="flex items-center justify-between rounded-lg border border-border bg-card px-4 py-3"
                  >
                    <div className="min-w-0">
                      <p className="font-medium">{row.stage}</p>
                      <p className="text-sm text-muted-foreground">{row.detail}</p>
                    </div>
                    <span className="shrink-0 font-mono text-sm tabular-nums text-muted-foreground">{row.time}</span>
                  </div>
                ))}
              </div>
            </SafariMockup>
            <Iphone15ProMockup className="mx-auto w-full max-w-[280px]">
              <div className="flex h-full flex-col gap-3 bg-background p-5">
                <p className="font-medium">Run 4812</p>
                <Badge variant="secondary" className="w-fit">Passed</Badge>
                <p className="text-sm text-muted-foreground">
                  Deployment to staging is waiting for your approval. Artefacts expire in 6 days.
                </p>
                <Button className="mt-auto w-full">Approve deployment</Button>
                <Button variant="outline" className="w-full">View logs</Button>
              </div>
            </Iphone15ProMockup>
          </div>
        </section>

        {/* Logo wall */}
        <section className="border-y border-border bg-card py-14">
          <p className="mb-8 text-center text-sm font-medium tracking-wide text-muted-foreground">
            RUNNING PIPELINES FOR ENGINEERING TEAMS AT
          </p>
          <Marquee pauseOnHover speed={36}>
            {LOGOS.map((logo) => (
              <span
                key={logo}
                className="mx-8 text-lg font-semibold tracking-tight whitespace-nowrap text-muted-foreground"
              >
                {logo}
              </span>
            ))}
          </Marquee>
        </section>

        {/* Pricing */}
        <section id="pricing" className="mx-auto w-full max-w-7xl px-4 py-24 sm:px-6">
          <div className="mb-10 max-w-2xl">
            <h2 className="text-3xl font-semibold tracking-tight">Free for your own hardware</h2>
            <p className="mt-3 text-muted-foreground">
              Forgepipe is free for teams running it on their own machines. Paid plans cover
              support response times and the hosted control plane for companies that want one —
              never minutes, never seats for read-only viewers.
            </p>
          </div>
          <PricingTierMatrix tiers={PRICING_TIERS} />
        </section>
      </main>

      <footer className="border-t border-border">
        <div className="mx-auto flex w-full max-w-7xl flex-col gap-4 px-4 py-10 text-sm text-muted-foreground sm:px-6 md:flex-row md:items-center md:justify-between">
          <p>
            <span className="font-medium text-foreground">Forgepipe</span> — a Ciago Technologies
            project, released under the MIT licence.
          </p>
          <nav aria-label="Footer" className="flex flex-wrap gap-x-6 gap-y-2">
            <a href="#architecture" className="transition-colors hover:text-foreground">Architecture</a>
            <a href="#pricing" className="transition-colors hover:text-foreground">Pricing</a>
            <a href="#" className="transition-colors hover:text-foreground">Documentation</a>
            <a href="#" className="transition-colors hover:text-foreground">Security notes</a>
          </nav>
          <p>© 2026 Ciago Technologies.</p>
        </div>
      </footer>
    </div>
  );
}
