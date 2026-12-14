# Motion, Hover & Parallax (v13)

Tactile craft is a system, not decoration. Everything here is GPU-only
(`transform`, `opacity`, `clip-path`, CSS custom properties), gated
behind `@media (hover: hover) and (pointer: fine)` where it is
pointer-driven, and collapses cleanly under
`prefers-reduced-motion: reduce`. Motion tiers (chosen in the
DesignBrief): **0** = workspace/utility (reveals off, hover states only),
**1** = standard marketing (reveals + hover craft), **2** = showcase
(parallax planes + at most one pinned stage).

Timing tokens: `--ease-expo: cubic-bezier(0.22, 1, 0.36, 1)`;
micro 160ms · standard 240ms · reveal 480ms. Never `transition: all`
(lint bans it); never animate `top/left/width/height` (lint bans
layout-property transitions).

## 1. Signature hover library

### Pointer-tracked spotlight (cards)
```css
.spotlight-card { position:relative; }
.spotlight-card::before {
  content:""; position:absolute; inset:0; border-radius:inherit; opacity:0;
  background: radial-gradient(320px circle at var(--mouse-x, 50%) var(--mouse-y, 50%), var(--glow), transparent 65%);
  transition: opacity 240ms var(--ease-expo); pointer-events:none;
}
@media (hover:hover) and (pointer:fine) {
  .spotlight-card:hover::before { opacity:1; }
}
```
One delegated pointermove listener sets `--mouse-x/--mouse-y` on the
hovered card (never one listener per card).

### Tactile buttons
```css
.btn-primary { transition: transform 160ms var(--ease-expo), box-shadow 240ms var(--ease-expo), background-color 160ms; }
.btn-primary:hover { transform: translateY(-1px); box-shadow: 0 6px 20px -6px var(--glow); }
.btn-primary:active { transform: scale(0.98); }
.btn-primary .arrow { transition: transform 200ms var(--ease-expo); }
.btn-primary:hover .arrow { transform: translateX(3px); }
```
Shimmer sweep (hero variant only): a `::after` gradient translating
`translateX(-150%) → 150%` on hover, 600ms, once per hover.

### Editorial media frame
```css
.media-frame { overflow:hidden; border:1px solid var(--border); border-radius: var(--radius); }
.media-frame img { transition: transform 600ms var(--ease-expo); }
.media-frame:hover img { transform: scale(1.04); }
.media-frame figcaption { transform: translateY(4px); opacity:0.75; transition: all; /* no — see below */ }
```
Caption glide uses `transform` + `opacity` transitions only (the line
above is the anti-pattern; write `transition: transform 300ms
var(--ease-expo), opacity 300ms;` and hover to `translateY(0);
opacity:1`).

### Ledger rows
Row hover: background shifts to `--surface`, a 2px left accent bar
scales in (`transform: scaleY`), secondary actions fade/slide in via
`group-hover` / `group-focus-within` (keyboard parity is mandatory —
hover-only affordances are an accessibility failure).

### Magnetic pill / nav indicator
One absolutely-positioned pill translated with `translate3d` to the
active link's `offsetLeft/offsetWidth` (React: Motion `layoutId`;
vanilla: measure + transform). 280ms expo. Never width-animate the
pill itself — scale a unit pill or re-measure on resize.

## 2. Multi-plane parallax engine (Tier 2)

One shared rAF loop, lerp smoothing, `translate3d` only:
```js
const planes = [...document.querySelectorAll('[data-parallax]')];
let target = 0, current = 0;
const damp = () => (window.innerWidth < 768 ? 0.5 : 1);
function tick() {
  target = window.scrollY;
  current += (target - current) * 0.085;
  for (const el of planes) {
    if (!el._inView) continue;
    const speed = parseFloat(el.dataset.parallax) * damp();
    el.style.transform = `translate3d(0, ${(-current * speed).toFixed(1)}px, 0)`;
  }
  requestAnimationFrame(tick);
}
```
Rules:
- Speeds: `0.12` atmospheric backdrop · `0.24` midground · `0` anchored
  text (omit the attribute) · `-0.16…-0.18` counter-drifting cutout.
- `IntersectionObserver` toggles `_inView` — off-screen planes cost zero.
- `background-attachment: fixed` is banned (lint) — it is not parallax,
  it is a mobile bug.
