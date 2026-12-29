// The panel: every tab draws from a Starter state, in every language, with no undefined or NaN; the search and the
// filters; the selection and the install progress; the dashboard preview from the screenshots.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import vm from 'node:vm';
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
  p._root = { contains: () => true, querySelector: () => null };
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

test('light / dark: the header and the page are drawn again', () => {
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
  assert.deepEqual(drawn, ['header', 'page']);
});

test('analysis: the areas in the house, floor by floor, the outdoors on the grass', () => {
  const p = panel();
  p._data.floors = [{ id: 'up', name: 'Upstairs', level: 1 }, { id: 'ground', name: 'Ground floor', level: 0 }, { id: 'under', name: 'Under', level: -1 }];
  p._data.areas = [
    { id: 'kitchen', name: 'Kitchen', floor: 'ground', found: ['Oven <x>'] },
    { id: 'living_room', name: 'Living room', floor: 'up', found: [] },
    { id: 'cave', name: 'Cave', floor: 'under', found: [] },
    { id: 'garden', name: 'Garden', floor: 'ground', found: [] },
  ];
  const html = p._analysis(p._t());
  const house = html.split('class="grass"')[0];
  assert.ok(house.indexOf('Living room') < house.indexOf('>Kitchen'), 'the top floor first');
  assert.match(house, /class="plate">Upstairs</);
  assert.doesNotMatch(house, />Garden<|>Cave</);
  assert.match(html.split('class="yard"')[1], />Garden</);
  assert.match(html.split('class="base"')[1], />Cave</);
  assert.match(html, /Oven &lt;x&gt;/);
  assert.match(html, /data-sel="ha-light-card" role="checkbox" aria-checked="true"/, 'a project ticked from its room');
});

