// The drawings: loaded as they come into view, kept by the browser until they change.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import { hassOf, load, state } from './harness.mjs';

const ctx = load();
const dir = new URL('../custom_components/starter/frontend/art/', import.meta.url);

test('the address of the drawings carries their fingerprint', () => {
  const hash = createHash('sha256');
  for (const name of readdirSync(dir).sort()) {
    hash.update(`${name}\n`);
    hash.update(readFileSync(new URL(name, dir)));
  }
  const now = hash.digest('hex').slice(0, 10);
  assert.ok(ctx.window.Starter.art('kitchen', false).endsWith(`/kitchen-light.svg?v=${now}`), `STARTER_ART_HASH in src/starter-card/helpers.js must be '${now}'`);
});

test('every drawing waits to be in view', () => {
  const p = new ctx.p.StarterPanel();
  p._hass = hassOf('en');
  p._data = state();
  p._data.areas.push({ id: 'g', name: 'Garden' }, { id: 't', name: 'Terrace' });
  p._sel = new Set();
  p._news = { since: '2026-12-01T00:00:00Z', projects: [], releases: [] };
  p._settings = { options: { notify: [] } };
  p._picking = 'kitchen';
  const t = p._t();
  for (const html of [p._analysis(t), p._recommend(t), p._newsTab(t), p._dashboard(t), p._settingsTab(t)]) {
    const drawings = html.match(/<img [^>]*starter_frontend\/art[^>]*>/g) || [];
    assert.ok(drawings.length);
    // Before the address: some browsers start loading as soon as they read it
    for (const img of drawings) assert.match(img, /loading="lazy".* src=/);
  }
});
