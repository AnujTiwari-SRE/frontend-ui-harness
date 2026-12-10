import { ArrowRight, CalendarDays, Keyboard, MoonStar, Search, Timer } from "lucide-react";
import { LampEffect } from "../../aceternity/LampEffect";
import { MacbookScroll } from "../../aceternity/MacbookScroll";
import { TracingBeam } from "../../aceternity/TracingBeam";
import { SparklesSurface } from "../../aceternity/SparklesSurface";
import { StatefulButton } from "../../aceternity/StatefulButton";
import { Button } from "../../../ui/button";
import { Badge } from "../../../ui/badge";
import { Input } from "../../../ui/input";

/*
 * AceternityProductLaunchPage — launch page for Daymark, a Mac calendar app
 * that shows the day as one honest timeline: meetings, focus blocks and the
 * gaps between them. Sections: lamp hero with waitlist, MacBook showcase,
 * changelog wrapped in a tracing beam, sparkle CTA band, footer.
 */

const FEATURES = [
  {
    icon: <CalendarDays className="h-5 w-5 text-muted-foreground" />,
    title: "One timeline, every calendar",
    body: "Work, family and the football club run sheet sit on a single vertical line, colour-coded by calendar. Drag a block to move it; every connected calendar updates.",
  },
  {
    icon: <Timer className="h-5 w-5 text-muted-foreground" />,
    title: "Travel time, counted properly",
    body: "Daymark reads the location on each event and inserts the drive or the train before it. If the 10:30 in Leeds follows a 9:00 in York, you see the problem on Sunday night, not Monday morning.",
  },
  {
    icon: <Keyboard className="h-5 w-5 text-muted-foreground" />,
    title: "Keyboard first",
    body: "Ninety-one actions have shortcuts, and the full list is one keypress away. Rescheduling a meeting takes four keys and never touches the trackpad.",
  },
  {
    icon: <MoonStar className="h-5 w-5 text-muted-foreground" />,
    title: "An end to the day",
    body: "At a time you choose, tomorrow's first event and anything unprepared surface in a two-minute evening review. Then the app goes quiet until morning.",
  },
];

const CHANGELOG = [
  {
    version: "0.9.4",
    date: "2 December 2026",
    title: "Evening review",
    body: "The review now lists events missing a location or an agenda first, because those are the ones that go wrong. Preparation notes you write in the review appear on the event itself the next day.",
  },
  {
    version: "0.9.3",
    date: "18 November 2026",
    title: "Train times in travel blocks",
    body: "Travel blocks can now follow a rail timetable instead of a fixed duration. If the 08:12 is cancelled, the block grows and the conflict is flagged before you leave the house.",
  },
  {
    version: "0.9.2",
    date: "4 November 2026",
    title: "Shared calendars keep their colour",
    body: "A small thing that annoyed everyone: calendars shared with you now keep the colour their owner chose, on every device, instead of reverting to grey after each sync.",
  },
  {
    version: "0.9.1",
    date: "21 October 2026",
    title: "Faster search, honest results",
    body: "Search across two years of events returns in under a tenth of a second on a 2021 MacBook Air, and results now show which calendar each event belongs to.",
  },
  {
    version: "0.9.0",
    date: "7 October 2026",
    title: "Public beta opens",
    body: "Daymark opens to the waitlist in batches of five hundred. iCloud, Google and Exchange calendars are supported from day one; CalDAV arrives in 0.9.5.",
  },
];

