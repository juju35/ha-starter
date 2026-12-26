// The cards: languages, plurals, the sensors found, the full card and the mini card drawn from them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { hassOf, load, sensors } from './harness.mjs';

const ctx = load();
const C = ctx.c;

test('every language has the English keys and placeholders', () => {
  const en = C.StarterI18n.en;
  const base = (k) => k.replace(/_(zero|one|two|few|many|other)$/, '');
  const plural = new Set(Object.keys(en).filter((k) => /_other$/.test(k)).map(base));
  const keys = Object.keys(en).filter((k) => !plural.has(base(k)));
  assert.equal(Object.keys(C.StarterI18n).length, 22);
  for (const [lang, table] of Object.entries(C.StarterI18n)) {
    for (const k of keys) assert.ok(k in table, `${lang}.${k}`);
    for (const p of plural) assert.ok(`${p}_other` in table, `${lang}.${p}_other`);
    for (const [k, v] of Object.entries(table)) {
      const ref = en[k] ?? en[`${base(k)}_other`];
      assert.ok(ref !== undefined, `${lang}.${k} is not an English key`);
      // A form for one may leave the count out (« the selected project »)
      if (!/_(zero|one|two)$/.test(k)) assert.deepEqual((v.match(/\{\w+\}/g) || []).sort(), (ref.match(/\{\w+\}/g) || []).sort(), `${lang}.${k}`);
    }
  }
});

test('plurals follow each language', () => {
  const pl = C.starterT({ locale: { language: 'pl' } });
  assert.equal(C.starterPlural(pl, 'areas', 1, 'pl'), '1 obszar');
  assert.equal(C.starterPlural(pl, 'areas', 3, 'pl'), '3 obszary');
  assert.equal(C.starterPlural(pl, 'areas', 5, 'pl'), '5 obszarów');
  const en = C.starterT({ locale: { language: 'en' } });
  assert.equal(C.starterPlural(en, 'areas', 1, 'en'), '1 area');
  assert.equal(C.starterPlural(en, 'areas', 6, 'en'), '6 areas');
});

test('the sensors are found by their attributes', () => {
  const s = C.starterSensors({ states: sensors });
  assert.equal(s.recommended.state, '9');
  assert.equal(s.news.state, '3');
  assert.equal(s.updates.state, '1');
  const other = { ...sensors, 'sensor.x': { state: '1', attributes: { projects: [], summary: {}, installed: 1 } } };
  const s2 = C.starterSensors({ states: other, entities: { 'sensor.x': { platform: 'other' } } });
  assert.notEqual(s2.recommended?.entity_id, 'sensor.x', 'another integration is left out');
});

test('the full card shows the counts, the projects and Install for an administrator', () => {
  const card = new C.StarterCard();
  card.setConfig({});
  card.hass = hassOf('en', true);
  const html = card.shadowRoot.innerHTML;
  assert.match(html, /9 to install/);
  assert.match(html, /Light Card/);
  assert.match(html, /Philips Hue ×14/);
  assert.match(html, /data-install="ha-light-card"/);
  assert.match(html, /Open Starter/);
  assert.doesNotMatch(html, /undefined|NaN/);
});

test('no Install button nor panel link for a user who is not an administrator', () => {
  const card = new C.StarterCard();
  card.setConfig({ max_items: 2 });
  card.hass = hassOf('en', false);
  const html = card.shadowRoot.innerHTML;
  assert.doesNotMatch(html, /data-install/);
  assert.doesNotMatch(html, /data-open/);
  assert.doesNotMatch(html, /Home Camera/, 'max_items');
});

test('the mini card says what the home is and unfolds', () => {
  const card = new C.StarterMiniCard();
  card.setConfig({});
  card.hass = hassOf('fr');
  let html = card.shadowRoot.innerHTML;
  assert.match(html, /6 zones · 38 appareils|6 pièces · 38 appareils/);
  assert.doesNotMatch(html, /data-install/);
  card._open = true;
  card._render();
  html = card.shadowRoot.innerHTML;
  assert.match(html, /data-install/);
});

test('without illustration the header is the plain one; every language draws', () => {
  for (const lang of Object.keys(C.StarterI18n)) {
    const card = new C.StarterCard();
    card.setConfig({ illustration: false });
    card.hass = hassOf(lang);
    const html = card.shadowRoot.innerHTML;
    assert.match(html, /class="plain"/, lang);
    assert.doesNotMatch(html, /undefined|NaN|\{n\}|\{when\}/, lang);
  }
});

test('the Marketplace link of a project', () => {
  assert.match(C.starterMarketplaceUrl({ slug: 'ha-camera', kind: 'integration' }), /repository=ha-camera&category=integration/);
  assert.match(C.starterMarketplaceUrl({ slug: 'ha-light-card', kind: 'card' }), /category=plugin/);
});

test('cards are registered for the card picker', () => {
  const types = ctx.window.customCards.map((c) => c.type);
  assert.deepEqual(types, ['starter-card', 'starter-mini-card']);
});

test('the card shows the installation while the job lists the project, then Install comes back', () => {
  const withJob = (installing, n) => {
    const h = hassOf('en', true);
    const rec = h.states['sensor.starter_projects_to_install'];
    h.states = { ...h.states, 'sensor.starter_projects_to_install': { ...rec, last_updated: String(n), attributes: { ...rec.attributes, installing } } };
    return h;
  };
  const card = new C.StarterCard();
  card.setConfig({});
  card.hass = withJob([], 1);
  card._installing = 'ha-light-card';
  card.hass = withJob(['ha-light-card', 'ha-camera'], 2);
  assert.doesNotMatch(card.shadowRoot.innerHTML, /data-install/, 'no second installation meanwhile');
  assert.match(card.shadowRoot.innerHTML, /Installing/);
  // Long after the 8 seconds of old: still busy while the job holds it
  card.hass = withJob(['ha-light-card'], 3);
  assert.equal(card._installing, 'ha-light-card');
  card.hass = withJob([], 4);
  assert.equal(card._installing, null);
  assert.match(card.shadowRoot.innerHTML, /data-install="ha-light-card"/);
  clearTimeout(card._installTimer);
});

test('a job started elsewhere is shown step by step', () => {
  const h = hassOf('en', true);
  const rec = h.states['sensor.starter_projects_to_install'];
  h.states = { ...h.states, 'sensor.starter_projects_to_install': { ...rec, last_updated: '9', attributes: { ...rec.attributes, installing: ['ha-camera'], job: { done: 1, steps: [{ slug: 'ha-light-card', title: 'Light Card', state: 'done' }, { slug: 'ha-camera', title: 'Home Camera', state: 'installing' }] } } } };
  const card = new C.StarterCard();
  card.setConfig({});
  card.hass = h;
  const html = card.shadowRoot.innerHTML;
  assert.match(html, /1 of 2/);
  assert.match(html, /50 %/);
  assert.match(html, /Home Camera/);
  assert.doesNotMatch(html, /data-install|undefined|NaN/);
});

test('a redraw keeps the same <ha-card>, never empty in between', () => {
  for (const Card of [C.StarterCard, C.StarterMiniCard]) {
    const card = new Card();
    let drawn = null;
    let writes = 0;
    card.attachShadow = () => ({
      addEventListener() {},
      querySelector: (selector) => (selector === 'ha-card' ? drawn : null),
      set innerHTML(html) {
        writes += 1;
        drawn = { innerHTML: '' };
      },
    });
    card._config = {};
    card._hass = hassOf('en');
    card._render();
    card._render();
    assert.equal(writes, 1, Card.name);
    assert.match(drawn.innerHTML, /class="/, Card.name);
  }
});
