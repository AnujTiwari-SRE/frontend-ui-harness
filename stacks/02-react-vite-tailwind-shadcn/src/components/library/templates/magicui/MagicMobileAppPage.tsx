import { ArrowRight, Bell, CalendarCheck, CloudSun, Footprints, Map, Sparkle, Wallet } from "lucide-react";
import { Iphone15ProMockup } from "../../magicui/Iphone15ProMockup";
import { OrbitingCircles } from "../../magicui/OrbitingCircles";
import { AnimatedList } from "../../magicui/AnimatedList";
import { Ripple } from "../../magicui/Ripple";
import { MagicCard } from "../../magicui/MagicCard";
import { Button } from "../../../ui/button";
import { Badge } from "../../../ui/badge";

/*
 * MagicMobileAppPage — product page for Amble, a walking-routes app that
 * builds a loop from your door sized to the time you actually have.
 * Sections: phone hero, orbiting integrations, live activity feed,
 * magic-card features, ripple CTA, footer.
 */

const FEED = [
  {
    icon: <Footprints className="h-4 w-4" />,
    title: "Riverside loop finished",
    body: "4.2 km in 52 minutes — your fastest Tuesday pace this month.",
    time: "Today, 07:41",
  },
  {
    icon: <CalendarCheck className="h-4 w-4" />,
    title: "Saturday walk planned",
    body: "Hillcrest and back via the market, 9.6 km. Rain expected after 14:00, so Amble moved the start to 09:30.",
    time: "Today, 07:40",
  },
  {
    icon: <Bell className="h-4 w-4" />,
    title: "Priya shared a route",
    body: "“Canal towpath, heron guaranteed” — 6.1 km, step-free, two cafés marked.",
    time: "Yesterday, 18:22",
  },
  {
    icon: <CloudSun className="h-4 w-4" />,
    title: "Dry window found",
    body: "A clear ninety minutes opens at 17:15. Your usual evening loop fits with ten minutes to spare.",
    time: "Yesterday, 16:05",
  },
  {
    icon: <Wallet className="h-4 w-4" />,
    title: "Step streak: 21 days",
    body: "Three weeks of daily walks. Your longest streak since March.",
    time: "Monday, 21:48",
  },
];

const FEATURES = [
  {
    title: "Loops that fit the gap you have",
    body: "Tell Amble you have forty minutes before the school run. It draws a loop from your door that lands you back with five minutes spare, using pavements and paths it has verified, not straight lines across gardens.",
  },
  {
    title: "Step-free means step-free",
    body: "Routes marked step-free have been checked against kerb and gradient data, and walkers with pushchairs and wheelchairs confirm or correct them after each walk. A route that gains a roadworks barrier loses its badge the same day.",
  },
  {
    title: "Weather that changes the plan, not just the icon",
    body: "If rain moves in, Amble shortens the loop or swaps the exposed ridge section for the wooded one — and tells you what changed and why, instead of silently rerouting you.",
  },
  {
    title: "Your walks stay on your phone",
    body: "Route history is stored on the device. Sharing a route sends the route, never your history, and the optional account sync is end-to-end encrypted.",
  },
];

const ORBIT_LABELS = ["Maps", "Weather", "Calendar", "Health", "Transit", "Photos"];