export function AceternityProductLaunchPage() {
  return (
    <div className="min-h-svh bg-background text-foreground">
      <main>
        {/* Hero */}
        <LampEffect>
          <div className="mx-auto flex w-full max-w-3xl flex-col items-center px-4 pt-40 pb-16 text-center sm:px-6">
            <Badge variant="secondary" className="mb-6">
              Public beta — macOS 14 and later
            </Badge>
            <h1 className="text-4xl font-semibold tracking-tight text-balance sm:text-6xl">
              Your day, drawn as one line you can trust
            </h1>
            <p className="mt-6 max-w-xl text-lg text-muted-foreground">
              Daymark is a Mac calendar that puts meetings, focus time and travel on a single
              timeline — and tells you on Sunday night when Monday does not fit.
            </p>
            <form
              className="mt-10 flex w-full max-w-md flex-col gap-3 sm:flex-row"
              aria-label="Join the Daymark waitlist"
            >
              <label htmlFor="waitlist-email" className="sr-only">
                Email address
              </label>
              <Input
                id="waitlist-email"
                type="email"
                required
                placeholder="you@example.com"
                className="min-w-0 flex-1"
              />
              <StatefulButton
                onClick={() => new Promise<void>((resolve) => window.setTimeout(resolve, 700))}
              >
                Join the waitlist
              </StatefulButton>
            </form>
            <p className="mt-4 text-sm text-muted-foreground">
              4,318 people are ahead of you. We invite five hundred a week, in order.
            </p>
          </div>
        </LampEffect>

        {/* Showcase */}
        <section className="overflow-hidden">
          <MacbookScroll
            title={
              <span className="text-2xl font-semibold tracking-tight sm:text-3xl">
                Scroll through a Tuesday in Daymark
              </span>
            }
            badge={
              <Badge variant="outline" className="gap-1.5">
                <Search className="h-3.5 w-3.5" /> Press ⌘K inside the app to jump anywhere
              </Badge>
            }
          >
            <div className="flex h-full flex-col gap-2 bg-background p-5">
              {[
                { time: "07:30", label: "School run", note: "Leave by 07:52 — traffic on the ring road" },
                { time: "09:00", label: "Studio standup", note: "Agenda attached by Priya, 3 items" },
                { time: "10:15", label: "Focus: grant application draft", note: "Phone silenced until 11:45" },
                { time: "12:05", label: "Train to Leeds", note: "Platform 4 · Travel block includes the walk to the station" },
                { time: "13:30", label: "Site meeting, Leeds", note: "Location set · Finishes 15:00, return train 15:41" },
              ].map((row) => (
                <div
                  key={row.time}
                  className="flex items-start gap-4 rounded-lg border border-border bg-card px-4 py-3"
                >
                  <span className="w-12 shrink-0 font-mono text-sm tabular-nums text-muted-foreground">{row.time}</span>
                  <span className="min-w-0">
                    <span className="block font-medium">{row.label}</span>
                    <span className="block text-sm text-muted-foreground">{row.note}</span>
                  </span>
                </div>
              ))}
            </div>
          </MacbookScroll>
        </section>

        {/* Features */}
        <section className="mx-auto w-full max-w-7xl px-4 py-24 sm:px-6">
          <div className="mb-12 max-w-2xl">
            <h2 className="text-3xl font-semibold tracking-tight">Built around four complaints</h2>
            <p className="mt-3 text-muted-foreground">
              Every feature in the beta answers something beta testers told us in the first month.
              The list below is the order they ranked them.
            </p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {FEATURES.map((feature) => (
              <article key={feature.title} className="rounded-xl border border-border bg-card p-6">
                <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-lg bg-muted">
                  {feature.icon}
                </div>
                <h3 className="font-semibold tracking-tight">{feature.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{feature.body}</p>
              </article>
            ))}
          </div>
        </section>

        {/* Changelog */}
        <section className="border-y border-border bg-card">
          <div className="mx-auto w-full max-w-4xl px-4 py-24 sm:px-6">
            <div className="mb-12">
              <h2 className="text-3xl font-semibold tracking-tight">What changed in the beta</h2>
              <p className="mt-3 text-muted-foreground">
                A new build every fortnight. These are the five most recent, written by the person
                who shipped each one.
              </p>
            </div>
            <TracingBeam className="px-6">
              <div className="space-y-12">
                {CHANGELOG.map((entry) => (
                  <article key={entry.version}>
                    <div className="flex flex-wrap items-center gap-3">
                      <Badge variant="secondary" className="font-mono tabular-nums">
                        v{entry.version}
                      </Badge>
                      <time className="text-sm text-muted-foreground">{entry.date}</time>
                    </div>
                    <h3 className="mt-3 text-xl font-semibold tracking-tight">{entry.title}</h3>
                    <p className="mt-2 max-w-2xl leading-relaxed text-muted-foreground">{entry.body}</p>
                  </article>
                ))}
              </div>
            </TracingBeam>
          </div>
        </section>

        {/* CTA */}
        <SparklesSurface className="bg-background">
          <div className="mx-auto flex w-full max-w-3xl flex-col items-center px-4 py-24 text-center sm:px-6">
            <h2 className="text-3xl font-semibold tracking-tight text-balance">
              The beta is free until 1.0 ships in March
            </h2>
            <p className="mt-4 max-w-xl text-muted-foreground">
              After launch, Daymark costs £48 a year or £6 a month, with a thirty-day refund for any
              reason. Beta testers keep their first year at half price.
            </p>
            <Button size="lg" className="mt-8" asChild>
              <a href="#waitlist-email">
                Get in line <ArrowRight className="ml-2 h-4 w-4" />
              </a>
            </Button>
          </div>
        </SparklesSurface>
      </main>

      <footer className="border-t border-border">
        <div className="mx-auto flex w-full max-w-7xl flex-col gap-4 px-4 py-10 text-sm text-muted-foreground sm:px-6 md:flex-row md:items-center md:justify-between">
          <p>
            <span className="font-medium text-foreground">Daymark</span> — made by Harrow &amp; Vale
            Software, Edinburgh.
          </p>
          <nav aria-label="Footer" className="flex flex-wrap gap-x-6 gap-y-2">
            <a href="#waitlist-email" className="transition-colors hover:text-foreground">Waitlist</a>
            <a href="#" className="transition-colors hover:text-foreground">Privacy</a>
            <a href="#" className="transition-colors hover:text-foreground">Support</a>
            <a href="#" className="transition-colors hover:text-foreground">Press kit</a>
          </nav>
          <p>© 2026 Harrow &amp; Vale Software Ltd.</p>
        </div>
      </footer>
    </div>
  );
}
