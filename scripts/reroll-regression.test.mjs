// reroll-regression.test.mjs — v19.1 regression: a palette reroll must not
// leave stale derived tokens from the old palette (the Loopdesk citron bug:
// --primary-subtle / --glow / chart colours kept literal citron values and
// polarity flipped). Run: node --test scripts/reroll-regression.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));

// Citron project (hue 105) with LITERAL derived tokens, as apply-brief /
// hand repair left them. Every derived value carries the old hue.
const citron = `:root{
  --background:oklch(0.97 0.01 105); --surface:oklch(0.95 0.011 105); --card:oklch(0.995 0.006 105);
  --card-foreground:oklch(0.23 0.02 105); --elevated:oklch(1 0 0); --popover:oklch(0.995 0.006 105);
  --popover-foreground:oklch(0.23 0.02 105); --foreground:oklch(0.23 0.02 105);
  --muted:oklch(0.94 0.012 105); --muted-foreground:oklch(0.51 0.02 105);
  --primary:oklch(0.56 0.15 105); --primary-foreground:oklch(0.99 0 0);
  --primary-subtle:oklch(0.93 0.03 105); --primary-border:oklch(0.82 0.06 105);
  --secondary:oklch(0.94 0.012 105); --secondary-foreground:oklch(0.23 0.02 105);
  --accent:oklch(0.92 0.012 105); --accent-foreground:oklch(0.23 0.02 105);
  --accent-brand:oklch(0.56 0.12 105);
  --glow:oklch(0.56 0.15 105 / 0.28); --gradient-surface:linear-gradient(180deg, oklch(0.995 0.006 105), oklch(0.95 0.011 105));
  --success:oklch(0.52 0.14 155); --success-foreground:oklch(0.99 0 0);
  --success-subtle:oklch(0.93 0.03 105); --success-border:oklch(0.82 0.05 105);
  --warning:oklch(0.68 0.15 75); --warning-foreground:oklch(0.2 0.03 75);
  --warning-subtle:oklch(0.94 0.03 105); --warning-border:oklch(0.84 0.05 105);
  --destructive:oklch(0.57 0.2 27); --destructive-foreground:oklch(0.99 0 0);
  --destructive-subtle:oklch(0.94 0.03 105); --destructive-border:oklch(0.84 0.05 105);
  --info:oklch(0.53 0.13 245); --info-foreground:oklch(0.99 0 0);
  --info-subtle:oklch(0.93 0.02 105); --info-border:oklch(0.82 0.04 105);
  --border:oklch(0.83 0.012 105); --border-strong:oklch(0.71 0.014 105);
  --input:oklch(0.64 0.01 105); --ring:oklch(0.56 0.15 105);
  --chart-1:oklch(0.58 0.15 105); --chart-2:oklch(0.58 0.15 265); --chart-3:oklch(0.58 0.15 195);
  --chart-4:oklch(0.58 0.15 285); --chart-5:oklch(0.58 0.15 25);
  --scrollbar-thumb:oklch(0.23 0.02 105 / 0.22); --scrollbar-thumb-hover:oklch(0.23 0.02 105 / 0.38);
  --scrollbar-thumb-active:oklch(0.56 0.15 105 / 0.55);
  --shadow-xs:0 1px 2px oklch(0.23 0.02 105 / 0.06);
  --shadow-sm:0 1px 2px oklch(0.23 0.02 105 / 0.06);
  --shadow-md:0 2px 4px oklch(0.23 0.02 105 / 0.06);
  --shadow-lg:0 4px 8px oklch(0.23 0.02 105 / 0.06);
  --shadow-xl:0 8px 16px oklch(0.23 0.02 105 / 0.08);
  --radius:0.5rem; --font-sans:Inter,sans-serif; --font-display:Inter,sans-serif;
}
.dark{
  --background:oklch(0.15 0.012 105); --surface:oklch(0.175 0.013 105); --card:oklch(0.205 0.014 105);
  --card-foreground:oklch(0.93 0.01 105); --elevated:oklch(0.245 0.015 105); --popover:oklch(0.205 0.014 105);
  --popover-foreground:oklch(0.93 0.01 105); --foreground:oklch(0.93 0.01 105);
  --muted:oklch(0.21 0.014 105); --muted-foreground:oklch(0.67 0.014 105);
  --primary:oklch(0.7 0.13 105); --primary-foreground:oklch(0.16 0.02 105);
  --primary-subtle:oklch(0.24 0.04 105); --primary-border:oklch(0.38 0.06 105);
  --secondary:oklch(0.21 0.014 105); --secondary-foreground:oklch(0.93 0.01 105);
  --accent:oklch(0.225 0.016 105); --accent-foreground:oklch(0.93 0.01 105);
  --accent-brand:oklch(0.7 0.12 105);
  --glow:oklch(0.7 0.13 105 / 0.28); --gradient-surface:linear-gradient(180deg, oklch(0.245 0.015 105), oklch(0.205 0.014 105));
  --success:oklch(0.72 0.15 155); --success-foreground:oklch(0.16 0.02 155);
  --success-subtle:oklch(0.25 0.04 105); --success-border:oklch(0.4 0.05 105);
  --warning:oklch(0.75 0.14 80); --warning-foreground:oklch(0.16 0.02 80);
  --warning-subtle:oklch(0.26 0.04 105); --warning-border:oklch(0.42 0.05 105);
  --destructive:oklch(0.66 0.19 25); --destructive-foreground:oklch(0.16 0.02 25);
  --destructive-subtle:oklch(0.26 0.04 105); --destructive-border:oklch(0.42 0.05 105);
  --info:oklch(0.7 0.12 240); --info-foreground:oklch(0.16 0.02 240);
  --info-subtle:oklch(0.25 0.03 105); --info-border:oklch(0.4 0.04 105);
  --border:oklch(0.325 0.015 105); --border-strong:oklch(0.44 0.017 105);
  --input:oklch(0.5 0.016 105); --ring:oklch(0.7 0.13 105);
  --chart-1:oklch(0.72 0.15 105); --chart-2:oklch(0.72 0.15 265); --chart-3:oklch(0.72 0.15 195);
  --chart-4:oklch(0.72 0.15 285); --chart-5:oklch(0.72 0.15 25);
  --scrollbar-thumb:oklch(0.93 0.01 105 / 0.28); --scrollbar-thumb-hover:oklch(0.93 0.01 105 / 0.45);
  --scrollbar-thumb-active:oklch(0.7 0.13 105 / 0.6);
  --shadow-xs:0 1px 2px oklch(0.93 0.01 105 / 0.06);
  --shadow-sm:0 1px 2px oklch(0.93 0.01 105 / 0.06);
  --shadow-md:0 2px 4px oklch(0.93 0.01 105 / 0.06);
  --shadow-lg:0 4px 8px oklch(0.93 0.01 105 / 0.06);
  --shadow-xl:0 8px 16px oklch(0.93 0.01 105 / 0.08);
}
`;

