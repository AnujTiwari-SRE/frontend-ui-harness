# Aceternity / Magic UI Kit — components, interactions, templates (v17)

**Coverage rule:** everything these two libraries are known for that
shadcn/ui does not provide is in the harness — as **original, token-driven
re-implementations** written for the kit (never vendored source; Magic UI is
MIT, Aceternity is a commercial library — the harness writes its own either
way, in one code style). Canonical files: `core/components-library/aceternity/`
and `core/components-library/magicui/`; React projects receive them at
`src/components/library/{aceternity,magicui}/`. Templates live in
`core/components-library/templates/{aceternity,magicui}/`.

## Mandatory adaptation contract (applies to every item below)

- **Token-driven:** every colour, border, beam, particle and glow derives
  from semantic OKLCH variables (`--primary`, `--accent`, `--glow`,
  `--border`, `--chart-1..5`, subtle status pairs). No hardcoded hex/RGB, no
  raw Tailwind palette classes, and **no unrequested purple/violet
  gradients** — spectrum effects are built from the chart tokens.
- **Composable:** components expose `variant`, `speed`, `intensity`,
  `interactive`, `showPattern`, `radius`, `className` and render slots as
  applicable; restyle via props or `:root` overrides, not source edits.
- **GPU-only motion:** `transform`, `opacity`, `clip-path` only. Canvas/SVG/
  marquee loops are gated by IntersectionObserver and stop off-screen;
  pointer tracking is guarded by `@media (hover: hover) and (pointer: fine)`
  (or the matchMedia equivalent); every animated item has a clean static
  layout under `prefers-reduced-motion: reduce`.
- **Kinetic type:** above-the-fold H1 text is readable on first paint —
  effects animate secondary spans/words, never gate a headline at opacity 0.
- **Tier law:** these are Tier 1-2 marketing/showcase tools. Workspaces and
  dashboards stay Tier 0 (see ui-motion).

## Aceternity checklist (50 files)

### Backgrounds & surfaces
| Item | File | Notes |
|---|---|---|
| Grid / Small-Grid / Dot backgrounds | `GridAndDotBackgrounds.tsx` | exports GridBackground, SmallGridBackground, DotBackground; radial-faded, token hairlines |
| AuroraBackground | `AuroraBackground.tsx` | blurred token colour fields, slow drift, static under reduced motion |
| BackgroundBeams | `BackgroundBeams.tsx` | SVG beams, one animated dash beam in `--primary` |
| BackgroundBeamsWithCollision | `BackgroundBeamsWithCollision.tsx` | falling beams + bottom burst glow |
| LampEffect | `LampEffect.tsx` | light cone from `--primary`, in-view reveal |
| Meteors | `Meteors.tsx` | seeded meteors, IO-gated |
| SparklesSurface | `SparklesSurface.tsx` | twinkling spans, density prop (canvas-free) |
| Vortex / WavyBackground | `Vortex.tsx` | **composition:** both exports in one file — rotating conic rings + wavy SVG paths |
| GlowingStarsCard | `GlowingStarsCard.tsx` | star grid + pointer glow |
| Spotlight (hero) | `Spotlight.tsx` | radial light cone, fill left/right/center |
| ShootingStars + StarsBackground | `ShootingStars.tsx` | **composition:** both exports in one file; diagonal streaks + twinkling field |
| CanvasRevealEffect | `CanvasRevealEffect.tsx` | canvas dot matrix; colours read from computed `--primary`/`--chart-2` at runtime |

### Cards, containers & media
| Item | File | Notes |
|---|---|---|
| ThreeDCard (+ ThreeDItem) | `ThreeDCard.tsx` | perspective tilt, layered translateZ, hover-media guarded |
| CardSpotlight | `CardSpotlight.tsx` | pointer-tracked radial spotlight |
| EvervaultMatrixCard | `EvervaultMatrixCard.tsx` | character matrix randomises on hover |
| FocusCards | `FocusCards.tsx` | hover one → siblings blur/dim |
| WobbleCard | `WobbleCard.tsx` | pointer wobble, springs back |
| GlareCard | `GlareCard.tsx` | token glare layer at pointer |
| BentoGrid + BentoGridItem | `BentoGrid.tsx` | 3-col bento with span props |
| StickyScrollReveal | `StickyScrollReveal.tsx` | narrative + sticky visual stage |
| ContainerScroll | `ContainerScroll.tsx` | scroll-driven perspective frame |
| MacbookScroll | `MacbookScroll.tsx` | lid-open scroll showcase |
| HeroParallax | `HeroParallax.tsx` | counter-drifting product rows |
| CompareSlider | `CompareSlider.tsx` | draggable before/after, keyboard slider |
| TracingBeam | `TracingBeam.tsx` | scroll-filled vertical beam (scaleY) |
| Timeline | `Timeline.tsx` | IO-revealed milestone rail |
| LensZoom | `LensZoom.tsx` | magnifier lens over an image slot |
| AppleCardsCarousel | `AppleCardsCarousel.tsx` | snap deck + expandable modal |
| InfiniteMovingCards | `InfiniteMovingCards.tsx` | testimonial marquee, pause on hover |
| LayoutGrid | `LayoutGrid.tsx` | click-to-expand card grid |
| ImagesSlider | `ImagesSlider.tsx` | autoplay crossfade slider, keyboard + dots |