export function MagicMobileAppPage() {
  return (
    <div className="min-h-svh bg-background text-foreground">
      <main>
        {/* Hero */}
        <section className="mx-auto grid w-full max-w-7xl items-center gap-14 px-4 pt-28 pb-24 sm:px-6 lg:grid-cols-2">
          <div>
            <Badge variant="secondary" className="mb-5">
              Amble — iOS and Android, free
            </Badge>
            <h1 className="text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
              A good walk, drawn around the time you actually have
            </h1>
            <p className="mt-5 text-lg text-muted-foreground">
              Give Amble twenty minutes or two hours. It builds a loop from your front door,
              checks the weather and the gradients, and brings you back when it said it would.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button size="lg" asChild>
                <a href="#download">
                  Get the app <ArrowRight className="ml-2 h-4 w-4" />
                </a>
              </Button>
              <Button size="lg" variant="outline" asChild>
                <a href="#activity">
                  See a week in Amble
                </a>
              </Button>
            </div>
            <p className="mt-6 text-sm text-muted-foreground">
              4.8 average from 11,204 App Store ratings · No account needed to start walking
            </p>
          </div>
          <Iphone15ProMockup className="mx-auto w-full max-w-[300px]">
            <div className="flex h-full flex-col gap-4 bg-background p-5">
              <div>
                <p className="text-sm text-muted-foreground">Good morning, Sam</p>
                <p className="mt-1 font-semibold tracking-tight">You have 45 minutes</p>
              </div>
              <div className="rounded-xl border border-border bg-card p-4">
                <div className="flex items-center gap-2">
                  <Map className="h-4 w-4 text-muted-foreground" />
                  <p className="font-medium">Millpond loop</p>
                </div>
                <p className="mt-2 text-sm text-muted-foreground">
                  3.4 km · 41 min · Mostly flat · One steep kerb at Bridge Street
                </p>
                <Button className="mt-4 w-full">Start walk</Button>
              </div>
              <div className="rounded-xl border border-border bg-card p-4">
                <p className="font-medium">This week</p>
                <p className="mt-1 text-sm text-muted-foreground">5 walks · 18.9 km · 21-day streak</p>
              </div>
            </div>
          </Iphone15ProMockup>
        </section>

        {/* Integrations orbit */}
        <section className="border-y border-border bg-card">
          <div className="mx-auto grid w-full max-w-7xl items-center gap-12 px-4 py-24 sm:px-6 lg:grid-cols-2">
            <div className="relative flex items-center justify-center overflow-hidden rounded-xl border border-border bg-background py-10">
              <OrbitingCircles
                radius={150}
                duration={36}
                iconSize={52}
                center={
                  <span className="flex h-16 w-16 items-center justify-center rounded-full border border-border bg-card">
                    <Footprints className="h-7 w-7" />
                  </span>
                }
              >
                {ORBIT_LABELS.map((label) => (
                  <span
                    key={label}
                    className="flex h-full w-full items-center justify-center rounded-full border border-border bg-card px-1 text-center text-[10px] font-medium"
                  >
                    {label}
                  </span>
                ))}
              </OrbitingCircles>
            </div>
            <div>
              <h2 className="text-3xl font-semibold tracking-tight">It reads the day around the walk</h2>
              <p className="mt-4 leading-relaxed text-muted-foreground">
                Amble connects — with your permission, one service at a time — to your calendar,
                the weather forecast, transit times and your health app. That is how it knows the
                45 minutes before the school run is really 38, and that the 16:40 train gives you
                a longer loop than the 16:10.
              </p>
              <ul className="mt-6 space-y-3 text-sm">
                {[
                  "Calendar: finds real gaps, including travel time at both ends",
                  "Weather: hourly rain and wind for the exact route, not the nearest city",
                  "Transit: ends loops at stations when a walk becomes a commute",
                  "Health: step and distance totals written back, nothing else read",
                ].map((item) => (
                  <li key={item} className="flex gap-2">
                    <Sparkle className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
                    <span className="text-muted-foreground">{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* Activity feed + features */}
        <section id="activity" className="mx-auto grid w-full max-w-7xl gap-12 px-4 py-24 sm:px-6 lg:grid-cols-[380px_1fr]">
          <div>
            <h2 className="text-3xl font-semibold tracking-tight">A week, as it happened</h2>
            <p className="mt-3 text-muted-foreground">
              Amble's home feed is a plain record: walks finished, plans adjusted, routes friends
              sent you. No badges to chase beyond the streak you already care about.
            </p>
            <AnimatedList
              className="mt-8"
              maxVisible={5}
              items={FEED.map((item) => (
                <article
                  key={item.title}
                  className="flex gap-3 rounded-xl border border-border bg-card p-4"
                >
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground">
                    {item.icon}
                  </span>
                  <div className="min-w-0">
                    <p className="font-medium">{item.title}</p>
                    <p className="mt-0.5 text-sm text-muted-foreground">{item.body}</p>
                    <p className="mt-1 text-xs text-muted-foreground">{item.time}</p>
                  </div>
                </article>
              ))}
            />
          </div>
          <div className="grid content-start gap-4 sm:grid-cols-2">
            {FEATURES.map((feature) => (
              <MagicCard key={feature.title} className="rounded-xl">
                <div className="p-6">
                  <h3 className="font-semibold tracking-tight">{feature.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{feature.body}</p>
                </div>
              </MagicCard>
            ))}
          </div>
        </section>

        {/* Ripple CTA */}
        <section id="download" className="relative overflow-hidden border-t border-border">
          <div className="relative mx-auto flex w-full max-w-3xl flex-col items-center px-4 py-24 text-center sm:px-6">
            <Ripple rings={6} size={200} className="mb-4">
              <Footprints className="h-7 w-7" />
            </Ripple>
            <h2 className="text-3xl font-semibold tracking-tight text-balance">
              Your next walk is already on the map
            </h2>
            <p className="mt-4 max-w-xl text-muted-foreground">
              Download Amble, stand on your doorstep, and tell it how long you have. The first
              loop takes under a minute to draw. Premium — offline maps and family sharing — is
              £2.99 a month, and the free version keeps every route feature.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Button size="lg">Download for iOS</Button>
              <Button size="lg" variant="outline">Download for Android</Button>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-border">
        <div className="mx-auto flex w-full max-w-7xl flex-col gap-4 px-4 py-10 text-sm text-muted-foreground sm:px-6 md:flex-row md:items-center md:justify-between">
          <p>
            <span className="font-medium text-foreground">Amble</span> — made by Northpath Software,
            Sheffield.
          </p>
          <nav aria-label="Footer" className="flex flex-wrap gap-x-6 gap-y-2">
            <a href="#activity" className="transition-colors hover:text-foreground">The feed</a>
            <a href="#download" className="transition-colors hover:text-foreground">Download</a>
            <a href="#" className="transition-colors hover:text-foreground">Privacy</a>
            <a href="#" className="transition-colors hover:text-foreground">Route data sources</a>
          </nav>
          <p>© 2026 Northpath Software Ltd.</p>
        </div>
      </footer>
    </div>
  );
}