test('palette reroll leaves zero stale citron (hue 105) tokens and preserves polarity', () => {
  const dir = mkdtempSync(join(tmpdir(), 'reroll-regression-'));
  mkdirSync(join(dir, 'src'));
  writeFileSync(join(dir, 'src', 'tokens.css'), citron);
  writeFileSync(join(dir, 'design-brief.json'), JSON.stringify({
    project: 'loopdesk-fixture', surface: 'dashboard', layoutArchetype: 'L8',
    dashboardSkeleton: 'queue-table', palette: 'ink-citron', hue: 105,
    hueFamily: 'chartreuse', polarity: 'light', typographyVoice: 'Swiss Precision',
  }, null, 2));
  const out = execFileSync(process.execPath,
    [join(here, 'reroll.mjs'), '--project', dir, '--axis', 'palette', '--seed', '42'],
    { encoding: 'utf8' });
  const css = readFileSync(join(dir, 'src', 'tokens.css'), 'utf8');
  const brief = JSON.parse(readFileSync(join(dir, 'design-brief.json'), 'utf8'));
  // The grep regression: no literal old-hue value survives anywhere.
  assert.equal((css.match(/\b105\b/g) || []).length, 0, 'stale hue-105 literals remain:\n' + css);
  // Derived tokens are color-mix formulas now, not literals.
  for (const v of ['--primary-subtle', '--primary-border', '--glow', '--gradient-surface',
    '--success-subtle', '--warning-border', '--destructive-subtle', '--info-border',
    '--scrollbar-thumb-active', '--shadow-md'])
    assert.match(css, new RegExp(v.replace(/-/g, '\\-') + ':[^;]*(color-mix|linear-gradient\\(180deg, var)'), v + ' not re-derived');
  assert.match(css, /--accent-brand:\s*oklch\(/, '--accent-brand missing');
  // Taste guard: dashboard reroll cannot land back in the chartreuse band.
  assert.ok(!(brief.hue >= 90 && brief.hue <= 130), 'rerolled into banned band: ' + brief.hue);
  assert.notEqual(brief.palette, 'ink-citron');
  // Polarity preserved.
  assert.equal(brief.polarity, 'light');
  assert.match(out, /LOCK|UNCHANGED|byte-identical: true/);
});
