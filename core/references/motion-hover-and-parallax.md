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
