// parallax-plan.mjs — Blueprint 39 (parallax layer planning) brief schema.
//
// brief.parallax_plan commits, BEFORE any asset is generated or code is
// written, the scene/layer plan for a transparent-depth-layer parallax
// surface: 1-6 scenes, each with z-scene / z-mid / z-near transparent
// planes, declared text-safe zones with a contrast floor, a fallback
// poster, a reduced-motion settled state and a small-screen behaviour.
//
// Asset routes (the cost law):
//   zero-spend-svg-canvas  DEFAULT. Layers are hand-authored SVG / canvas
//                          planes drawn from tokens. No API key, no spend.
//   byok-gemini-paid       Opt-in only. Image generation through the user's
//                          own paid Gemini API key (the nano-banana route
//                          this pattern is adapted from has NO free tier).
//                          Requires cost_ack {acknowledged: true, warning}
//                          naming the paid/no-free-tier fact, or validation
//                          FAILS. The kit never vendors keys or paid assets.
//
// Adapted pattern: google-gemini/demolab nano-banana-parallax skill
// (Apache-2.0; see THIRD-PARTY-NOTICES.md) — 5-6 scenes, 3 transparent
// depth layers per scene, text-readability check. Adapted, not vendored:
// no upstream code, prompts, assets or keys ship in this kit, and the
// default route spends nothing.
//
// This module is the shared structural validator. scripts/enhance-brief.mjs
// imports it; scripts/check-parallax-layers.mjs imports it for the pixel
// QA half; api/src/brief-validate.mjs mirrors it in-API (it never imports
// kit scripts — if the two disagree, this module is canonical).

export const PARALLAX_ASSET_ROUTES = ['zero-spend-svg-canvas', 'byok-gemini-paid'];
export const PARALLAX_DEFAULT_ROUTE = 'zero-spend-svg-canvas';
export const PARALLAX_PLANE_ROLES = ['z-scene', 'z-mid', 'z-near'];
export const PARALLAX_PLANE_FORMATS = ['png', 'webp', 'svg', 'canvas'];
export const PARALLAX_TEXT_ROLES = ['headline', 'body', 'cta'];
export const PARALLAX_SMALL_SCREEN = ['static', 'reduced-depth', 'poster'];
export const PARALLAX_MAX_SCENES = 6;

// Blueprint 39 trigger: declared id 39, or explicit layered-parallax intent.
// Plain "parallax" alone is NOT a trigger (an ordinary parallax band is
// Blueprint 27/34 territory); scene/layer/depth language is.
export const PARALLAX_TRIGGER_RE =
  /\b(parallax (?:scene|story|layers?|hero|planning)|layered parallax|depth layers?|transparent layers?|nano[- ]banana|parallax_plan)\b/i;

const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const lower = (v) => String(v ?? '').trim().toLowerCase();
const isNum = (v) => typeof v === 'number' && Number.isFinite(v);