### Navigation, overlays & buttons
| Item | File | Notes |
|---|---|---|
| FloatingDock | `FloatingDock.tsx` | magnification dock + mobile pill |
| FloatingNavbar | `FloatingNavbar.tsx` | hides on scroll down, reveals on up |
| ResizableNavbar | `ResizableNavbar.tsx` | exports ResizableNavbar, NavBody, NavItems, MobileNav; shrinks on scroll |
| NavbarMenu | `NavbarMenu.tsx` | exports NavbarMenu, MenuItem, HoveredLink; animated preview panel |
| MultiStepLoader | `MultiStepLoader.tsx` | staged checklist overlay |
| AnimatedModal | `AnimatedModal.tsx` | exports Modal, ModalTrigger, ModalBody, ModalContent, ModalFooter |
| MovingBorderButton | `MovingBorderButton.tsx` | rotating conic border beam in `--primary` |
| StatefulButton | `StatefulButton.tsx` | idle → loading → success morph, success subtle pair |
| LinkPreview | `LinkPreview.tsx` | hover/focus preview popover |
| FollowingPointer | `FollowingPointer.tsx` | cursor follower dot + label |
| AnimatedTooltip | `AnimatedTooltip.tsx` | avatar stack with springy tooltip |

### Kinetic typography
| Item | File | Notes |
|---|---|---|
| TextGenerateEffect | `TextGenerateEffect.tsx` | staggered word reveal from opacity .3 (readable first paint) |
| FlipWords | `FlipWords.tsx` | word cycling, reduced-motion plain swap |
| TypewriterEffect (+ Smooth) | `TypewriterEffect.tsx` | char typing + cursor; smooth word variant |
| HighlightText | `HighlightText.tsx` | in-view scaleX highlight sweep behind text |
| CoverSparkleText | `CoverSparkleText.tsx` | sparkles pop around text |
| TextHoverEffect | `TextHoverEffect.tsx` | pointer-masked stroke reveal |
| EncryptedText | `EncryptedText.tsx` | left-to-right decrypt on view |
| PlaceholdersAndVanishInput | `PlaceholdersAndVanishInput.tsx` | cycling placeholders; value vanishes on submit |

### Compositions & exclusions (no silent omissions)
- **Signup / spotlight input form** — *composition, not a file:* compose
  `Field` + `Input` (ui primitives) inside a `CardSpotlight` or
  `GlowingStarsCard` with a `StatefulButton` submit; that is exactly the
  upstream pattern rebuilt from harness parts.
- **WavyBackground, StarsBackground** — composed into `Vortex.tsx` /
  `ShootingStars.tsx` as second exports (counted above).
- Nothing else in the Aceternity catalog is omitted; purely decorative
  one-off demos on their site (single-page showcases) are covered by the
  templates below.

## Magic UI checklist (41 files)

### Spatial visuals, beams & feeds
| Item | File | Notes |
|---|---|---|
| AnimatedBeam | `AnimatedBeam.tsx` | ref-to-ref curved SVG connector, ResizeObserver-measured, gradient `--primary` → `--chart-2` |
| OrbitingCircles | `OrbitingCircles.tsx` | orbital rings, counter-rotated icons |
| InteractiveGlobe | `InteractiveGlobe.tsx` | lightweight canvas orthographic globe, drag to rotate, token colour read at runtime — no globe library |
| IconCloud | `IconCloud.tsx` | rotating pseudo-3D icon sphere (DOM) |
| Marquee | `Marquee.tsx` | horizontal/vertical, pause on hover |
| AnimatedList | `AnimatedList.tsx` | staggered live feed |
| ConfettiTrigger / CoolMode | `ConfettiTrigger.tsx` | **composition:** both exports in one file |
| ScratchToReveal | `ScratchToReveal.tsx` | canvas scratch-off with completion threshold |

### Cards, borders & patterns
| Item | File | Notes |
|---|---|---|
| MagicCard | `MagicCard.tsx` | pointer-tracked spotlight border + surface |
| BorderBeam | `BorderBeam.tsx` | perimeter light streak (rotating conic rim) |
| NeonGradientCard | `NeonGradientCard.tsx` | glow border from chart tokens |
| MagicBentoGrid (+ MagicBentoCard) | `MagicBentoGrid.tsx` | bento with background visual slot |
| RetroGrid | `RetroGrid.tsx` | perspective horizon grid |
| DotPattern | `DotPattern.tsx` | SVG dot pattern (data-illustration) |
| GridPattern | `GridPattern.tsx` | SVG grid pattern + highlighted squares |
| FlickeringGrid | `FlickeringGrid.tsx` | canvas flicker grid, IO-gated |
| Ripple | `Ripple.tsx` | concentric expanding rings |
| Particles | `Particles.tsx` | canvas particle field, DPR-capped, IO-gated |

