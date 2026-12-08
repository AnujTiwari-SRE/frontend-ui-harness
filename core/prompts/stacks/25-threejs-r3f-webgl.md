# Domain Rules — Three.js / React Three Fiber / WebGL

Applies with: core/AGENTS.md, core/DESIGN.md, core/tokens.css. Tokens are the contract — every colour, duration and easing named here is a token, never a literal.

## Strict rules
- Performance budget first: dpr={[1, 2]} always; target < 500k triangles and < 30 draw calls for decorative scenes; one directional + ambient light before any post-processing.
- R3F: <Canvas frameloop="demand"> for static-until-interaction scenes; invalidate() on state change instead of a perpetual loop. Pause rendering when the canvas is offscreen (IntersectionObserver / useInView) or the tab is hidden.
- Disposal is mandatory: geometries, materials and textures dispose on unmount (R3F auto-disposes primitives created in JSX; imperative assets need explicit dispose in effect cleanup).
- Reduced motion: no auto-rotation or camera drift when prefers-reduced-motion — render one composed still frame.
- Fallbacks: wrap the canvas in a WebGL support check; on failure render the token-styled CSS/static fallback (same content, no canvas). Never a blank box.
- Colours/materials read from the design tokens (read CSS variables at init) — no hex scattered through scene files; lint's raw-colour rule applies to scene code too.
- Post-processing (EffectComposer, bloom, DOF) requires an explicit perf justification in the Architect blueprint; default is none.

## Bad vs. Good
BAD:
```
<Canvas dpr={3}><mesh><boxGeometry/><meshStandardMaterial color="#ff00aa"/></mesh></Canvas> // perpetual loop, no fallback
```
GOOD:
```
<Canvas dpr={[1, 2]} frameloop="demand" camera={{ position: [0, 1.2, 4] }}>
  <ProductModel /> {/* materials coloured from var(--chart-1)/tokens, disposed on unmount */}
</Canvas> {/* wrapped in a WebGL check with a bg-card static fallback, still frame under reduced motion */}
```

## Composition notes
Golden components and manifest primitives are the vocabulary of this stack: compose them before creating anything new, and route every new pattern through the Architect blueprint so the next agent inherits it as a reusable block. When this rulebook and a Golden component disagree, the Golden component is the living example and the rulebook is updated — never the reverse in silence. Keep files scoped (2-4 per task, per the Context Packet), keep copy realistic and domain-specific, and keep every interactive surface complete: hover, focus-visible, loading, empty and error states ship together on the first pass, in this stack's idiom but with the same user-visible behaviour as every other stack in the harness.

## Verification
Run bash scripts/lint-ui.sh on touched files, then node verification/verify.mjs for any rendered surface (motion/chart audits included). A rulebook never overrides AGENTS.md.
