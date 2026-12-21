# React Native / Expo — stack 09 starter (real starter, upgraded in place)

A runnable Expo Router starter wired to the harness contract: semantic
tokens, theme toggle by default, safe areas, 5 states, Lucide icons,
Reanimated + Gesture Handler motion. Proof screens: home list
(`app/index.tsx`), detail (`app/detail/[id].tsx`), settings with theme
preference (`app/settings.tsx`); the header theme toggle is on every screen.

## Versions (verified 2026-12-21 against primary docs)

| Piece | Pinned | Source |
|---|---|---|
| Expo SDK | 58 (latest stable; SDK 59 is beta, stable planned early Jan) | docs.expo.dev/versions/latest (SDK 58), expo.dev/changelog/sdk-59-beta |
| React Native / React | 0.88 / 19.3.0 (SDK 58 pair) | docs.expo.dev/versions/latest |
| Expo Router | ~58.1.1 (SDK 58 recommended) | docs.expo.dev/versions/latest/sdk/router |
| NativeWind | 4.2.7 (latest stable; v5 is a release candidate) + Tailwind CSS ^3.4.17 | nativewind.dev/docs/getting-started/installation (updated 2026-09-14) |
| Reanimated / Worklets | 4.7.1 / 0.13.0 (SDK 58 bundled pair) | Expo SDK 58 bundle; docs.expo.dev reanimated page |
| Gesture Handler | ~3.3.0 (SDK 58 line; 3.5 arrives with SDK 59) | expo.dev/changelog/sdk-59-beta |

Honest caveat: NativeWind's install guide (2026-09-14) claims Expo SDK 57
support for 4.2.7 and does not yet claim SDK 58. This starter targets SDK 58
and is bundle-checked (Metro export) in the kit; on-device behaviour is
built-not-run until checked on a simulator/device (see DEVICE-MATRIX.md).
If a device check fails on NativeWind, pin SDK 57 (`npx expo install
expo@~57.0.0 --fix`) — the app code does not change.

Always align native deps with the SDK instead of hand-pinning:
`npx expo install --fix` after any SDK change.

## Run

```bash
bun install            # or npm install
npx expo start         # then i / a, or scan with Expo Go / a dev build
bun run typecheck      # tsc --noEmit
npx expo export        # Metro bundle proof without a device
```

Scaffold a fresh project from the kit root:
`bash scripts/new-project.sh --stack expo --dir <target> --name <name>`
(Windows: `scripts/new-project.ps1 -Stack expo -Dir <target>` — mirror,
untested on Windows).

## Contract mapping (web law -> native form)

- **Tokens only.** Raw colours live only in `lib/tokens.ts` (sRGB renderings
  of `core/tokens.css` via `core/tokens.json`). Screens use semantic
  NativeWind classes (`bg-background`, `text-foreground`, `border-border`,
  status subtle/border pairs); `tailwind.config.js` maps each class to a
  token CSS variable set by NativeWind `vars()` in `app/_layout.tsx`.
  Non-className props (icon colour, header) read `useTheme().tokens`.
- **Theme toggle default.** Visible header toggle on every screen
  (`components/ThemeToggle.tsx`, `testID="theme-toggle"`,
  `accessibilityLabel` names the next state, `accessibilityState.selected`
  = dark active, Lucide Sun/Moon). First load follows the OS
  (`useColorScheme`/`Appearance`), explicit choice persists in AsyncStorage
  key `theme`, Settings offers System/Light/Dark. No DOM: no pre-paint
  script, no `.dark` class — token vars swap as one pair and NativeWind's
  colour scheme stays in sync. Opt-out only via brief
  `theme{mode:"single-explicit",rationale}` — never silent.
- **Safe area.** `SafeAreaProvider` at the root; screens use `SafeAreaView`
  edges; sticky bars sit above the home indicator.
- **5 states.** Home ships loading skeleton / ready / empty+CTA / error+retry
  plus pressed states; detail ships an unknown-id error state.
- **Motion.** Reanimated entering/spring + Gesture Handler pan, both
  reduced-motion aware (`useReducedMotion`). No hover-dependent UI.
- **Icons.** `lucide-react-native` only; no emoji icons, no raw SVG icons.
- **Sample content is labelled** on screen ("Sample content — replace
  before launch"); proof rows in `lib/data.ts` are not real records.

## Catalogue honesty (web != native)

The 1,340-component catalogue is web code (React/Next/Vue/Svelte/Astro/
vanilla). None of it imports into React Native. On `stack: "expo"` a planned
catalogue id means: clean-room native port of that pattern into
`components/native/`, carrying a `// catalogue-id: <id>` header comment,
imported by a screen, with a `testID="component:<id>"` marker on its root.
`check-component-plan` verifies exactly that; a web import or a marker alone
fails. Full mapping: CATALOGUE-MAPPING.md. Device/responsive matrix:
DEVICE-MATRIX.md.
