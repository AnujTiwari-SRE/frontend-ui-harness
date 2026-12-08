# Stack Rules — Base UI (@base-ui/react, unstyled primitives)

Applies with: core/AGENTS.md, core/DESIGN.md, core/tokens.css. Tokens are the contract — every colour, duration and easing named here is a token, never a literal.

## Strict rules
- Base UI v1+ provides the unstyled accessible primitives (Dialog, Popover, Menu, Select, Tabs, Tooltip, Switch, Checkbox — the Radix-shaped roles); Tailwind v4 + tokens.css provide ALL styling. If a component needs behaviour Base UI ships, use it — never hand-roll the interaction.
- Styling contract per primitive: root gets surface tokens (bg-popover, border-border, shadow-md), focus-visible gets ring-ring, data-open/data-closed states drive token transitions with --duration-fast/--ease-out. No raw palette classes, no inline style colours.
- Composition mirrors the manifest: same names/props shape as the Radix primitives in components/ui so Golden components port 1:1 (Dialog, Select, Menu, Sheet-from-Dialog, Tooltip, Toast via the Toast primitive).
- Base UI Toast: use its Toast.Provider/Viewport/Root with semantic variant classes (success/warning/destructive tokens) — same copy and live-region rules as Sonner in the other stacks.
- Forms: Base UI Field/Form primitives pair with RHF+Zod exactly as FormDialog does; Field.Error renders the destructive, aria-describedby-linked message.
- Motion: Base UI exposes data-starting-style/data-ending-style hooks — animate transform/opacity only, token durations, and honour reduced motion via the token collapse.

## Bad vs. Good
BAD:
```
<div class="fixed inset-0 bg-black/60" onClick={close}><div class="bg-white p-4">Dialog</div></div>
```
GOOD:
```
<Dialog.Root open={open} onOpenChange={setOpen}>
  <Dialog.Portal><Dialog.Backdrop className="fixed inset-0 bg-foreground/40" />
  <Dialog.Popup className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-lg border border-border bg-popover p-6 text-popover-foreground shadow-md transition-opacity duration-150">
    <Dialog.Title className="text-lg font-semibold text-foreground">Add a customer</Dialog.Title>
  </Dialog.Popup></Dialog.Portal></Dialog.Root>
```

## Composition notes
Golden components and manifest primitives are the vocabulary of this stack: compose them before creating anything new, and route every new pattern through the Architect blueprint so the next agent inherits it as a reusable block. When this rulebook and a Golden component disagree, the Golden component is the living example and the rulebook is updated — never the reverse in silence. Keep files scoped (2-4 per task, per the Context Packet), keep copy realistic and domain-specific, and keep every interactive surface complete: hover, focus-visible, loading, empty and error states ship together on the first pass, in this stack's idiom but with the same user-visible behaviour as every other stack in the harness.

## Verification
Run bash scripts/lint-ui.sh on touched files, then node verification/verify.mjs for any rendered surface (motion/chart audits included). A rulebook never overrides AGENTS.md.
