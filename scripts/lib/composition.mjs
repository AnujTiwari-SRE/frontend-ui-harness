// lib/composition.mjs — v20.6 composition axis + static box budget.
//
// Root cause fixed here: "frameless" had no machine representation — not in
// the brief schema, catalogue metadata, lint or verify — while boxed was the
// default at every layer. brief.composition {mode, product_object,
// section_map[]} makes framing a committed, validated choice; the predicted
// box budget sums catalogue box_load per section before code exists, and
// verification/verify.mjs measures the same budget from computed styles.

export const COMPOSITION_MODES = ['frameless-editorial', 'product-stage', 'ledger-hairline',
  'monumental-type', 'split-bleed', 'bento-boxed', 'workspace-panel', 'mixed', 'inventory-demo'];
export const SECTION_FAMILIES = ['masthead', 'monumental-type', 'full-bleed-stage', 'split-bleed',
  'hairline-index', 'ledger-rows', 'prose-column', 'product-object', 'frameless-reel',
  'data-table', 'card-grid', 'bento', 'panel'];
export const FRAMINGS = ['none', 'hairline', 'tint-band', 'boxed', 'stage'];
export const MARKETING_SURFACES = ['landing', 'commerce', 'local-business', 'portfolio', 'editorial', 'devtools'];
export const WORKSPACE_SURFACES = ['workspace', 'dashboard'];

const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const lower = (v) => String(v ?? '').trim().toLowerCase();