### Buttons, dock & telemetry
| Item | File | Notes |
|---|---|---|
| ShimmerButton | `ShimmerButton.tsx` | looping shimmer sweep |
| ShinyButton | `ShinyButton.tsx` | pointer-follow shine |
| PulsatingButton | `PulsatingButton.tsx` | pulsing ring in `--primary` |
| InteractiveHoverButton | `InteractiveHoverButton.tsx` | expanding dot + label swap |
| RainbowButton | `RainbowButton.tsx` | spectrum from `--chart-1..5` only |
| MagicDock | `MagicDock.tsx` | distance-based magnification dock |
| NumberTicker | `NumberTicker.tsx` | in-view count-up, tabular-nums |
| AnimatedCircularProgressBar | `AnimatedCircularProgressBar.tsx` | SVG progress ring |
| FileTree | `FileTree.tsx` | collapsible directory explorer |

### Mockups & text
| Item | File | Notes |
|---|---|---|
| SafariMockup | `SafariMockup.tsx` | browser frame + URL pill + viewport slot |
| Iphone15ProMockup | `Iphone15ProMockup.tsx` | device frame with dynamic island |
| AndroidMockup | `AndroidMockup.tsx` | device frame with punch-hole camera |
| HeroVideoDialog | `HeroVideoDialog.tsx` | thumbnail + accessible modal player |
| BlurFade | `BlurFade.tsx` | staggered blur/fade entrance |
| WordRotate | `WordRotate.tsx` | vertical word roll |
| TypingAnimation | `TypingAnimation.tsx` | typewriter with cursor |
| ScrollTextReveal | `ScrollTextReveal.tsx` | scroll-progress word opacity |
| SparklesText | `SparklesText.tsx` | sparkle pops around text |
| HyperText | `HyperText.tsx` | scramble-on-hover mono text |
| LineShadowText | `LineShadowText.tsx` | striped shadow text |
| AnimatedGradientText | `AnimatedGradientText.tsx` | animated chart-token gradient text |
| AvatarCircles | `AvatarCircles.tsx` | overlapping avatars + count |
| TweetCard | `TweetCard.tsx` | social post card composition |

## Page templates (compositions, not monoliths)

| Template | File | Composes |
|---|---|---|
| AceternityAgencyLandingPage | `templates/aceternity/AceternityAgencyLandingPage.tsx` | FloatingNavbar, HeroParallax, BentoGrid, StickyScrollReveal, CompareSlider, PricingTierMatrix, Accordion FAQ |
| AceternityProductLaunchPage | `templates/aceternity/AceternityProductLaunchPage.tsx` | LampEffect/BackgroundBeams hero, waitlist (Input + StatefulButton), MacbookScroll, TracingBeam changelog |
| AceternityStudioPortfolioPage | `templates/aceternity/AceternityStudioPortfolioPage.tsx` | FocusCards, Timeline, FloatingDock, dot background |
| MagicDevToolsLandingPage | `templates/magicui/MagicDevToolsLandingPage.tsx` | DotPattern hero, AnimatedGradientText, AnimatedBeam diagram, Safari/iPhone mockups, NumberTicker, Marquee, PricingTierMatrix |
| MagicMobileAppPage | `templates/magicui/MagicMobileAppPage.tsx` | Iphone15ProMockup, OrbitingCircles, AnimatedList, Ripple CTA, MagicCard |
| MagicOpenSourceShowcasePage | `templates/magicui/MagicOpenSourceShowcasePage.tsx` | FileTree, CodePreviewCard, BorderBeam cards, NumberTicker stats |

Templates render with internal demo data constants (real domain copy) and
take no required props — restyle by swapping the data and the project tokens.

## Vanilla equivalents (scoped)

`core/components-library/vanilla/` carries compact standalone HTML/CSS/JS
versions of five representative items — `code-preview-card.html`,
`command-palette-list.html`, `marquee.html`, `magic-card-spotlight.html`,
`floating-dock.html` — plus the universal scrollbar, which is pure CSS and
therefore identical in vanilla (import `tokens.css`). The remaining ~115
items are React-only: they depend on hooks, canvas lifecycles or Radix
primitives, and a line-by-line vanilla port would double the maintenance
surface for no behavioural gain. Stack 01 projects compose the same visual
language from `components.css` classes + these five references.

## Usage

```tsx
import { BentoGrid, BentoGridItem } from "@/components/library/aceternity/BentoGrid";
import { MagicCard } from "@/components/library/magicui/MagicCard";
import { AceternityAgencyLandingPage } from "@/components/library/templates/aceternity/AceternityAgencyLandingPage";
```

Homepage-Preservation Mode applies unchanged: when syncing an existing site,
the site's extracted tokens drive every library item exactly as they drive
the primitives — that is the point of the token contract.
