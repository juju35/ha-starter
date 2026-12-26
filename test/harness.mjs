// The card and panel files as scripts/build-frontend.mjs assembles them, evaluated with small DOM stubs.
import vm from 'node:vm';
import { bundle } from '../scripts/bundle.mjs';

class Stub {
  constructor() {
    this.classList = { toggle() {}, add() {}, remove() {} };
    this.dataset = {};
    this.style = { setProperty() {} };
  }
  attachShadow() {
    this.shadowRoot = { innerHTML: '', addEventListener() {}, querySelector: () => null, querySelectorAll: () => [], adoptedStyleSheets: [] };
    return this.shadowRoot;
  }
  addEventListener() {}
  removeAttribute() {}
  dispatchEvent() {}
}

export function load() {
  const context = {
    HTMLElement: Stub,
    customElements: { get: () => undefined, define() {} },
    window: { location: { search: '', pathname: '/starter' }, history: { pushState() {} }, addEventListener() {}, removeEventListener() {} },
    navigator: { language: 'en' },
    document: { addEventListener() {}, removeEventListener() {}, createElement: () => new Stub() },
    IntersectionObserver: undefined,
    console: { info() {}, log: console.log, warn: console.warn, error: console.error },
    setTimeout: () => 0,
    clearTimeout() {},
    Date,
    Intl,
    Promise,
    URLSearchParams,
  };
  context.window.customCards = [];
  vm.createContext(context);
  const card = bundle('src/starter-card/index.js');
  const panel = bundle('src/starter-panel/index.js');
  vm.runInContext(`${card}\nthis.c = { StarterCard, StarterMiniCard, StarterCardEditor, StarterI18n, starterPlural, starterSensors, starterLang, starterLocale, starterT, starterKind, starterMarketplaceUrl };`, context);
  vm.runInContext(`${panel.replace(/\bwindow\.Starter\b/g, 'window.Starter')}\nthis.p = { StarterPanel, starterRoomType, STARTER_ROOMS, STARTER_ROOM_TYPES };`, context);
  context.window.Starter = context.window.Starter || context.Starter;
  return context;
}

export const sensors = {
  'sensor.starter_projects_to_install': {
    entity_id: 'sensor.starter_projects_to_install',
    state: '9',
    last_updated: '1',
    attributes: {
      projects: [
        { slug: 'ha-light-card', title: 'Light Card', kind: 'card', icon: 'mdi:floor-lamp', accent: '#f59f00', reasons: ['Philips Hue ×14'] },
        { slug: 'ha-vacuum-card', title: 'Vacuum Card', kind: 'card', icon: 'mdi:robot-vacuum', accent: '#ea0029', reasons: ['Roborock S8'] },
        { slug: 'ha-camera', title: 'Home Camera', kind: 'integration', icon: 'mdi:cctv', accent: '#ed5f68', reasons: ['Tapo ×2'] },
      ],
      installed: 2,
      hidden: 0,
      summary: { areas: 6, devices: 38, entities: 214, integrations: 17 },
      scanned_at: new Date(Date.now() - 120000).toISOString(),
    },
  },
  'sensor.starter_news': { entity_id: 'sensor.starter_news', state: '3', last_updated: '1', attributes: { projects: [], features: [], since: '2026-12-01T00:00:00Z', badge: true } },
  'sensor.starter_updates': { entity_id: 'sensor.starter_updates', state: '1', last_updated: '1', attributes: { projects: ['ha-room-card'] } },
};

export const hassOf = (lang = 'en', admin = true) => ({
  states: sensors,
  locale: { language: lang },
  language: lang,
  user: { is_admin: admin },
  themes: { darkMode: false },
  callWS: () => Promise.resolve({}),
});

