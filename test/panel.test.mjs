// The panel: every tab draws from a Starter state, in every language, with no undefined or NaN; the search and the
// filters; the selection and the install progress; the dashboard preview from the screenshots.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { hassOf, load, state } from './harness.mjs';

const ctx = load();
const { StarterPanel } = ctx.p;

function panel(lang = 'en') {
  const p = new StarterPanel();
  p._hass = hassOf(lang);
  p._data = state();
  p._sel = new Set(['ha-light-card', 'ha-vacuum-card', 'ha-camera']);
  p._news = { since: '2026-12-01T00:00:00Z', projects: ['ha-vacuum-card'], releases: [{ slug: 'ha-room-card', kind: 'release', date: '2026-12-15', version: '3.4.0', major: false, features: ['Floors in the overview'], update: true }], features: ['ha-room-card'], count: 2 };
  p._plan = { views: [{ title: 'Living room', path: 'living-room', icon: 'mdi:sofa', kind: 'room', cards: [{ type: 'custom:light-card', entity: 'light.floor', _starter: 'ha-light-card' }, { type: 'custom:vacuum-card', _starter: 'ha-vacuum-card' }] }] };
  p._settings = { options: { badge: true, news_fit_only: true, notify: [], hide_header: 'never' }, notify_services: ['notify.mobile_app_phone'] };
  return p;
}

test('every tab draws in every language', () => {
  for (const lang of Object.keys(ctx.c.StarterI18n)) {
    for (const tab of ['analysis', 'recommend', 'news', 'dashboard', 'settings']) {
      const p = panel(lang);
      p._tab = tab;
      const t = p._t();
      const html = p._banner(t) + p._tabbar(t) + p._content(t);
      assert.doesNotMatch(html, /undefined|NaN|\{n\}|\{name\}|\{when\}/, `${lang} ${tab}`);
    }
  }
});

test('recommendations: grouped by category, the selection and the install progress', () => {
  const p = panel();
  const t = p._t();
  const html = p._recommend(t);
  assert.match(html, /Home control/);
  assert.match(html, /Security/);
  assert.match(html, /Philips Hue ×3/);
  assert.match(html, /Install the 3 selected/);
  assert.match(html, /The integration needs one restart/);
  assert.match(html, /Installing · 1 of 2/);
  assert.doesNotMatch(html, /Pool Card/, 'a project that does not fit is not recommended');
  assert.match(html, /data-update="ha-room-card"/, 'an installed project with an update');
});