- React/Motion: `useScroll` + `useTransform` + `useSpring` per plane is
  acceptable; GSAP ScrollTrigger with `scrub: 0.5` likewise. The lerp
  constant and speed vocabulary stay the same across stacks.

## 3. Sticky scroll-pinned storytelling stage (max 1 per page)

A `200vh–240vh` section; the inner stage is `position: sticky; top: 0;
height: 100svh`. Scroll progress `p = clamp((scrollY - start) /
(sectionHeight - vh), 0, 1)` drives chapter cross-fades and layer
separation via the same rAF loop (set `--p` on the section; CSS does
the rest with `opacity`/`transform` keyed off `--p` where possible).
Under `prefers-reduced-motion: reduce`: the section becomes
`height: auto`, the stage static, chapters stack vertically at full
opacity. A second pinned stage on one page is a lint-level smell —
split the page instead.

## 4. Reveals & vector motion

- Masked reveals: `clip-path: inset(0 0 12% 0)` → `inset(0)` on enter,
  480ms expo, via IntersectionObserver adding `.in`.
- Stagger: ≤ 350ms total across a group; **above-the-fold hero content
  starts at `opacity: 1`** — never gate the LCP on an animation.
- SVG schematics: `stroke-dasharray/dashoffset` draw-in on enter;
  pulses travel via `offset-path` or dashoffset loops, GPU-cheap.
- Reduced motion: every reveal has a `reduce` fallback that renders the
  end state immediately (verify.mjs emulates this and fails stuck
  `opacity: 0` content).

## 5. Interaction timing principles (v19, distilled)

Distilled in own words from studying frame-by-frame interaction
breakdowns (60fps.design is the reference habit: slow a gesture down
until its phases separate). No breakdowns, recordings, or timings are
copied — the principles below are the transferable part. Note that
such galleries' material is for study; do not redistribute their
recordings or frame grabs in projects.

### Decompose every gesture: trigger → start → move → settle
- **Trigger:** the input event (pointerdown, scroll threshold, key).
  Feedback that acknowledges the trigger lands within one frame
  (~16ms): pressed state, highlight, haptic where available. Silence
  after a trigger reads as "broken", however good the rest is.
- **Start:** the first visible motion. Ease-out from rest; nothing
  accelerates from zero slowly unless mass demands it. Start delay
  above ~80ms needs a reason (intent disambiguation, e.g. drag vs tap).
- **Move:** the tracked phase. Direct manipulation must track the
  pointer 1:1 with no smoothing lag; indirect motion (reveals,
  transitions) follows the token easings.
- **Settle:** arrival. Overshoot is information — a small spring settle
  says "physical object", a hard stop says "state change". Pick per
  element and stay consistent; settle must end exactly on the final
  layout value (no sub-pixel drift, no layout shift after arrival).

### Sheet / drag resistance
- Dragging past a boundary should resist, not stop dead or follow
  freely: apply diminishing translation (e.g. `offset * 0.35` beyond
  the edge, rubber-banding harder the further it goes) so the surface
  feels attached to something.
- Release decides by **velocity + position**, not position alone: a
  fast flick from 20% dismisses; a slow drag to 60% and release may
  settle back. Thresholds around 40–50% travel or ~500px/s velocity
  are sane starting points — tune per surface, record in the spec (§6).
- During drag, the backdrop scrim opacity tracks progress; on settle
  it completes with the same spring so the two never disagree.

### Success-state sequencing
- Confirm in order: (1) the control acknowledges (pressed/loading),
  (2) the result appears in place (check, inline message), (3) only
  then does surrounding UI move on (navigate, collapse, toast).
  Reversing 2 and 3 — navigating before confirming — makes users
  unsure anything happened.
- Loading shorter than ~300ms should not flash a spinner; hold the
  pressed state, then show success. Loading longer than ~1s needs
  progress or skeleton, not a frozen control.
- Error is a settle state too: shake is banned as sole signal; pair
  motion with text, colour-token change, and focus movement.