// A Starter state as starter/subscribe sends it.
export const state = () => ({
  catalog: {
    categories: [
      { id: 'home', label: 'Home control', icon: 'mdi:home-lightbulb-outline' },
      { id: 'appliances', label: 'Appliances', icon: 'mdi:washing-machine' },
      { id: 'security', label: 'Security', icon: 'mdi:shield-home' },
    ],
    projects: [
      { slug: 'ha-light-card', title: 'Light Card', kind: 'card', panel: false, with_card: false, category: 'home', icon: 'mdi:floor-lamp', accent: '#f59f00', tagline: 'Your lights drawn as their fixture.', keywords: 'lumière lampe', card_types: ['light-card'], image: 'https://raw.githubusercontent.com/juju35/ha-light-card/main/screenshots/lc-floor.png' },
      { slug: 'ha-vacuum-card', title: 'Vacuum Card', kind: 'card', panel: false, with_card: false, category: 'appliances', icon: 'mdi:robot-vacuum', accent: '#ea0029', tagline: 'Robot vacuums.', keywords: 'aspirateur', card_types: ['vacuum-card'], image: null },
      { slug: 'ha-camera', title: 'Home Camera', kind: 'integration', panel: true, with_card: true, category: 'security', icon: 'mdi:cctv', accent: '#ed5f68', tagline: 'A Cameras panel.', keywords: 'caméra', card_types: ['home-camera-card'], image: null },
      { slug: 'ha-room-card', title: 'Room Cards', kind: 'card', panel: false, with_card: false, category: 'home', icon: 'mdi:floor-plan', accent: '#5b6cf0', tagline: 'Rooms.', keywords: '', card_types: ['room-card'], image: null },
      { slug: 'ha-tapo', title: 'Tapo Cameras', kind: 'integration', panel: false, with_card: false, category: 'security', icon: 'mdi:webcam', accent: '#ed5f68', tagline: 'Tapo, local.', keywords: '', card_types: [], image: null },
      { slug: 'ha-pool-card', title: 'Pool Card', kind: 'card', panel: false, with_card: false, category: 'home', icon: 'mdi:pool', accent: '#0288d1', tagline: 'Pools.', keywords: 'piscine', card_types: ['pool-card'], image: null },
    ],
  },
  online: { ok: true, at: new Date().toISOString(), error: null },
  scanned_at: new Date().toISOString(),
  summary: { areas: 2, devices: 5, entities: 30, integrations: 4 },
  areas: [{ id: 'living_room', name: 'Living room', icon: null }, { id: 'kitchen', name: 'Kitchen', icon: 'mdi:stove' }],
  fits: {
    'ha-light-card': { fits: true, hits: 3, reasons: ['Philips Hue ×3'], areas: ['living_room'], country_mismatch: false },
    'ha-vacuum-card': { fits: true, hits: 1, reasons: ['Roborock S8'], areas: ['living_room'], country_mismatch: false },
    'ha-camera': { fits: true, hits: 2, reasons: ['Tapo C200 ×2'], areas: [], country_mismatch: false },
    'ha-room-card': { fits: true, hits: 6, reasons: ['Living room'], areas: ['living_room', 'kitchen'], country_mismatch: false },
    'ha-tapo': { fits: true, hits: 2, reasons: ['Tapo C200 ×2'], areas: [], country_mismatch: false },
    'ha-pool-card': { fits: false, hits: 0, reasons: [], areas: [], country_mismatch: false },
  },
  status: { 'ha-light-card': 'recommended', 'ha-vacuum-card': 'recommended', 'ha-camera': 'recommended', 'ha-room-card': 'installed', 'ha-tapo': 'optional', 'ha-pool-card': 'other' },
  installed: { 'ha-room-card': { version: '3.3.0', latest: '3.4.0', update: true, restart_needed: false } },
  news: { since: '2026-12-01T00:00:00Z', projects: ['ha-vacuum-card'], releases: [], features: [], count: 1 },
  marketplace: true,
  job: { slugs: ['ha-light-card', 'ha-camera'], done: ['ha-light-card'], failed: {}, current: 'ha-camera', running: true, restart_needed: false },
  options: { badge: true, news_fit_only: true, notify: [], hide_header: 'never' },
});