// validateParallaxPlan(plan, { err, warn, sectionOrder, themeMode })
//   err(code, field, message) / warn(code, field, message) collect findings
//   with field paths rooted at "parallax_plan".
//   sectionOrder: array of section ids from the brief (may be empty).
//   themeMode: brief.theme.mode ("toggle" default | "single-explicit") —
//     text-safe zones must be checked in both themes unless single-explicit.
// Returns the audit block {present, asset_route, scenes, planes, pass}
// (pass is computed from errors added during this call).
export function validateParallaxPlan(plan, { err, warn, sectionOrder = [], themeMode = 'toggle' } = {}) {
  const audit = { present: Boolean(plan), asset_route: null, scenes: 0, planes: 0, pass: false };
  let errorCount = 0;
  const fail = (code, field, message) => { errorCount += 1; err(code, field, message); };

  if (!isObj(plan)) {
    fail('parallax-plan', 'parallax_plan',
      'parallax_plan must be an object {asset_route, cost_ack?, scenes[], readability} (Blueprint 39)');
    return audit;
  }

  // --- asset route + cost law -------------------------------------------
  const route = plan.asset_route === undefined ? PARALLAX_DEFAULT_ROUTE : lower(plan.asset_route);
  audit.asset_route = route || null;
  if (!PARALLAX_ASSET_ROUTES.includes(route)) {
    fail('parallax-asset-route', 'parallax_plan.asset_route',
      `asset_route must be one of ${PARALLAX_ASSET_ROUTES.join('|')} (got ${JSON.stringify(plan.asset_route ?? null)}); ` +
      'zero-spend-svg-canvas is the default and spends nothing');
  } else if (route === 'byok-gemini-paid') {
    const ack = isObj(plan.cost_ack) ? plan.cost_ack : null;
    const warning = ack && typeof ack.warning === 'string' ? ack.warning.trim() : '';
    if (!ack || ack.acknowledged !== true || warning.length < 30 ||
        !/paid/i.test(warning) || !/(no free|not free|charges?|costs?|billed|billing)/i.test(warning)) {
      fail('parallax-cost-ack', 'parallax_plan.cost_ack',
        'asset_route "byok-gemini-paid" requires cost_ack {acknowledged: true, warning: ">=30 chars naming that the ' +
        'Gemini image route is paid with no free tier and generation is billed to the user\'s own key"} — ' +
        'paid generation is never entered silently; the zero-spend-svg-canvas route needs no ack');
    }
  } else if (plan.cost_ack !== undefined) {
    warn('parallax-cost-ack-unneeded', 'parallax_plan.cost_ack',
      'cost_ack is present on the zero-spend route; it is only meaningful for byok-gemini-paid — remove it or switch the route deliberately');
  }

  // --- readability contract ---------------------------------------------
  const readability = isObj(plan.readability) ? plan.readability : null;
  if (!readability || lower(readability.method) !== 'pixel-contrast') {
    fail('parallax-readability', 'parallax_plan.readability',
      'readability {method: "pixel-contrast"} is required: text over moving layers is proven by ' +
      'scripts/check-parallax-layers.mjs sampling the composited planes inside each text-safe zone, not by eyeballing');
  }

  // --- scenes -------------------------------------------------------------
  const scenes = Array.isArray(plan.scenes) ? plan.scenes : null;
  if (!scenes || scenes.length < 1 || scenes.length > PARALLAX_MAX_SCENES) {
    fail('parallax-scenes', 'parallax_plan.scenes',
      `scenes must list 1-${PARALLAX_MAX_SCENES} scenes (got ${scenes ? scenes.length : 'none'}); ` +
      'a layered story is 5-6 scenes, a single hero scene is 1 — more than 6 is a film, not a page');
    return audit;
  }
  audit.scenes = scenes.length;
  const ordered = sectionOrder.map((s) => lower(isObj(s) ? (s.id ?? s.name) : s)).filter(Boolean);
  const sceneIds = new Set();

  scenes.forEach((scene, i) => {
    const at = `parallax_plan.scenes[${i}]`;
    if (!isObj(scene)) { fail('parallax-scene', at, 'each scene must be an object {id, section, planes[], text_safe_zones[], fallback_poster, reduced_motion, small_screen}'); return; }
    const id = lower(scene.id);
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(id)) fail('parallax-scene-id', `${at}.id`, 'scene id must be kebab-case');
    else if (sceneIds.has(id)) fail('parallax-scene-id', `${at}.id`, `duplicate scene id "${id}"`);
    else sceneIds.add(id);
    if (ordered.length && !ordered.includes(lower(scene.section))) {
      fail('parallax-scene-section', `${at}.section`,
        `scene.section ${JSON.stringify(scene.section ?? null)} must be one of section_order (${ordered.join(', ')}) — a scene with no home section never renders`);
    }

    // planes: z-scene / z-mid / z-near, all transparent, depth ordered.
    const planes = Array.isArray(scene.planes) ? scene.planes : [];
    audit.planes += planes.length;
    const byRole = { 'z-scene': [], 'z-mid': [], 'z-near': [] };
    planes.forEach((plane, j) => {
      const pat = `${at}.planes[${j}]`;
      if (!isObj(plane)) { fail('parallax-plane', pat, 'each plane must be an object {role, asset, format, transparent: true, depth_factor, alt|decorative}'); return; }
      const role = lower(plane.role);
      if (!PARALLAX_PLANE_ROLES.includes(role)) {
        fail('parallax-plane-role', `${pat}.role`, `plane role must be one of ${PARALLAX_PLANE_ROLES.join('|')} (got ${JSON.stringify(plane.role ?? null)})`);
      } else byRole[role].push(plane);
      if (typeof plane.asset !== 'string' || !plane.asset.trim()) {
        fail('parallax-plane-asset', `${pat}.asset`, 'plane.asset must name the layer asset (path or canvas module) — an unnamed plane cannot be QA-checked');
      }
      if (!PARALLAX_PLANE_FORMATS.includes(lower(plane.format))) {
        fail('parallax-plane-format', `${pat}.format`, `plane format must be one of ${PARALLAX_PLANE_FORMATS.join('|')} (got ${JSON.stringify(plane.format ?? null)}); jpeg has no alpha and can never be a transparent plane`);
      }
      if (plane.transparent !== true) {
        fail('parallax-plane-transparent', `${pat}.transparent`,
          'every plane must declare transparent: true — depth comes from alpha cutouts composited over the scene, an opaque rectangle is a slideshow');
      }
      if (!isNum(plane.depth_factor) || plane.depth_factor < 0 || plane.depth_factor > 1) {
        fail('parallax-plane-depth', `${pat}.depth_factor`, 'depth_factor must be a number 0-1 (scroll-travel multiplier; near planes travel most)');
      }
      const decorative = plane.decorative === true;
      if (!decorative && (typeof plane.alt !== 'string' || plane.alt.trim().length < 8)) {
        fail('parallax-plane-alt', `${pat}.alt`,
          'plane needs alt text >=8 chars, or decorative: true when it carries no information (the poster/fallback carries the meaning)');
      }
    });
    for (const role of PARALLAX_PLANE_ROLES) {
      if (!byRole[role].length) {
        fail('parallax-plane-missing', `${at}.planes`,
          `scene "${id || i}" is missing its ${role} plane — Blueprint 39 scenes are exactly the 3-plane stack z-scene + z-mid + z-near (extra planes may repeat a role, none may be absent)`);
      }
    }
    const depths = (role) => byRole[role].map((p) => p.depth_factor).filter(isNum);
    const [sceneD, midD, nearD] = [depths('z-scene'), depths('z-mid'), depths('z-near')];
    if (sceneD.length && midD.length && Math.max(...sceneD) >= Math.min(...midD)) {
      fail('parallax-plane-depth-order', `${at}.planes`,
        'depth_factor must increase toward the viewer: every z-scene plane travels less than every z-mid plane, which travels less than every z-near plane');
    }
    if (midD.length && nearD.length && Math.max(...midD) >= Math.min(...nearD)) {
      fail('parallax-plane-depth-order', `${at}.planes`,
        'depth_factor must increase toward the viewer: every z-mid plane travels less than every z-near plane');
    }
    if (sceneD.some((d) => d > 0.25)) {
      fail('parallax-plane-depth-cap', `${at}.planes`, 'z-scene depth_factor must be <=0.25 — the backdrop anchors the scene, it does not chase the scroll');
    }
    if (nearD.some((d) => d > 0.7)) {
      fail('parallax-plane-depth-cap', `${at}.planes`, 'z-near depth_factor must be <=0.7 — beyond that the foreground outruns reading and induces motion sickness');
    }

    // text-safe zones.
    const zones = Array.isArray(scene.text_safe_zones) ? scene.text_safe_zones : null;
    if (scene.has_text !== false && (!zones || zones.length < 1)) {
      fail('parallax-text-safe-zones', `${at}.text_safe_zones`,
        'a scene carrying text must declare >=1 text-safe zone {id, text_role, rect, min_contrast, scrim, text_token|text_color, themes} ' +
        '(or has_text: false for a purely visual scene) — undeclared text over moving layers is unreadable by construction');
    }
    (zones || []).forEach((zone, j) => {
      const zat = `${at}.text_safe_zones[${j}]`;
      if (!isObj(zone)) { fail('parallax-text-safe-zone', zat, 'each text-safe zone must be an object {id, text_role, rect, min_contrast, scrim, text_token|text_color, themes}'); return; }
      const textRole = lower(zone.text_role);
      if (!PARALLAX_TEXT_ROLES.includes(textRole)) {
        fail('parallax-text-role', `${zat}.text_role`, `text_role must be one of ${PARALLAX_TEXT_ROLES.join('|')} (got ${JSON.stringify(zone.text_role ?? null)})`);
      }
      const rect = isObj(zone.rect) ? zone.rect : {};
      const rectOk = ['x', 'y', 'w', 'h'].every((k) => isNum(rect[k])) &&
        rect.x >= 0 && rect.y >= 0 && rect.w > 0 && rect.h > 0 &&
        rect.x + rect.w <= 1 && rect.y + rect.h <= 1;
      if (!rectOk) {
        fail('parallax-text-safe-rect', `${zat}.rect`,
          'rect {x, y, w, h} must be normalised 0-1 scene coordinates with x+w<=1 and y+h<=1 — the QA checker samples exactly this region');
      }
      const floor = textRole === 'headline' ? 3 : 4.5;
      if (!isNum(zone.min_contrast) || zone.min_contrast < floor) {
        fail('parallax-text-contrast-floor', `${zat}.min_contrast`,
          `min_contrast must be >=${floor} for ${textRole || 'this'} text (WCAG AA: 4.5 body/cta, 3 large headline) — a lower floor plans unreadable text`);
      }
      if (!['none', 'token'].includes(lower(zone.scrim))) {
        fail('parallax-text-scrim', `${zat}.scrim`,
          'scrim must be "token" (a token-coloured scrim behind the text, the reliable route) or "none" (the pixel check must then pass on raw layers)');
      }
      const hasToken = typeof zone.text_token === 'string' && /^--[a-z0-9-]+$/.test(zone.text_token.trim());
      const hasColor = typeof zone.text_color === 'string' && /^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i.test(zone.text_color.trim());
      if (!hasToken && !hasColor) {
        fail('parallax-text-colour', zat,
          'zone must name its text colour as text_token ("--foreground", brief form) or text_color ("#rrggbb", QA-manifest form) — contrast cannot be checked against an unnamed colour');
      }
      const themes = Array.isArray(zone.themes) ? zone.themes.map(lower) : [];
      const themesOk = themeMode === 'single-explicit'
        ? themes.length >= 1 && themes.every((t) => ['light', 'dark'].includes(t))
        : themes.includes('light') && themes.includes('dark');
      if (!themesOk) {
        fail('parallax-text-themes', `${zat}.themes`,
          themeMode === 'single-explicit'
            ? 'themes must name the single shipped theme ("light" or "dark")'
            : 'themes must be ["light", "dark"] — layers that read in one theme wash out in the other; the theme button (14d) makes both live surfaces');
      }
    });

    if (typeof scene.fallback_poster !== 'string' || !scene.fallback_poster.trim()) {
      fail('parallax-fallback-poster', `${at}.fallback_poster`,
        'fallback_poster must name the static poster shown for reduced-motion, small screens, asset failure and no-JS — never a blank stage');
    }
    if (typeof scene.reduced_motion !== 'string' || scene.reduced_motion.trim().length < 15) {
      fail('parallax-reduced-motion', `${at}.reduced_motion`,
        'reduced_motion must state (>=15 chars) the settled state under prefers-reduced-motion (planes composed statically / poster, text in DOM order, no scroll travel)');
    }
    if (!PARALLAX_SMALL_SCREEN.includes(lower(scene.small_screen))) {
      fail('parallax-small-screen', `${at}.small_screen`,
        `small_screen must be one of ${PARALLAX_SMALL_SCREEN.join('|')} (got ${JSON.stringify(scene.small_screen ?? null)}) — parallax is reduced or off on small/touch screens (responsive law 14e)`);
    }
  });

  audit.pass = errorCount === 0;
  return audit;
}
