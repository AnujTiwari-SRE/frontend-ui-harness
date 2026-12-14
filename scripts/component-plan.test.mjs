// component-plan.test.mjs — v20.1 gate law tests (node --test).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { planIdsFromBrief, markersFromHtml, evaluateComponentPlan } from './lib/component-plan.mjs';

test('plan ids from enhance-brief component_plan shape', () => {
  const brief = { component_plan: [
    { catalogue_id: 'vanilla-nav-html', family: 'nav', section: 'nav' },
    { catalogue_id: 'sections-cta-band', family: 'cta', section: 'cta' },
  ] };
  assert.deepEqual(planIdsFromBrief(brief), ['vanilla-nav-html', 'sections-cta-band']);
});

test('markers scanned from html and jsx forms', () => {
  const html = '<section data-component="vanilla-hero-html"></section>' +
    "<div data-component='sections-cta-band'></div>" +
    '<Footer data-component={"vanilla-footer-html"} />';
  assert.deepEqual(markersFromHtml(html),
    ['vanilla-hero-html', 'sections-cta-band', 'vanilla-footer-html']);
});

test('missing planned marker fails, extra marker warns', () => {
  const r = evaluateComponentPlan({
    planned: ['a', 'b'], built: ['a', 'c'], recentBuilds: [],
  });
  assert.equal(r.status, 'FAIL');
  assert.deepEqual(r.missing, ['b']);
  assert.deepEqual(r.extra, ['c']);
  assert.equal(r.warnings.length, 1);
});

test('overlap >0.5 warns, >0.8 fails', () => {
  const warn = evaluateComponentPlan({
    planned: ['a', 'b', 'c', 'd'], built: ['a', 'b', 'c', 'd'],
    recentBuilds: [{ project: 'recent', componentPlan: ['a', 'b', 'c', 'x'] }],
  });
  assert.equal(warn.maxOverlap, 0.75);
  assert.equal(warn.status, 'PASS');
  assert.equal(warn.warnings.length, 1);
  const fail = evaluateComponentPlan({
    planned: ['a', 'b'], built: ['a', 'b'],
    recentBuilds: [{ project: 'recent', builtComponents: ['a', 'b'] }],
  });
  assert.equal(fail.maxOverlap, 1);
  assert.equal(fail.status, 'FAIL');
});