### Gesture vocabulary (name them in specs)
Tap · long-press (with progress ring if it commits) · drag (1:1) ·
flick/swipe (velocity-decided) · pinch (scale about centroid) ·
pull-to-refresh (resistance + threshold + settle) · edge-swipe-back
(parallax the outgoing page at 0.3×). Every gesture needs a
non-gesture equivalent (button, menu item) for keyboard/switch users,
and a reduced-motion path that reaches the same end state.

## 6. Motion spec template (v19)

Idea adapted from motionin.design's spec-sheet format — template only,
written in kit terms; no specs copied. Write one per non-trivial
interaction before building it; file it in the project brief.

```md
### Motion spec: <name>
- Trigger: <event> · Tier: 0/1/2 · Recipe: <§7 name or custom>
- States: rest → pressed → dragging → settling → done (+ error)
- Physics: duration token / spring (stiffness, damping) / easing token
- Resistance & thresholds: <rubber-band factor, dismiss %/velocity>
- Mobile: <touch target, gesture conflicts, scroll chaining>
- Reduced motion: <instant end-state behaviour>
- Perf budget: transform/opacity only; ≤1 rAF loop; no layout reads
  per frame; measured on <device> at 60fps
- A11y: focus order during/after, aria-live announcements, keyboard path
```

## 7. Motion recipe catalog (motion/react)

Wiring note: library components may import from `motion/react`
(the `motion` package) alongside `react` and `lucide-react` — see
`sections/FaqAccordionSection.tsx`, `PricingToggleSection.tsx`,
`StatsBand.tsx`. Durations map to tokens: fast 150ms
(`--duration-fast`), normal 250ms, slow 450ms, cinematic 800ms;
easings `--ease-out` cubic-bezier(0.2,0,0,1), `--ease-snappy`,
`--ease-spring`. In motion/react, pass the same numbers
(`duration: 0.25, ease: [0.2, 0, 0, 1]`) or a spring. Every recipe
checks `useReducedMotion()` and renders the end state instantly.

1. **layoutId transitions** — shared-element morph between two states
   (tab pill, toggle, card→detail). One `layoutId` per concept, unique
   per instance (`${id}-pill`). Animate transform/opacity only; the
   pill in `PricingToggleSection` is the reference implementation.
2. **AnimatePresence patterns** — enter/exit pairs for accordions,
   toasts, route panels. `initial={false}` on first paint (no LCP
   gating); exit shorter than enter (exit ≈ 0.7× enter duration);
   `mode="wait"` only when overlap would confuse, else popLayout.
3. **Scroll-linked** — `useScroll` + `useTransform` + `useSpring`
   (stiffness ~90, damping ~25) for parallax planes and progress
   bars; speeds per §2 vocabulary; `useInView` once:true for reveals.
4. **Magnetic hover** — pointer-fine only: translate toward cursor by
   ≤6px with spring return on leave; never on touch, never moves the
   hit target out from under the pointer (transform the inner label,
   keep the button box still).
5. **Cursor follower** — Tier 2 only, decorative, `pointer-events:
   none`, lerp 0.15–0.2, scales on interactive hover via data
   attribute; hidden on touch and reduced motion; never replaces the
   native cursor on form controls.
6. **Marquee pause** — pause on hover AND focus-within; duplicated
   track `aria-hidden`; reduced motion = static wrapped row (see
   `magicui/Marquee.tsx`).
7. **Number ticker spring** — count to the real value on first view,
   1.2s ease-out, tabular numerals, final value server-rendered so
   no-JS/reduced-motion/SEO see the truth (`sections/StatsBand.tsx`).
   Never count to an invented number — the honesty gate applies to
   animated proof exactly as to static proof.
8. **Stagger grids** — parent variants, `staggerChildren: 0.04–0.06`,
   total ≤350ms (§4); children rise 8–12px + fade; above-the-fold
   grids render visible and skip the stagger.
9. **Sheet drag** — `drag="y"`, `dragElastic: 0.35` past bounds,
   velocity+position dismiss per §5, scrim opacity via
   `useTransform(dragY, …)`; focus trap + Escape parity mandatory.
10. **Success sequence** — control state machine idle→submitting→
    success/error with in-place confirmation before navigation (§5);
    `sections/NewsletterSection.tsx` is the reference shape.

Budget: one pinned stage (§3), one cursor follower, one marquee per
page maximum. If two recipes compete for attention, cut the weaker —
motion is a hierarchy signal, not decoration density.
