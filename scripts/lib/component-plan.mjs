// lib/component-plan.mjs — v20.1 component-plan enforcement (shared logic).
// The brief's component_plan maps sections -> catalogue component ids.
// Built markup carries data-component="<catalogue-id>" on each assembled
// section/component root. This module is the single source of truth for
// plan-vs-built evaluation, used by verification/verify.mjs (rendered DOM
// markers) and scripts/check-component-plan.mjs (static HTML/source scan).
//
// Gate law (v20.1):
//   - planned id with no built marker        -> FAIL (missing)
//   - built marker not in the plan           -> WARN (extra, reported)
//   - component overlap vs a recent build    -> measured ratio
//       > 0.5  WARN (diversity baton threshold, same as enhance-brief)
//       > 0.8  FAIL (near-identical component set inside the window)
//   Overlap = |built ∩ recent| / |built| (unique ids). Recent entries may
//   carry componentPlan (ids), componentIds, or components arrays.

export function planIdsFromBrief(brief) {
  const raw = brief && (brief.component_plan || brief.componentPlan || brief.components);
  if (!Array.isArray(raw)) return [];
  return raw
    .map((x) => (typeof x === 'string' ? x : x && (x.catalogue_id || x.catalogueId || x.id || x.component)) || null)
    .filter(Boolean);
}

export function markersFromHtml(html) {
  const ids = [];
  const re = /data-component\s*=\s*(?:"([^"]+)"|'([^']+)'|\{?\s*["'`]([^"'`]+)["'`]\s*\}?)/g;
  let m;
  while ((m = re.exec(String(html || ''))) !== null) {
    const id = (m[1] || m[2] || m[3] || '').trim();
    if (id) ids.push(id);
  }
  return ids;
}

const uniq = (arr) => [...new Set(arr)];

export function recentComponentIds(entry) {
  const raw = entry && (entry.componentPlan || entry.componentIds || entry.components || entry.builtComponents);
  if (!Array.isArray(raw)) return [];
  return uniq(raw.map((x) => (typeof x === 'string' ? x : x && (x.catalogue_id || x.catalogueId || x.id)) || null).filter(Boolean));
}

export function evaluateComponentPlan({ planned = [], built = [], recentBuilds = [] } = {}) {
  const plannedU = uniq(planned);
  const builtU = uniq(built);
  const missing = plannedU.filter((id) => !builtU.includes(id));
  const extra = builtU.filter((id) => !plannedU.includes(id));
  const overlaps = [];
  for (const entry of recentBuilds || []) {
    const recent = recentComponentIds(entry);
    if (!recent.length || !builtU.length) continue;
    const shared = builtU.filter((id) => recent.includes(id));
    overlaps.push({
      project: entry.project || entry.date || 'unknown',
      ratio: Math.round((shared.length / builtU.length) * 1000) / 1000,
      shared,
    });
  }
  overlaps.sort((a, b) => b.ratio - a.ratio);
  const maxOverlap = overlaps.length ? overlaps[0].ratio : 0;
  const failures = [];
  const warnings = [];
  if (plannedU.length && missing.length) {
    failures.push('component-plan: planned catalogue components missing from built markup (no data-component marker): ' + missing.join(', '));
  }
  if (plannedU.length && extra.length) {
    warnings.push('component-plan: built data-component markers not in the brief plan: ' + extra.join(', ') + ' — add them to component_plan or remove the markers');
  }
  if (maxOverlap > 0.8) {
    failures.push('component-plan overlap ' + maxOverlap + ' > 0.8 vs recent build "' + overlaps[0].project + '" — near-identical component set inside the diversity window; swap section variants');
  } else if (maxOverlap > 0.5) {
    warnings.push('component-plan overlap ' + maxOverlap + ' > 0.5 vs recent build "' + overlaps[0].project + '" (diversity baton threshold) — consider swapping a section variant');
  }
  return {
    planned: plannedU,
    built: builtU,
    builtMarkers: built,
    missing,
    extra,
    overlaps,
    maxOverlap,
    failures,
    warnings,
    status: failures.length ? 'FAIL' : plannedU.length ? 'PASS' : 'no_plan',
  };
}
