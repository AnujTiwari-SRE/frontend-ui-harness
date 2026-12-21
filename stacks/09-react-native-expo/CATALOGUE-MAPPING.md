# Catalogue mapping — stack 09 (Expo): web != native

The catalogue (`core/components-library/catalogue.json`, 1,340 components)
carries `frameworks: {react, next, vue, svelte, astro, vanilla}`. There is
no `expo`/`react-native` route and no component in it can be imported into
React Native: DOM elements, CSS, hover and web ARIA do not exist on native.
Claiming a catalogue component was "used" on Expo via a web import would be
a false claim, so the harness defines the native route explicitly:

## Native route (what counts as evidence)

For each planned `catalogue_id` in an `expo` brief:

1. **Clean-room native port** in `components/native/<Name>.tsx`, rebuilt
   from the pattern (layout, states, copy shape) with RN primitives,
   semantic token classes and Lucide RN icons — not a copy of web JSX/CSS.
2. **Header comment** `// catalogue-id: <id>` in the port file, naming the
   catalogue pattern it ports (attribution/licence stay with the catalogue
   entry; the port is original native code).
3. **Real import** of the port by a screen/component in `app/` or
   `components/` (binding used, not just imported).
4. **Marker** `testID="component:<id>"` on the port's root element (native
   form of `data-component="<id>"`).

`scripts/check-component-plan.mjs` verifies 2+3+4 for `stack: "expo"`;
marker-only, comment-only, or an unused port all FAIL. The brief validator
warns `stack-framework` for planned ids on expo unless the brief records
`fallback_reason: "stack-constraint"` with a note that ids are native ports
— audited, never silent. Source-mix quota: no catalogue family is
coverable on expo (no native route exists yet), so quota families are
auto-excepted with reasons in `brief_audit`; do not claim quota credit for
native ports until a native catalogue exists.

## Pattern mapping guidance

| Web pattern family | Native form |
|---|---|
| nav / header / footer | Expo Router stack header + tab bar; theme toggle in header |
| hero / sections / bento | ScrollView sections, one column; no hover, no parallax pinning |
| dialog / sheet / drawer | RN Modal / bottom sheet pattern; never hand-rolled overlay without focus + dismiss handling |
| table / data grid | FlatList rows; wide data becomes stacked label/value rows |
| form | TextInput (16pt+ text), labelled, error text linked by accessibility |
| chart | Native chart lib or token-coloured Views; direct labels, never colour-only |
| animation / scroll effects | Reanimated + Gesture Handler; reduced-motion settled state |
| theme toggle | `components/ThemeToggle.tsx` in this starter (already native) |

Golden pattern shipped here: `components/GoldenCard.tsx` (card + status
badge + pressed state + entering animation) — copy its shape for ports.
