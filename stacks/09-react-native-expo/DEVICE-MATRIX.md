# Device / responsive matrix — stack 09 (Expo)

Web responsiveness law (320/390/768/1024/1440/2560, zero horizontal
overflow) maps to native as: one column that never scrolls sideways,
fluid width (`flex-1`, `min-w-0` before truncation), touch targets
>= 44pt, text that survives large accessibility font sizes, and safe-area
insets on every edge that touches hardware. There is no viewport meta and
no hover; `check-responsive` treats Expo targets accordingly (no
viewport-meta failure, fixed-width/touch rules still apply to classes).

## Check matrix (run on simulator/device; bundle export is not a device run)

| Target | Size class | What to check |
|---|---|---|
| Small Android phone | ~360x640dp | Toggle reachable, list rows >= 44pt, no clipped status badge |
| iPhone (design viewport) | 390x844pt | Home/detail/settings in light + dark, header toggle flips + persists after restart |
| Large phone | ~430x932pt | No stranded whitespace; card text wraps, never truncates mid-word |
| Tablet | 768pt+ (iPad / Android tablet) | Single column stays readable (max width is a product choice, record it in the brief); rotation keeps state |
| Foldable / split screen | narrow window | Layout reflows to the window, not the physical screen |
| Accessibility sizes | largest Dynamic Type / font scale | Rows grow, badge + chevron stay visible, settings radio rows tappable |
| Reduced motion | OS setting on | Entering animations off, gesture card does not drag, content complete |
| Dark + light | OS switch while running | System preference follows live until an explicit choice is made |

## Status of this starter

- Typecheck + Metro bundle (`expo export`): run in the kit, result recorded
  in the workstream report. That proves the JS bundles; it does not prove
  native rendering.
- Simulator/device run: **built-not-run**. No iOS/Android simulator was
  available in the build environment. First device run must walk the matrix
  above, especially NativeWind class rendering on SDK 58 (NativeWind 4.2.7
  docs claim SDK 57; see README caveat) and theme persistence across restart.