test('tiles: an info button to the project page, the screenshot when there is one', () => {
  const p = panel();
  const t = p._t();
  const rec = p._recommend(t);
  assert.match(rec, /<a class="rb flat" href="https:\/\/juju35\.github\.io\/homeassistant-projects\/projects\/ha-light-card\/" target="_blank" rel="noopener"/);
  assert.match(rec, /<img class="thumb" src="https:\/\/raw\.githubusercontent\.com\/juju35\/ha-light-card\/[^"]+" alt="Preview of Light Card" loading="lazy"/);
  assert.match(rec, /chip flat trunc" title="Roborock S8"/, 'a device name is cut, the full name on hover');
  assert.equal((rec.match(/class="thumb"/g) || []).length, 1, 'no screenshot for a project without one');
  const news = p._newsTab(t);
  assert.match(news, /projects\/ha-vacuum-card\//, 'a new project has its info button');
  assert.match(news, /projects\/ha-room-card\/"/, 'a new feature has its info button');
  assert.doesNotMatch(news, /chip ok[^"]*trunc/, 'the fit chip with its icon is not cut');
});

test('search covers every project, accents and keywords included', () => {
  const p = panel();
  p._q = 'piscine';
  assert.match(p._recommend(p._t()), /Pool Card/);
  p._q = 'lumiere';
  const html = p._recommend(p._t());
  assert.match(html, /Light Card/);
  assert.doesNotMatch(html, /Vacuum Card/);
  p._q = 'zzzz';
  assert.match(p._recommend(p._t()), /No project matches/);
});

test('filters and the room view', () => {
  const p = panel();
  p._filter = 'optional';
  // The main column only: the side column lists the projects being installed
  let html = p._recommend(p._t()).split('col-side')[0];
  assert.match(html, /Tapo Cameras/);
  assert.doesNotMatch(html, /Light Card/);
  p._filter = 'all';
  p._view = 'room';
  html = p._recommend(p._t());
  assert.match(html, /Living room/);
  assert.match(html, /Whole home/);
});

test('without the Marketplace: links to add each project', () => {
  const p = panel();
  p._data.marketplace = false;
  const html = p._recommend(p._t());
  assert.match(html, /marketplace_repository\/\?owner=juju35&amp;repository=ha-light-card/);
  assert.doesNotMatch(html, /data-act="install"/);
});

test('what is new: new projects and the features of installed ones', () => {
  const p = panel();
  const html = p._newsTab(p._t());
  assert.match(html, /Vacuum Card/);
  assert.match(html, /Floors in the overview/);
  assert.match(html, /Update to 3.4.0/);
});

test('dashboard: the cards from their screenshots, a card left out', () => {
  const p = panel();
  p._drop.add('0:1');
  const html = p._dashboard(p._t());
  assert.match(html, /lc-floor\.png/);
  assert.match(html, /Left out/);
  assert.match(html, /1 of 2 cards kept/);
  assert.match(html, /Not installed yet/);
});

test('the restart asks first', () => {
  const p = panel();
  p._data.job = { slugs: ['ha-camera'], done: ['ha-camera'], failed: {}, current: null, running: false, restart_needed: true };
  let html = p._job(p._t());
  assert.match(html, /Restart Home Assistant/);
  p._confirmRestart = true;
  html = p._job(p._t());
  assert.match(html, /Restart now/);
});

test('a state without the catalogue keeps the one received first', () => {
  const p = panel();
  p._render = () => {};
  const first = state();
  p._onState(first);
  const { catalog: _c, ...update } = state();
  p._onState({ ...update, job: { slugs: ['ha-light-card'], done: [], failed: {}, current: 'ha-light-card', running: true } });
  assert.equal(p._data.catalog, first.catalog);
  assert.ok(p._data.job.running);
});

// A click on a button that carries these data attributes, as the shadow root would deliver it
function click(p, dataset) {
  const el = { dataset };
  p._root = { contains: () => true };
  p._render = () => {};
  p._click({ target: { closest: () => el } });
}

test('bulk selection: a group box with three states, select all and unselect all', () => {
  const p = panel();
  const t = p._t();
  p._sel = new Set(['ha-light-card']);
  const html = p._recommend(t);
  assert.match(html, /data-many="ha-light-card"[^>]*aria-checked="true"/, 'a full group unticks');
  assert.match(html, /<button class="lnk" data-many="ha-light-card,ha-vacuum-card,ha-camera,ha-tapo" data-on="1">Select all</, 'select all ticks what is shown and can be ticked');
  assert.match(html, /data-many="ha-camera,ha-tapo"[^>]*aria-checked="false"/, 'an empty group ticks');
  assert.doesNotMatch(html, /data-many="[^"]*ha-room-card/, 'an installed project is never bulk-ticked');
  click(p, { many: 'ha-vacuum-card,ha-camera', on: '1' });
  assert.ok(p._sel.has('ha-vacuum-card') && p._sel.has('ha-camera'));
  click(p, { many: 'ha-vacuum-card', on: '0' });
  assert.ok(!p._sel.has('ha-vacuum-card'));
  p._sel = new Set(['ha-camera']);
  assert.match(p._recommend(t), /data-many="ha-camera,ha-tapo"[^>]*aria-checked="mixed"/, 'a group partly ticked');
  click(p, { clear: '' });
  assert.equal(p._sel.size, 0);
  p._sel = new Set(['ha-light-card', 'ha-vacuum-card', 'ha-camera', 'ha-tapo']);
  assert.match(p._recommend(t), /<button class="lnk" data-clear>Unselect all</, 'once all is ticked, the link unticks');
  assert.doesNotMatch(p._recommend(t), />Select all</);
  p._sel = new Set();
  const news = p._newsTab(t);
  assert.match(news, /aria-label="Select all of New projects"/);
  assert.match(news, /data-many="ha-vacuum-card" data-on="1">Select all</);
});

test('bulk selection: select all leaves out what does not fit, a group box keeps it', () => {
  const p = panel();
  const t = p._t();
  p._sel = new Set();
  p._scope = 'all';
  const html = p._recommend(t);
  const all = html.match(/class="lnk" data-many="([^"]*)" data-on="1">/)[1].split(',');
  assert.ok(!all.includes('ha-pool-card'), 'a project that does not fit is not in select all');
  assert.match(html, /data-many="[^"]*ha-pool-card[^"]*"[^>]*role="checkbox"/, 'its group box can still tick it');
});

test('bulk selection: the checkbox keeps its name, a full group unticks', () => {
  const p = panel();
  const t = p._t();
  p._sel = new Set(['ha-vacuum-card']);
  const news = p._newsTab(t);
  assert.match(news, /data-many="ha-vacuum-card" data-on="0" role="checkbox" aria-checked="true" aria-label="Select all of New projects"/);
  click(p, { many: 'ha-vacuum-card', on: '0' });
  assert.match(p._newsTab(t), /data-many="ha-vacuum-card" data-on="1" role="checkbox" aria-checked="false"/);
});

test('bulk selection by room: a project in two rooms is ticked in both', () => {
  const p = panel();
  const t = p._t();
  p._view = 'room';
  p._data.fits['ha-vacuum-card'].areas = ['living_room', 'kitchen'];
  p._sel = new Set();
  click(p, { many: 'ha-vacuum-card', on: '1' });
  const html = p._recommend(t);
  const boxes = html.match(/data-many="[^"]*ha-vacuum-card[^"]*" data-on="[01]" role="checkbox" aria-checked="(true|mixed)"/g) || [];
  assert.equal(boxes.length, 2, 'both rooms show the project ticked');
});

test('dashboard: keep all and leave all out of a view', () => {
  const p = panel();
  assert.match(p._dashboard(p._t()), /data-drop-all>Leave all out</, 'every card kept: the link leaves them out');
  click(p, { dropAll: '' });
  assert.deepEqual([...p._drop].sort(), ['0:0', '0:1']);
  const html = p._dashboard(p._t());
  assert.match(html, /0 of 2 cards kept/);
  assert.match(html, /data-keep-all>Keep all</);
  click(p, { keepAll: '' });
  assert.equal(p._drop.size, 0);
});

test("what's new: items read from the site while it is open join the ones shown", async () => {
  const p = panel();
  p._tab = 'news';
  p._period = 'visit';
  p._render = () => {};
  p._newsRead = 'before';
  const asked = [];
  p._hass.callWS = async (m) => {
    asked.push(m.type);
    return { since: '2026-12-22T00:00:00Z', projects: ['ha-pool-card'], releases: [], features: [], count: 1 };
  };
  p._onState({ ...state(), online: { ok: true, at: 'after' } });
  await new Promise((r) => setTimeout(r));
  assert.deepEqual([...p._news.projects], ['ha-pool-card', 'ha-vacuum-card']);
  assert.equal(p._news.releases.length, 1);
  assert.deepEqual(asked, ['starter/news', 'starter/news/seen']);
  p._onState({ ...state(), online: { ok: true, at: 'after' } });
  assert.equal(asked.length, 2, 'the same read is not asked again');
});

// A part of the panel with just enough DOM: its <img> tags become objects kept from one drawing to the next
function part() {
  let imgs = [];
  let draws = 0;
  return {
    get draws() { return draws; },
    get imgs() { return imgs; },
    querySelectorAll: () => [...imgs],
    set innerHTML(html) {
      draws += 1;
      imgs = [...html.matchAll(/<img class="([^"]*)" src="([^"]+)" alt="([^"]*)"/g)].map(([, className, src, alt]) => {
        const img = { className, alt, complete: true, getAttribute: () => src };
        img.replaceWith = (old) => { imgs[imgs.indexOf(img)] = old; };
        return img;
      });
    },
  };
}

test('screenshots: the ones already loaded are kept, an unchanged part is not drawn again', () => {
  const p = panel();
  const t = p._t();
  const el = part();
  p._paint(el, p._recommend(t));
  const [before] = el.imgs;
  assert.ok(before);
  p._paint(el, p._recommend(t));
  assert.equal(el.draws, 1, 'same content: nothing drawn');
  p._sel.delete('ha-light-card');
  p._paint(el, p._recommend(t));
  assert.equal(el.draws, 2);
  assert.equal(el.imgs[0], before, 'the same image element, not a new one');
});

test('screenshots: one that failed is left out until a new catalogue', () => {
  const p = panel();
  p._render = () => {};
  const t = p._t();
  p._broken = new Set([p._project('ha-light-card').image]);
  assert.doesNotMatch(p._recommend(t), /class="thumb"|has-thumb/);
  p._onState(state());
  assert.match(p._recommend(t), /class="thumb"/);
});

// What a tab's header says and shows
const head = (p, tab) => {
  p._tab = tab;
  return p._head(p._t());
};

test('headers: each tab has its own line and its own scene, by day and by night', () => {
  const p = panel();
  p._data.job = null;
  assert.equal(head(p, 'analysis').sub, '2 areas · 5 devices · 4 integrations');
  assert.equal(head(p, 'recommend').sub, '3 projects recommended for your home');
  assert.equal(head(p, 'news').sub, '1 new project · 1 new feature');
  assert.equal(head(p, 'dashboard').sub, '1 view · 2 cards');
  assert.match(head(p, 'settings').sub, /^6 projects · Version \d+\.\d+\.\d+$/);
  const drawn = new Set();
  for (const dark of [false, true]) {
    p._hass.themes.darkMode = dark;
    for (const tab of ['analysis', 'recommend', 'news', 'dashboard', 'settings']) {
      p._tab = tab;
      const html = p._banner(p._t());
      assert.doesNotMatch(html, /undefined|NaN/, tab);
      assert.equal(html, p._banner(p._t()), 'same state, same drawing: the panel does not draw it again');
      const ids = [...html.matchAll(/ id="([^"]+)"/g)].map((m) => m[1]);
      assert.equal(new Set(ids).size, ids.length, 'no id twice');
      drawn.add(html);
    }
  }
  assert.equal(drawn.size, 10);
});

test('headers: the scenes follow the state of their tab', () => {
  const p = panel();
  assert.deepEqual({ ...head(p, 'recommend').scene }, { active: true, ticks: 1 }, 'installing: 1 of 2 done');
  p._data.job = null;
  p._data.status = {};
  assert.equal(head(p, 'recommend').scene.done, true);
  p._scanning = true;
  assert.equal(head(p, 'analysis').pill[0], 'Scanning…');
  p._news = { projects: [], releases: [] };
  assert.equal(head(p, 'news').sub, 'Nothing new');
  assert.equal(head(p, 'news').scene.active, true);
  p._created = { url_path: 'starter-home', title: 'Starter' };
  assert.equal(head(p, 'dashboard').scene.active, true);
  p._dirty = true;
  assert.equal(head(p, 'settings').pill[0], 'Not saved');
});

test('light / dark: the header alone is drawn again', () => {
  const p = panel();
  const drawn = [];
  p._unsub = () => {};
  p._lang = 'en';
  p._render = () => drawn.push('page');
  p._drawBanner = () => drawn.push('header');
  const hass = (darkMode) => ({ ...hassOf('en'), themes: { darkMode } });
  p.hass = hass(false);
  assert.deepEqual(drawn, []);
  p.hass = hass(true);
  assert.deepEqual(drawn, ['header']);
});
