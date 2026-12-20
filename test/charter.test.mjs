// ha-* charter: no filled button (an outline on a see-through face, the accent on the outline of the main action of a
// block), tiles with a 10 px radius, in the card and in the panel.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { bundle } from '../scripts/bundle.mjs';

const css = bundle('src/starter-card/index.js') + bundle('src/starter-panel/index.js');
// The declarations of every CSS rule of the frontend with this exact selector.
const rules = (sel) => [...css.matchAll(new RegExp(`(?:^|['"\\s}])${sel.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')} ?\\{([^}]*)\\}`, 'g'))].map((m) => m[1]);
const rule = (sel) => rules(sel).join(';');

test('charter: no filled button', () => {
  for (const sel of ['.btn', '.rb', '.fp', '.seg button', '.pf-pill', '.pf-pill[aria-selected="true"]']) {
    assert.ok(rule(sel), `${sel} is styled`);
    assert.doesNotMatch(rule(sel).replace(/background: ?(transparent|var\(--card-background-color, #fff\)|var\(--secondary-background-color\)|color-mix\(in srgb, var\(--card-background-color, #fff\) \d+%, transparent\));?/g, ''), /background:/, sel);
  }
  assert.match(rule('.btn'), /border-radius:18px/);
  assert.match(rule('.btn'), /var\(--primary-text-color\) 18%, transparent/);
  // Hover: an accent tint of 8 % at most
  for (const m of css.matchAll(/:hover \{ background:color-mix\(in srgb, [^ ]+ (\d+)%/g)) assert.ok(Number(m[1]) <= 8, m[0]);
});

test('charter: tiles with a 10 px radius', () => {
  const tiles = rules('.tile');
  assert.ok(tiles.length >= 1);
  assert.match(tiles[0], /border-radius:10px/);
});
