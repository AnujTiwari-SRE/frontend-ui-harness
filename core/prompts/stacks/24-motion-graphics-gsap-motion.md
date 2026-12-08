# Domain Rules — Motion Graphics (Motion, GSAP, Lottie, Rive, Remotion)

Applies with: core/AGENTS.md, core/DESIGN.md, core/tokens.css. Tokens are the contract — every colour, duration and easing named here is a token, never a literal.

## Strict rules
- Tool choice follows skills/ui-motion's matrix: CSS first, Motion (motion/react) for React UI, GSAP for editorial timelines, Lottie/Rive for pre-authored vector, Remotion for rendered video. Never mix two timeline engines on one element.
- GSAP: register plugins once (ScrollTrigger, SplitText, MorphSVG, DrawSVG, Flip — all free in 3.13+). In React use useGSAP with scope; everywhere gate with gsap.matchMedia("(prefers-reduced-motion: no-preference)").
- Motion: MotionConfig reducedMotion="user" wraps the app; AnimatePresence for mount/unmount; layoutId only for genuine shared elements (tab pill, selected card).
- Tokens own time: durations/easings are --duration-* / --ease-* in CSS and mirrored constants in JS. No magic millisecond numbers in timelines.
- GPU props only (transform, opacity, clip-path, filter). Stagger totals <= 350ms. Above-fold content never waits at opacity 0.
- Lottie/Rive: lazy player, IntersectionObserver pause, static first frame under reduced motion.
- Remotion: frame-pure — useCurrentFrame + spring/interpolate; no timers, no CSS transitions, no rAF.

## Bad vs. Good
BAD:
```
gsap.to(".hero", { width: 600, duration: 2.7, ease: "bounce.out", repeat: -1 })
```
GOOD:
```
useGSAP(() => { const mm = gsap.matchMedia(); mm.add("(prefers-reduced-motion: no-preference)", () => {
  gsap.from(".hero-line", { y: 24, opacity: 0, duration: 0.45, ease: "power3.out", stagger: 0.06 })
}) }, { scope: containerRef })
```

## Composition notes
Golden components and manifest primitives are the vocabulary of this stack: compose them before creating anything new, and route every new pattern through the Architect blueprint so the next agent inherits it as a reusable block. When this rulebook and a Golden component disagree, the Golden component is the living example and the rulebook is updated — never the reverse in silence. Keep files scoped (2-4 per task, per the Context Packet), keep copy realistic and domain-specific, and keep every interactive surface complete: hover, focus-visible, loading, empty and error states ship together on the first pass, in this stack's idiom but with the same user-visible behaviour as every other stack in the harness.

## Verification
Run bash scripts/lint-ui.sh on touched files, then node verification/verify.mjs for any rendered surface (motion/chart audits included). A rulebook never overrides AGENTS.md.
