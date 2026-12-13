// Deterministic static verify — no script execution, no DOM.
// Divergence from kit verification/verify.mjs: that gate drives
// Playwright/Chromium + vendored axe against a live URL. This service
// is Node-stdlib-only on a shared VM, so it statically analyses the
// submitted HTML/CSS and reports axe as incomplete (never pass).
export const CHECKS = ['contrast', 'labels', 'duplication', 'orphans', 'slop', 'geometry', 'axe'];
const DEDUCT = { critical: 25, high: 15, medium: 8, low: 3 };

const NAMED = { white: [255,255,255], black: [0,0,0], red: [255,0,0], green: [0,128,0], blue: [0,0,255], gray: [128,128,128], grey: [128,128,128], silver: [192,192,192], whitesmoke: [245,245,245], snow: [255,250,250], ivory: [255,255,240], beige: [245,245,220], lightgray: [211,211,211], lightgrey: [211,211,211], darkgray: [169,169,169], transparent: null };
export function parseColor(raw, vars = {}) {
  if (!raw) return null;
  let s = String(raw).trim().toLowerCase();
  const varM = s.match(/^var\(\s*(--[\w-]+)\s*(?:,[^)]*)?\)$/);
  if (varM) return vars[varM[1]] ? parseColor(vars[varM[1]], vars) : null;
  if (s in NAMED) return NAMED[s];
  let m = s.match(/^#([0-9a-f]{3,8})$/);
  if (m) {
    let hex = m[1];
    if (hex.length === 3 || hex.length === 4) hex = [...hex].map(c => c + c).join('');
    if (hex.length >= 6) return [0, 2, 4].map(i => parseInt(hex.slice(i, i + 2), 16));
    return null;
  }
  m = s.match(/^rgba?\(\s*([\d.]+)[ ,]+([\d.]+)[ ,]+([\d.]+)/);
  if (m) return [1, 2, 3].map(i => Math.min(255, Math.round(parseFloat(m[i]))));
  m = s.match(/^hsla?\(\s*([\d.]+)(?:deg)?[ ,]+([\d.]+)%[ ,]+([\d.]+)%/);
  if (m) {
    const h = parseFloat(m[1]) / 360, sat = parseFloat(m[2]) / 100, l = parseFloat(m[3]) / 100;
    const f = (p, q, t) => { if (t < 0) t += 1; if (t > 1) t -= 1; if (t < 1/6) return p + (q - p) * 6 * t; if (t < 1/2) return q; if (t < 2/3) return p + (q - p) * (2/3 - t) * 6; return p; };
    if (sat === 0) return [l, l, l].map(v => Math.round(v * 255));
    const q = l < 0.5 ? l * (1 + sat) : l + sat - l * sat, p = 2 * l - q;
    return [f(p, q, h + 1/3), f(p, q, h), f(p, q, h - 1/3)].map(v => Math.round(v * 255));
  }
  m = s.match(/^oklch\(\s*([\d.]+)%?\s+([\d.]+)\s+([\d.]+)/);
  if (m) { // approximate via lightness only when chroma is low; else treat L as luminance proxy
    let L = parseFloat(m[1]); if (L > 1) L /= 100;
    const g = Math.round(Math.pow(L, 1 / 2.2) * 255);
    return [g, g, g];
  }
  return null;
}
const lum = ([r, g, b]) => [r, g, b].map(v => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); })
  .reduce((a, v, i) => a + v * [0.2126, 0.7152, 0.0722][i], 0);
export const contrastRatio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };

// --- tiny HTML tokenizer (tags, attrs, text; script/style bodies kept raw) ---
export function tokenize(html) {
  const nodes = []; const stack = [];
  const re = /<!--[\s\S]*?-->|<!doctype[^>]*>|<\/?[a-zA-Z][^>]*>|[^<]+/g;
  let m;
  while ((m = re.exec(html))) {
    const tok = m[0];
    if (tok.startsWith('<!--') || /^<!doctype/i.test(tok)) continue;
    if (tok[0] !== '<') {
      const text = tok.replace(/\s+/g, ' ').trim();
      if (text) nodes.push({ type: 'text', text, parent: stack[stack.length - 1] || null, index: m.index });
      continue;
    }
    const close = tok.startsWith('</');
    const name = (tok.match(/^<\/?([a-zA-Z][\w-]*)/) || [])[1]?.toLowerCase();
    if (!name) continue;
    if (close) { for (let i = stack.length - 1; i >= 0; i--) if (stack[i].tag === name) { stack.length = i; break; } continue; }
    const attrs = {};
    for (const am of tok.matchAll(/([\w-]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g)) {
      if (am[1].toLowerCase() !== name) attrs[am[1].toLowerCase()] = am[2] ?? am[3] ?? am[4] ?? '';
    }
    const node = { type: 'el', tag: name, attrs, parent: stack[stack.length - 1] || null, children: [], index: m.index };
    if (node.parent) node.parent.children.push(node);
    nodes.push(node);
    const voidTags = new Set(['img','input','br','hr','meta','link','source','area','base','col','embed','track','wbr']);
    if (!voidTags.has(name) && !tok.endsWith('/>')) stack.push(node);
  }
  return nodes;
}
const styleDecls = (s = '') => Object.fromEntries(s.split(';').map(d => d.split(':').map(x => x?.trim().toLowerCase())).filter(p => p.length === 2 && p[0]));
const loc = (n) => n.attrs?.id ? `${n.tag}#${n.attrs.id}` : n.attrs?.class ? `${n.tag}.${n.attrs.class.split(/\s+/)[0]}` : n.tag;

function cssRules(css) {
  const vars = {}; const rules = [];
  for (const m of css.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    const sel = m[1].trim(), decls = styleDecls(m[2]);
    if (sel === ':root' || sel === 'html') for (const [k, v] of Object.entries(decls)) if (k.startsWith('--')) vars[k] = v;
    rules.push({ sel, decls });
  }
  return { vars, rules };
}

export function verifyHtml({ html, css = '', checks }) {
  const requested = checks?.length ? checks : [...CHECKS];
  const unknown = requested.filter(c => !CHECKS.includes(c));
  if (unknown.length) { const e = new Error(`unknown check(s): ${unknown.join(', ')}; valid: ${CHECKS.join(', ')}`); e.code = 'validation'; e.status = 400; throw e; }
  const findings = []; const incomplete = [];
  const add = (rule, severity, location, message, fix_hint) => findings.push({ rule, severity, location, message, fix_hint });

  const styleText = [...html.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/gi)].map(m => m[1]).join('\n') + '\n' + css;
  const { vars, rules } = cssRules(styleText);
  const nodes = tokenize(html);
  const els = nodes.filter(n => n.type === 'el');
  const texts = nodes.filter(n => n.type === 'text');
  const classDecls = {};
  for (const r of rules) { const cm = r.sel.match(/^\.([\w-]+)$/); if (cm) classDecls[cm[1]] = { ...classDecls[cm[1]], ...r.decls }; }
  const innerText = new Map();
  for (const t of texts) for (let c = t.parent; c; c = c.parent) innerText.set(c, (innerText.get(c) || '') + ' ' + t.text);
  const declsOf = (n) => {
    let d = {};
    for (const c of (n.attrs.class || '').split(/\s+/)) if (classDecls[c]) d = { ...d, ...classDecls[c] };
    return { ...d, ...styleDecls(n.attrs.style) };
  };
  const bgOf = (n) => { for (let cur = n; cur; cur = cur.parent) { const d = declsOf(cur); const c = parseColor(d['background-color'] || (d.background || '').split(/\s+/)[0], vars); if (c) return c; } return [255, 255, 255]; };
  const fgOf = (n) => { for (let cur = n; cur; cur = cur.parent) { const c = parseColor(declsOf(cur).color, vars); if (c) return c; } return [0, 0, 0]; };

  if (requested.includes('contrast')) {
    const seen = new Set(); let pairs = 0;
    for (const t of texts) {
      if (!t.parent || ['script', 'style', 'title'].includes(t.parent.tag)) continue;
      const fg = fgOf(t.parent), bg = bgOf(t.parent);
      const key = fg.join() + '|' + bg.join() + '|' + loc(t.parent);
      if (seen.has(key)) continue; seen.add(key); pairs++;
      const ratio = contrastRatio(fg, bg);
      const d = declsOf(t.parent);
      const size = parseFloat(d['font-size']) || 16;
      const large = size >= 24 || (size >= 19 && (parseInt(d['font-weight']) >= 700 || d['font-weight'] === 'bold'));
      const floor = large ? 3 : 4.5;
      if (ratio < floor) add('contrast', ratio < 2 ? 'critical' : 'high', loc(t.parent),
        `text "${t.text.slice(0, 40)}" contrast ${ratio.toFixed(2)}:1 is below WCAG AA ${floor}:1 (fg rgb(${fg}) on bg rgb(${bg}))`,
        'Darken the text or the background until the pair reaches 4.5:1 (3:1 for large text); use semantic tokens, not raw light colours on light surfaces.');
    }
    if (pairs === 0) incomplete.push('contrast:no-text-pairs-found');
  }
  if (requested.includes('labels')) {
    const labelFors = new Set(els.filter(e => e.tag === 'label' && e.attrs.for).map(e => e.attrs.for));
    for (const e of els) {
      if (e.tag === 'img' && !('alt' in e.attrs)) add('labels', 'high', loc(e), 'img has no alt attribute', 'Add descriptive alt, or alt="" only if purely decorative.');
      if (['input', 'select', 'textarea'].includes(e.tag) && !['hidden', 'submit', 'button'].includes(e.attrs.type || '')) {
        const labelled = (e.attrs.id && labelFors.has(e.attrs.id)) || e.attrs['aria-label'] || e.attrs['aria-labelledby'];
        if (!labelled) add('labels', 'high', loc(e), `${e.tag} has no associated label (placeholder is not a label)`, 'Pair a <label for> with the control id, or add aria-label.');
      }
      if (e.tag === 'button' || (e.tag === 'a' && e.attrs.href)) {
        const inner = innerText.get(e) || '';
        if (!inner.trim() && !e.attrs['aria-label'] && !e.attrs.title) add('labels', 'medium', loc(e), `${e.tag} has no accessible name (no text, aria-label or title)`, 'Give it visible text or an aria-label naming the action.');
      }
    }
    if (!els.some(e => e.attrs.lang) && els.some(e => e.tag === 'html')) add('labels', 'low', 'html', 'html element has no lang attribute', 'Add lang="en" (or the page language).');
  }
  if (requested.includes('duplication')) {
    const counts = new Map();
    for (const t of texts) if (t.text.length >= 40) counts.set(t.text, (counts.get(t.text) || 0) + 1);
    for (const [text, n] of counts) if (n >= 3) add('duplication', 'medium', 'document', `identical text block repeated ${n} times: "${text.slice(0, 60)}…"`, 'Replace repeated filler with distinct, real content per item (content packs / facts ledger).');
    const blockCounts = new Map();
    for (const e of els) {
      const inner = texts.filter(t => t.parent === e).map(t => t.text).join(' '); // direct text only
      if (inner.length >= 25) { const k = e.tag + '|' + inner; blockCounts.set(k, (blockCounts.get(k) || 0) + 1); }
    }
    for (const [k, n] of blockCounts) if (n >= 4) add('duplication', 'low', k.split('|')[0], `${n} identical <${k.split('|')[0]}> blocks with the same text`, 'Vary card/row content; identical blocks read as placeholder data.');
  }
  if (requested.includes('orphans')) {
    for (const e of els) {
      const d = declsOf(e);
      let cols = null;
      const gtc = d['grid-template-columns'] || '';
      const rep = gtc.match(/repeat\(\s*(\d+)/);
      if (rep) cols = parseInt(rep[1]);
      else if (gtc) cols = gtc.split(/\s+/).filter(Boolean).length;
      const tw = (e.attrs.class || '').match(/\bgrid-cols-(\d+)\b/);
      if (!cols && tw) cols = parseInt(tw[1]);
      const isGrid = d.display === 'grid' || /\bgrid\b/.test(e.attrs.class || '');
      if (isGrid && cols > 1 && e.children.length > cols && e.children.length % cols === 1) {
        add('orphans', 'medium', loc(e), `grid has ${e.children.length} children in ${cols} columns — last row is a single orphan`, 'Add/remove an item, span the last item, or change column count so the last row is balanced.');
      }
    }
  }
  if (requested.includes('slop')) {
    const body = texts.map(t => t.text).join(' ');
    const pats = [
      [/lorem ipsum/i, 'lorem ipsum placeholder text'], [/example\.com/i, 'example.com placeholder domain'],
      [/\bTODO\b|FIXME/, 'TODO/FIXME marker in rendered text'], [/your (text|content|headline) here/i, '"your text here" placeholder'],
      [/placeholder (text|image|content)/i, 'placeholder copy'], [/\bJohn Doe\b|\bJane Doe\b/, 'stock placeholder name'],
    ];
    for (const [re, what] of pats) if (re.test(body) || re.test(html)) add('slop', 'high', 'document', `slop: ${what}`, 'Replace with real, grounded content (facts ledger); assumed content must be badged.');
    const dead = els.filter(e => e.tag === 'a' && (e.attrs.href === '#' || e.attrs.href === ''));
    if (dead.length) add('slop', 'medium', 'a', `${dead.length} dead anchor(s) with href="#"`, 'Link to a real route/section or use a button for actions.');
  }
  if (requested.includes('geometry')) {
    for (const e of els) {
      const d = declsOf(e);
      for (const prop of ['width', 'min-width']) {
        const v = parseFloat(d[prop]);
        if (d[prop]?.endsWith('px') && v > 480) add('geometry', 'medium', loc(e), `fixed ${prop}:${d[prop]} risks horizontal overflow on mobile`, 'Use max-width + fluid width (%, min(), clamp()) instead of a fixed pixel width.');
      }
      if (['button', 'a', 'input'].includes(e.tag)) {
        const h = parseFloat(d.height), w = parseFloat(d.width);
        if ((d.height?.endsWith('px') && h < 40) || (d.width?.endsWith('px') && w < 40 && d.height?.endsWith('px') && h < 40))
          add('geometry', 'low', loc(e), `tap target ${d.width || '?'}x${d.height || '?'} is under 40px`, 'Make interactive targets at least 40x40px (44px preferred on touch).');
      }
    }
  }
  if (requested.includes('axe')) incomplete.push('axe');

  const subscores = {};
  for (const c of requested) {
    if (c === 'axe') { subscores[c] = null; continue; }
    subscores[c] = Math.max(0, 100 - findings.filter(f => f.rule === c).reduce((a, f) => a + DEDUCT[f.severity], 0));
  }
  const completed = Object.values(subscores).filter(v => v !== null);
  const score = completed.length ? Math.round(completed.reduce((a, b) => a + b, 0) / completed.length) : null;
  const blocking = findings.some(f => f.severity === 'critical' || f.severity === 'high');
  return {
    score, subscores, findings, incomplete,
    verdict: incomplete.length ? 'incomplete' : (blocking || score < 80 ? 'fail' : 'pass'),
    note: 'Static deterministic checks only; incomplete checks never count as pass. Full gate = kit verification/verify.mjs (Playwright + vendored axe) against a live URL.',
  };
}