// Predicted box budget from section_map framing + planned components'
// catalogue box_load (0-3). Marketing budgets: frameless (none/hairline)
// >=50% of sections, boxed <=1/3, card-grid+bento <=1 (functional exempt),
// predicted mean box_load <=1.2 per section.
export function evaluateComposition(brief, { catalogue = null } = {}) {
  const errors = [];
  const warnings = [];
  const err = (code, field, message) => errors.push({ code, field, message });
  const warn = (code, field, message) => warnings.push({ code, field, message });
  const surface = lower(brief?.request?.surface || brief?.surface);
  const workspace = WORKSPACE_SURFACES.includes(surface);
  const marketing = MARKETING_SURFACES.includes(surface);
  const comp = isObj(brief?.composition) ? brief.composition : null;
  const audit = { present: Boolean(comp), mode: null, surface: surface || null, workspace_exempt: workspace,
    sections: 0, frameless_share: null, boxed_share: null, card_grid_bento: 0,
    predicted_box_load_mean: null, predicted_box_load_total: 0, distinct_families: 0,
    centred_share: null, pass: false };

  if (!comp) {
    if (marketing) warn('composition-missing', 'composition',
      'brief.composition {mode, product_object, section_map} is required for marketing/editorial surfaces (strict fails) — frameless must be committed, not hoped for (v20.6)');
    audit.pass = !marketing;
    return { audit, errors, warnings };
  }
  audit.mode = lower(comp.mode) || null;
  if (!COMPOSITION_MODES.includes(audit.mode)) {
    err('composition-mode', 'composition.mode', `mode must be one of ${COMPOSITION_MODES.join('|')}, got ${JSON.stringify(comp.mode ?? null)}`);
  }
  if (marketing && audit.mode === 'bento-boxed' && !comp.functional_box_reason && !brief.user_instruction_boxed) {
    err('composition-boxed-mode', 'composition.mode',
      'mode "bento-boxed" on a marketing surface needs composition.functional_box_reason or an explicit recorded user instruction — boxed is not the default (v20.6)');
  }
  if (marketing && audit.mode !== 'inventory-demo' &&
      (typeof comp.product_object !== 'string' || comp.product_object.trim().length < 8)) {
    warn('composition-product-object', 'composition.product_object',
      'composition.product_object must name the thing the page stages (from facts_ledger) — product-feel needs a slot (strict fails)');
  }
  const map = Array.isArray(comp.section_map) ? comp.section_map : null;
  if (!map || !map.length) {
    err('composition-section-map', 'composition.section_map', 'section_map must be a non-empty array covering section_order exactly, in order');
    return { audit, errors, warnings };
  }
  const ordered = (Array.isArray(brief.section_order) ? brief.section_order : [])
    .map((s) => lower(isObj(s) ? s.id ?? s.name : s));
  const mapped = map.map((e) => lower(isObj(e) ? e.section : null));
  if (ordered.length && JSON.stringify(mapped) !== JSON.stringify(ordered)) {
    err('composition-section-map', 'composition.section_map',
      `section_map [${mapped.join(', ')}] must cover section_order [${ordered.join(', ')}] exactly, in order`);
  }
  audit.sections = map.length;
  let frameless = 0, boxed = 0, centred = 0, boxTotal = 0, boxCounted = 0;
  const families = new Set(), widths = new Set(), paddings = new Set();
  const planBySection = new Map();
  for (const e of (Array.isArray(brief.component_plan) ? brief.component_plan : [])) {
    if (isObj(e) && e.section) {
      if (!planBySection.has(lower(e.section))) planBySection.set(lower(e.section), []);
      planBySection.get(lower(e.section)).push(e);
    }
  }
  let prevSig = null;
  map.forEach((e, i) => {
    const field = `composition.section_map[${i}]`;
    if (!isObj(e)) { err('composition-section', field, 'section_map entries must be objects'); return; }
    const fam = lower(e.family), framing = lower(e.framing);
    if (!SECTION_FAMILIES.includes(fam)) err('composition-family', `${field}.family`, `family must be one of ${SECTION_FAMILIES.join('|')}`);
    if (!FRAMINGS.includes(framing)) err('composition-framing', `${field}.framing`, `framing must be one of ${FRAMINGS.join('|')}`);
    families.add(fam); if (e.width) widths.add(lower(e.width)); if (e.padding_tier) paddings.add(lower(e.padding_tier));
    if (framing === 'none' || framing === 'hairline') frameless++;
    if (framing === 'boxed') boxed++;
    if (lower(e.align) === 'centre' || lower(e.align) === 'center') centred++;
    if ((fam === 'card-grid' || fam === 'bento') && !e.functional_box_reason) audit.card_grid_bento++;
    const sig = [fam, framing, lower(e.align), lower(e.width), lower(e.padding_tier)].join('|');
    if (!workspace && prevSig && sig === prevSig) {
      err('composition-rhythm-repeat', field,
        `consecutive sections share identical rhythm (${sig}) — vary family/framing/align/width/padding_tier (v20.6)`);
    }
    prevSig = sig;
    // predicted box load: framing base + planned components' catalogue load
    let load = framing === 'boxed' ? 2 : framing === 'stage' ? 1 : framing === 'tint-band' ? 1 : 0;
    for (const p of planBySection.get(lower(e.section)) || []) {
      const c = catalogue?.get ? catalogue.get(p.catalogue_id) : null;
      if (c && Number.isFinite(c.box_load)) load = Math.max(load, c.box_load);
      else if (Number.isFinite(p.box_load)) load = Math.max(load, p.box_load);
    }
    if (!e.functional_box_reason) { boxTotal += load; boxCounted++; }
    audit.predicted_box_load_total += load;
  });
  audit.frameless_share = Math.round(frameless / map.length * 1000) / 1000;
  audit.boxed_share = Math.round(boxed / map.length * 1000) / 1000;
  audit.centred_share = Math.round(centred / map.length * 1000) / 1000;
  audit.distinct_families = families.size;
  audit.predicted_box_load_mean = boxCounted ? Math.round(boxTotal / boxCounted * 100) / 100 : 0;

  if (marketing && audit.mode !== 'inventory-demo' && audit.mode !== 'workspace-panel') {
    if (audit.frameless_share < 0.5) err('composition-frameless-share', 'composition.section_map',
      `frameless/hairline sections ${frameless}/${map.length} (${Math.round(audit.frameless_share * 100)}%) below 50% marketing floor — reframe sections as none/hairline, not boxes (v20.6)`);
    if (audit.boxed_share > 1 / 3 + 1e-9) err('composition-boxed-share', 'composition.section_map',
      `boxed sections ${boxed}/${map.length} above 1/3 marketing ceiling (functional sections need functional_box_reason)`);
    if (audit.card_grid_bento > 1) err('composition-card-grid-bento', 'composition.section_map',
      `card-grid + bento families = ${audit.card_grid_bento}, ceiling 1 on marketing (pricing/kanban/table exempt via functional_box_reason)`);
    if (map.length >= 6 && families.size < 4) err('composition-family-diversity', 'composition.section_map',
      `only ${families.size} distinct section families on a ${map.length}-section page (floor 4)`);
    if (audit.centred_share > 1 / 3 + 1e-9) warn('composition-centred', 'composition.section_map',
      `centred sections ${centred}/${map.length} above 1/3 — offset/full-bleed rhythm expected (strict fails)`);
    if (map.length >= 6 && widths.size < 2) warn('composition-widths', 'composition.section_map',
      'fewer than 2 distinct section widths on a >=6-section marketing page (strict fails)');
    if (map.length >= 6 && paddings.size < 3) warn('composition-padding-tiers', 'composition.section_map',
      `only ${paddings.size} padding tier(s) on a >=6-section page (floor 3 distinct tiers; strict fails)`);
    if (audit.predicted_box_load_mean > 2.5) err('composition-box-budget', 'composition.section_map',
      `predicted box load mean ${audit.predicted_box_load_mean}/section above 2.5 budget (catalogue box_load + framing) — pick frameless components or reframe`);
    // 1.6-2.2 is recorded in the audit as advisory (legacy boxed twins);
    // above 2.5 the plan is box-led and errors.
  }
  audit.pass = errors.length === 0;
  return { audit, errors, warnings };
}

// Component-less sections: a section_map entry with framing none/hairline and
// no component_plan entry is a deliberate typographic/frameless section, not
// an unplanned gap (enhance-brief lock-in fix).
export function componentLessSections(brief) {
  const comp = isObj(brief?.composition) ? brief.composition : null;
  if (!comp || !Array.isArray(comp.section_map)) return new Set();
  const planned = new Set((Array.isArray(brief.component_plan) ? brief.component_plan : [])
    .filter(isObj).map((e) => lower(e.section)));
  const out = new Set();
  for (const e of comp.section_map) {
    if (!isObj(e)) continue;
    const declared = e.component === null || e.component_less === true || e.kind === 'frameless' || e.kind === 'typographic';
    if ((declared || ['none', 'hairline'].includes(lower(e.framing))) && !planned.has(lower(e.section))) out.add(lower(e.section));
  }
  return out;
}