test('analysis: every house, at every width, by day and by night', () => {
  const p = panel();
  const seen = new Set();
  for (const house_style of ['juju35', 'country', 'modern', 'apartment', 'chalet', 'coastal', 'cabin', 'castle']) {
    p._data.options = { house_style };
    for (const width of [320, 760, 1000, 2400]) {
      for (const dark of [false, true]) {
        p._width = width;
        p._hass.themes.darkMode = dark;
        const html = p._analysis(p._t());
        assert.doesNotMatch(html, /undefined|NaN/, `${house_style} ${width}`);
        seen.add(html.match(/data:image[^"]+/)[0]);
      }
    }
  }
  assert.equal(seen.size, 56, 'seven houses; an unknown one is the juju35 house');
});

test('analysis: more than six rooms, the others behind a strip', () => {
  const p = panel();
  p._data.areas = Array.from({ length: 9 }, (_, i) => ({ id: `r${i}`, name: `Bedroom ${i}`, floor: null, found: [] }));
  assert.match(p._analysis(p._t()), /data-rooms="1"[^>]*>.*\+ 3 areas/);
  click(p, { rooms: '1' });
  const html = p._analysis(p._t());
  assert.match(html, /data-rooms="0"/);
  assert.equal((html.match(/>Bedroom \d</g) || []).length, 9);
});

test('recommendations: a drawer pulled out puts its cards first, again puts it back', () => {
  const p = panel();
  const first = () => p._recommend(p._t()).match(/class="gh"><h2>([^<]+)/)[1];
  assert.equal(first(), 'Home control');
  click(p, { drawer: 'security' });
  assert.equal(first(), 'Security');
  assert.match(p._recommend(p._t()), /data-drawer="security" aria-expanded="true"/);
  click(p, { drawer: 'security' });
  assert.equal(first(), 'Home control');
});

test('settings: the house and the illustration of each room', () => {
  const p = panel();
  p._data.areas.push({ id: 'x', name: 'Zzz', icon: null });
  const t = p._t();
  let html = p._settingsTab(t);
  assert.equal((html.match(/name="house_style"/g) || []).length, 7);
  assert.match(html, /value="juju35" checked/);
  assert.ok(html.indexOf('value="juju35"') < html.indexOf('value="country"'), 'the first choice');
  assert.match(html, /Not recognised/);
  click(p, { pick: 'x' });
  html = p._roomRows(t);
  assert.equal((html.match(/data-type="/g) || []).length, 31, 'automatic and the 30 kinds of room');
  p._drawBanner = () => {};
  click(p, { room: 'x', type: 'gym' });
  assert.deepEqual({ ...p._roomTypes }, { x: 'gym' });
  assert.ok(p._dirty);
  assert.match(p._roomRows(t), /aria-checked="true" data-room="x" data-type="gym"/);
  click(p, { room: 'x', type: '' });
  assert.deepEqual({ ...p._roomTypes }, {}, 'automatic again');
});

test('screenshots: many that fail together draw the page once', () => {
  const p = panel();
  const listeners = {};
  let timers = 0;
  let draws = 0;
  const later = ctx.setTimeout;
  ctx.setTimeout = () => { timers += 1; return timers; };
  p.attachShadow = () => ({ addEventListener: (type, fn) => { listeners[type] = fn; }, querySelector: () => null, adoptedStyleSheets: [] });
  p._ensureShell();
  p._render = () => { draws += 1; };
  for (let i = 0; i < 30; i += 1) listeners.error({ target: { classList: { contains: () => true }, getAttribute: () => `x${i}` } });
  ctx.setTimeout = later;
  assert.equal(p._broken.size, 30);
  assert.equal(timers, 1);
  assert.equal(draws, 0, 'not one by one');
});

test('by room: a search shows every room it finds something in', () => {
  const p = panel();
  p._view = 'room';
  p._data.areas = Array.from({ length: 7 }, (_, i) => ({ id: `r${i}`, name: `Room ${i}` }));
  p._data.fits['ha-light-card'].areas = p._data.areas.map((a) => a.id);
  assert.match(p._recommend(p._t()), /data-floors/);
  p._q = 'light';
  assert.doesNotMatch(p._recommend(p._t()), /data-floors/);
});

test('analysis: a click on a project says what it did, the others of the room are one click away', () => {
  const p = panel();
  const t = p._t();
  p._data.job = null;
  p._sel = new Set();
  assert.equal(p._dock(t), '', 'nothing selected, nothing said');
  click(p, { sel: 'ha-vacuum-card' });
  assert.match(p._dock(t), /« Vacuum Card » is in your box/);
  assert.match(p._dock(t), /data-act="install"/);
  click(p, { sel: 'ha-vacuum-card' });
  assert.match(p._dock(t), /« Vacuum Card » is no longer in your box/);
  assert.doesNotMatch(p._dock(t), /data-act="install"/);
  p._error = 'No network';
  assert.match(p._dock(t), /No network/);

  for (const slug of Object.keys(p._data.fits)) p._data.fits[slug] = { ...p._data.fits[slug], fits: true, areas: ['kitchen'] };
  assert.match(p._analysis(t), /data-go-room="kitchen"[^>]*>\+\d</);
  click(p, { goRoom: 'kitchen' });
  assert.equal(p._tab, 'recommend');
  const html = p._recommend(t).split('data-floor="kitchen"')[1];
  assert.match(html, /Room Cards/, 'an installed project too');
  assert.doesNotMatch(html, /data-more/);
});

test('a page open since before an update reads the helpers of the new version, once', () => {
  const p = new StarterPanel();
  const { version } = ctx.window.Starter;
  assert.ok(p._shared(), 'no version told: the ones there are used');
  p._panel = { config: { version } };
  assert.ok(p._shared());
  p._panel = { config: { version: '99.0.0' } };
  assert.ok(!p._shared());
  p._hass = hassOf('en');
  p._ensureShell = () => assert.fail('drawn with the old helpers');
  p._render();
  p._asked = true;
  assert.ok(p._shared(), 'no endless wait when the file read is still another version');
});

test("what's new, with nothing new: the last 7 days, else projects to discover", async () => {
  const none = { since: '2026-12-26T00:00:00Z', projects: [], releases: [], features: [], count: 0 };
  const open = async (week, period = 'visit') => {
    const p = panel();
    p._tab = 'news';
    p._period = period;
    p._week = null;
    p._render = () => {};
    const asked = [];
    p._hass.callWS = async (m) => {
      asked.push(m.type === 'starter/news' ? `news ${m.days || 'visit'}` : 'seen');
      return m.type === 'starter/news' && m.days && week ? week : none;
    };
    p._loadNews();
    await new Promise((r) => setTimeout(r));
    return { html: p._newsTab(p._t()), asked };
  };
  const recent = { ...none, projects: ['ha-vacuum-card'], dates: { 'ha-vacuum-card': '2026-12-24' }, releases: [{ slug: 'ha-room-card', date: '2026-12-23', version: '3.4.0', features: ['Floors in the overview'], update: true }] };
  const week = await open(recent);
  assert.deepEqual(week.asked, ['news visit', 'news 7', 'seen']);
  assert.match(week.html, /scene-quiet-light/);
  assert.match(week.html, /Nothing new since/);
  assert.match(week.html, /The last 7 days/);
  assert.match(week.html, /data-update="ha-room-card"/);
  assert.doesNotMatch(week.html, /to discover/);
  const empty = await open(null);
  assert.match(empty.html, /Nothing new in the last 7 days/);
  assert.match(empty.html, /to discover/);
  const month = await open(null, '30');
  assert.deepEqual(month.asked, ['news 30']);
  assert.match(month.html, /Nothing new in the last 30 days/);
});

test('settings: the rooms in the basement, in their order, or left out', async () => {
  const p = panel();
  const t = p._t();
  p._drawBanner = () => {};
  p._render = () => {};
  p._data.floors = [{ id: 'up', name: 'Upstairs', level: 1 }, { id: 'down', name: 'Ground', level: 0 }];
  p._data.areas = [
    { id: 'garden', name: 'Garden', floor: null }, { id: 'kitchen', name: 'Kitchen', floor: 'down' }, { id: 'living_room', name: 'Living room', floor: 'down' },
    { id: 'laundry', name: 'Laundry', floor: 'down' }, { id: 'bedroom', name: 'Bedroom', floor: 'up' },
  ];
  const zones = () => Object.entries(Object.groupBy(p._roomsDraft(t), (r) => (r.zone === 'inside' ? r.floor.name : r.zone))).map(([k, list]) => `${k}: ${list.map((r) => r.id)}`);
  assert.deepEqual(zones(), ['Upstairs: bedroom', 'Ground: kitchen,living_room,laundry', 'outside: garden']);
  click(p, { level: 'basement', of: 'laundry' });
  click(p, { down: 'kitchen' });
  assert.deepEqual(zones(), ['Upstairs: bedroom', 'Ground: living_room,kitchen', 'outside: garden', 'under: laundry']);
  assert.match(p._roomRows(t), />Basement<\/h3>/);
  click(p, { down: 'kitchen' });
  assert.deepEqual(zones()[1], 'Ground: living_room,kitchen', 'the last one stays there');
  // Left out, then back at its place
  click(p, { hideRoom: 'living_room' });
  assert.deepEqual(zones(), ['Upstairs: bedroom', 'Ground: kitchen', 'outside: garden', 'under: laundry', 'hidden: living_room']);
  click(p, { showRoom: 'living_room' });
  assert.deepEqual(zones()[1], 'Ground: living_room,kitchen');
  p._dropRoom(['kitchen', 'living_room']);
  assert.deepEqual(zones()[1], 'Ground: kitchen,living_room');
  click(p, { hideRoom: 'living_room' });

  let sent;
  p._root = { querySelector: () => ({ querySelector: () => ({ checked: true, value: 'x' }), querySelectorAll: () => [] }) };
  p._hass.callWS = async (m) => { sent = m.options; return { options: m.options }; };
  p._saveSettings();
  await new Promise((r) => setTimeout(r));
  assert.deepEqual({ ...sent.room_levels }, { laundry: 'basement' });
  assert.deepEqual([...sent.room_order], ['bedroom', 'kitchen', 'living_room', 'garden', 'laundry']);
  assert.deepEqual([...sent.room_hidden], ['living_room']);

  // The Analysis and « By room » follow
  p._data.options = { ...p._data.options, ...sent };
  p._data.fits['ha-vacuum-card'].areas = ['living_room'];
  p._data.fits['ha-light-card'].areas = ['living_room', 'kitchen'];
  const groups = p._byRoom(['ha-vacuum-card', 'ha-light-card'].map((s) => p._project(s)));
  assert.deepEqual(groups.map((g) => `${g.id}: ${g.list.map((x) => x.slug)}`), ['kitchen: ha-light-card', ': ha-vacuum-card'], 'the project of the room left out is for the whole home');
  const home = p._analysis(t);
  assert.doesNotMatch(home, />Living room</);
  assert.ok(home.indexOf('>Laundry<') > home.indexOf('>Garden<'), 'under the lawn');
});

test('rooms moved between the house and the basement join the floor that is there', () => {
  const p = panel();
  const t = p._t();
  p._data.floors = [{ id: 'g', name: 'Ground', level: 0 }, { id: 'c', name: 'Souterrain', level: -1 }];
  p._data.areas = [{ id: 'a', name: 'Office', floor: 'g' }, { id: 'b', name: 'Gym', floor: 'c' }];
  p._settings.options.room_levels = { a: 'basement', b: 'house' };
  assert.deepEqual(p._roomsDraft(t).map((r) => `${r.id} ${r.zone} ${r.floor.name}`), ['b inside Ground', 'a under Souterrain']);
});

test('a room goes outside, a pool comes into the house or the basement, a garden never', () => {
  const p = panel();
  const t = p._t();
  p._data.floors = [{ id: 'up', name: 'Upstairs', level: 1 }, { id: 'g', name: 'Ground', level: 0 }];
  p._data.areas = [{ id: 'gym', name: 'Gym', floor: 'up' }, { id: 'kitchen', name: 'Kitchen', floor: 'g' }, { id: 'pool', name: 'Pool', floor: 'g' }];
  const zones = () => p._roomsDraft(t).map((r) => `${r.id} ${r.zone}`);
  assert.deepEqual(zones(), ['gym inside', 'kitchen inside', 'pool outside']);
  assert.match(p._roomRows(t), /data-level="outside" data-of="pool" aria-pressed="true"/);
  click(p, { level: 'outside', of: 'gym' });
  click(p, { level: 'house', of: 'pool' });
  assert.deepEqual(zones(), ['kitchen inside', 'pool inside', 'gym outside']);
  assert.match(p._roomRows(t), />Outdoors<\/h3>[\s\S]*data-level="outside" data-of="gym" aria-pressed="true"/);
  click(p, { level: 'basement', of: 'pool' });
  assert.deepEqual(zones(), ['kitchen inside', 'gym outside', 'pool under']);
  // The place it has changes nothing, not even the order; nothing is kept of where it goes by itself
  const { order } = p._arranged;
  click(p, { level: 'house', of: 'kitchen' });
  assert.equal(p._arranged.order, order);
  click(p, { level: 'outside', of: 'pool' });
  assert.deepEqual({ ...p._arranged.levels }, { gym: 'outside' });
  p._data.options = { ...p._data.options, room_levels: { gym: 'outside', pool: 'house' } };
  p._arranged = null;
  const html = p._analysis(t);
  assert.match(html.split('class="yard"')[1], />Gym</);
  assert.match(html.split('class="grass"')[0], />Pool</);
  // Only the places such a room can have, no buttons with a single one; a choice it can't have is ignored
  p._data.areas = ['Kitchen', 'Living room', 'Bedroom', 'Garden', 'Garage', 'Zzz'].map((name) => ({ id: name, name, floor: 'g' })).concat({ id: 'Cellar', name: 'Cellar', floor: null });
  p._arranged = { levels: { Kitchen: 'basement', 'Living room': 'outside', Garden: 'house' }, order: [], hidden: [] };
  const rooms = p._roomsDraft(t);
  assert.deepEqual(Object.fromEntries(rooms.map((r) => [r.id, `${r.zone}: ${r.places}`])), {
    Kitchen: 'inside: house,outside', 'Living room': 'inside: house', Bedroom: 'inside: house,basement', Garage: 'inside: house,basement,outside',
    Zzz: 'inside: house,basement,outside', Garden: 'outside: outside', Cellar: 'under: house,basement',
  });
  assert.doesNotMatch(p._roomRows(t), /data-of="(Living room|Garden)"/);
});

test('a tab opened again starts from its top, as it was at first', () => {
  const p = panel();
  p._loadNews = () => {};
  p._loadSettings = () => {};
  p._tab = 'recommend';
  click(p, { view: 'room' });
  click(p, { more: 'kitchen' });
  p._q = 'light';
  let tops = 0;
  p._root = { querySelector: () => ({ scrollIntoView: () => { tops += 1; } }) };
  p._go('settings');
  p._arranged = { levels: {}, order: ['a'], hidden: [] };
  p._dirty = true;
  p._go('recommend');
  assert.equal(tops, 2);
  assert.deepEqual([p._view, p._q, p._opened.size, p._arranged, p._dirty], ['category', '', 0, null, false]);
  assert.ok(p._sel.has('ha-light-card'), 'the box is kept');
  p._go('recommend');
  assert.equal(tops, 3, 'the tab shown: back to its top');
  // A room of the house still opens on its projects
  p._tab = 'analysis';
  p._goRoom('kitchen');
  assert.deepEqual([p._view, [...p._opened]], ['room', ['kitchen']]);
});

test('a room goes only where such a room can be, whatever its floor and the settings', () => {
  const table = {
    'living_room living_dining_room open_plan dining_room nursery entryway attic loggia veranda': ['house'],
    'bedroom kids_room teen_room game_room home_cinema bathroom laundry hallway cellar server_room': ['house', 'basement'],
    kitchen: ['house', 'outside'],
    'office guest_room gym toilet garage workshop pool': ['house', 'basement', 'outside'],
    'facade garden terrace': ['outside'],
    // A room nothing tells
    '': ['house', 'basement', 'outside'],
  };
  const zones = { house: 'inside', basement: 'under', outside: 'outside' };
  assert.deepEqual(Object.keys(table).join(' ').trim().split(' ').sort(), [...ctx.p.STARTER_ROOM_TYPES].sort());
  const p = panel();
  const t = p._t();
  p._drawBanner = () => {};
  p._render = () => {};
  const where = () => p._roomsDraft(t).find((r) => r.id === 'x').zone;
  for (const levels of [[], [0], [1, 0], [0, -1], [-1]])
    for (const on of [...levels.keys(), null])
      for (const [kinds, can] of Object.entries(table))
        for (const kind of kinds.split(' '))
          for (const said of [undefined, 'house', 'basement', 'outside']) {
            const at = `floors ${levels}, on ${on}, ${kind || 'unknown'}, said ${said}`;
            p._data.floors = levels.map((level, i) => ({ id: `f${i}`, name: `F${i}`, level }));
            p._data.areas = [{ id: 'x', name: 'Zorg', floor: on === null ? null : `f${on}` }, { id: 'o', name: 'Living room', floor: levels.length ? 'f0' : null }];
            p._roomTypes = kind ? { x: kind } : {};
            p._arranged = { levels: {}, order: [], hidden: [] };
            const auto = where();
            p._arranged = { levels: said ? { x: said } : {}, order: [], hidden: [] };
            assert.equal(where(), can.includes(said) ? zones[said] : auto, at);
            const all = Object.keys(zones).filter((to) => can.includes(to) || zones[to] === auto);
            const offered = all.length > 1 ? all : [];
            assert.deepEqual([...p._roomRows(t).matchAll(/data-level="(\w+)" data-of="x"/g)].map((m) => m[1]), offered, at);
            for (const to of offered) {
              click(p, { level: to, of: 'x' });
              assert.equal(where(), zones[to], at);
            }
          }
});

/** Rows laid out by hand (100 px and a gap of 6), to drag without a browser. */
const dragged = (names, start, ROW, held = 0) => {
  let scroll = 0;
  const list = { children: [], moved: [], insertBefore(el, ref) {
    this.moved.push(el);
    this.children = this.children.filter((x) => x !== el);
    this.children.splice(ref ? this.children.indexOf(ref) : this.children.length, 0, el);
  } };
  const target = () => Object.assign(new EventTarget(), { setPointerCapture() {} });
  for (const name of names) {
    const at = () => list.children.indexOf(el);
    const el = { dataset: { id: name }, style: {}, parentElement: list, classList: { add() {}, remove() {} }, scrollIntoView() {},
      get previousElementSibling() { return list.children[at() - 1] || null; },
      get nextElementSibling() { return list.children[at() + 1] || null; },
      getBoundingClientRect() {
        const top = at() * 106 - scroll + Number(/-?[\d.]+/.exec(el.style.transform || '')?.[0] || 0);
        return { top, bottom: top + 100, height: 100 };
      } };
    list.children.push(el);
  }
  const item = list.children[held];
  const grip = Object.assign(target(), { closest: (sel) => (sel === ROW ? item : grip) });
  const page = target();
  ctx.window = page;
  const got = [];
  const took = start({ target: grip, button: 0, clientY: 20 + held * 106, pointerId: 1, preventDefault() {} }, (rows) => got.push(rows.map((r) => r.dataset?.id ?? r).join()));
  const fire = (on, type, more) => on.dispatchEvent(Object.assign(new Event(type), more));
  return { got, took, item, list, move: (clientY) => fire(grip, 'pointermove', { clientY }), drop: () => fire(grip, 'lostpointercapture'), cancel: () => fire(grip, 'pointercancel'), key: (key) => fire(page, 'keydown', { key }), scroll: (by) => { scroll += by; fire(page, 'scroll'); } };
};
test('a room dragged: past every row it crosses, under the pointer when the page scrolls, Escape to give up', () => {
  const { window } = ctx;
  Object.assign(ctx, { AbortController });
  const start = (held) => dragged(['a', 'b', 'c', 'd'], (ev, done) => vm.runInContext('starterDragRoom', ctx)(ev, done), '.rit', held);
  let d = start();
  assert.equal(d.took, true);
  d.move(330);
  d.drop();
  assert.deepEqual(d.got, ['b,c,d,a'], 'in one move, past every row');
  d.move(20);
  assert.equal(d.got.length, 1, 'put down: it follows no more');
  d = start();
  d.move(130);
  d.scroll(200);
  assert.equal(d.item.getBoundingClientRect().top, 110, 'under the pointer though the page scrolled');
  d.drop();
  assert.deepEqual(d.got, ['b,c,d,a']);
  for (const end of ['key', 'cancel']) {
    d = start();
    d.move(330);
    d.key('a');
    assert.equal(d.got.length, 0);
    d[end]('Escape');
    assert.deepEqual(d.got, ['a,b,c,d'], 'back where it was');
    assert.equal(d.item.style.transform, '');
  }
  // The row held is never moved in the page, or the browser takes the pointer from it: its neighbours are
  for (const [held, y, wanted] of [[3, 20, 'd,a,b,c'], [0, 330, 'b,c,d,a']]) {
    for (const end of ['drop', 'cancel']) {
      d = start(held);
      d.move(y);
      d[end]();
      assert.deepEqual(d.got, [end === 'drop' ? wanted : 'a,b,c,d']);
      assert.ok(d.list.moved.length && !d.list.moved.includes(d.item));
    }
  }
  ctx.window = window;
});
