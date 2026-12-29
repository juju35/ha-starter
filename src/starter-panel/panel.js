// ── Starter's sidebar panel ──
// One page per tab, under a full-width illustrated top bar that folds on scroll (fold.js). The state comes from the
// starter/subscribe websocket command (scan, catalogue, fits, installs, news) and is drawn again at each change; a
// form being filled in and a focused field are never redrawn under the user.
import { starterBoxArt, starterCabinet, starterFloors } from "./cabinet.js";
import { starterTooTall } from "./house-fit.js";
import { STARTER_HOUSES, starterAnalysis, starterMiniHouse } from "./house.js";
import { STARTER_ROOMS, starterFold, starterRoomArt, starterRoomType } from "./rooms.js";
import { STARTER_PANEL_TABS, STARTER_TAB_ICONS, STARTER_TAB_KEYS } from "./tabs.js";
import { STARTER_ART_CSS } from "./art-css.js";
import { STARTER_ZONES, starterArranged, starterBeside, starterDragRoom, starterRoomRows, starterRoomsOf } from "./arrange.js";
import { starterPanelFold } from "./fold.js";
import { STARTER_PHONE_CSS, starterPanelPhoneWatch } from "./phone.js";
import { starterQuiet, starterQuietNews } from "./quiet.js";

// Contrast (ha-* charter « Scène vivante »): cards that stand out from the page, rows from the cards, in a light theme
// (deeper soft shadow) as in a dark one (cards raised with a thin edge).
const STARTER_CONTRAST_CSS = `:host { --ha-card-box-shadow:0 1px 3px rgba(31,35,40,.10), 0 12px 30px rgba(8,145,178,.14); --secondary-background-color:color-mix(in srgb, var(--primary-text-color, #1f2328) 6%, var(--card-background-color, #fff)); }
:host(.contrast-dark) { --card-background-color:color-mix(in srgb, #fff 12%, var(--primary-background-color, #111)); --secondary-background-color:color-mix(in srgb, #fff 19%, var(--primary-background-color, #111)); --ha-card-box-shadow:inset 0 0 0 1px rgba(255,255,255,.08), 0 10px 26px rgba(0,0,0,.45); }
.box { box-shadow:var(--ha-card-box-shadow); }`;

function starterContrast(el, hass) {
  el.classList?.toggle("contrast-dark", Boolean(hass?.themes?.darkMode));
  const root = el.shadowRoot;
  if (!root || el._contrastSheet) return;
  try {
    const sheet = new CSSStyleSheet();
    sheet.replaceSync(STARTER_CONTRAST_CSS);
    root.adoptedStyleSheets = [...root.adoptedStyleSheets, sheet];
    el._contrastSheet = sheet;
  } catch (_err) {
    // No constructable stylesheet (tests): the panel keeps its own styles
  }
}

const STARTER_PANEL_CSS = `
  :host { display:block; min-height:100%; color:var(--primary-text-color); font-family:var(--paper-font-body1_-_font-family, Roboto, sans-serif); }
  .page { background:transparent; min-height:100vh; }
  .banner { position:relative; height:90px; overflow:hidden; }
  .banner .scene { position:absolute; inset:0; width:100%; height:100%; }
  .banner .row { position:relative; height:84px; padding:0 24px; display:flex; align-items:center; gap:12px; }
  .banner .row ha-menu-button { flex:none; color:inherit; margin-inline:-12px -4px; }
  .banner .logo { width:40px; height:40px; border-radius:50%; display:grid; place-items:center; flex:none; color:var(--sa);
                  background:color-mix(in srgb, var(--card-background-color, #fff) 70%, transparent); box-shadow:0 0 0 1px color-mix(in srgb, var(--sa) 25%, transparent); }
  .banner .logo svg { width:24px; height:24px; }
  .banner .names { flex:1 1 auto; min-width:min-content; max-width:360px; }
  .banner .name { font-size:20px; font-weight:500; line-height:1.2; white-space:nowrap; }
  /* The subtitle never widens the title column: it takes the room left and ends with an ellipsis */
  .banner .sub { width:0; min-width:100%; font-size:13px; color:var(--secondary-text-color); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
  /* The status pill gives way first on a narrow screen, so the title stays readable */
  .banner .status { flex:0 1 auto; min-width:0; overflow:hidden; margin-inline-start:auto; }
  .banner .status span { overflow:hidden; text-overflow:ellipsis; }
  .banner .hbtns { display:flex; gap:8px; }
  .banner .names + .hbtns { margin-inline-start:auto; }
  .banner .rb { background:color-mix(in srgb, var(--card-background-color, #fff) 88%, transparent); }
  .banner .pill { background:color-mix(in srgb, var(--card-background-color, #fff) 88%, transparent); }
  @media (max-width: 600px) { .banner .names { max-width:112px; } }
  /* On a narrow panel the status is a dot, as in the folded bar, so the scene shows; its text stays for screen readers */
  @media (max-width: 900px) {
    .banner .status { flex:none; width:26px; height:26px; padding:0; justify-content:center; box-sizing:border-box; }
    .banner .status span { position:absolute; width:1px; height:1px; clip-path:inset(50%); white-space:nowrap; }
  }
  .tabbar { position:sticky; top:0; z-index:4; display:flex; gap:24px; padding:0 24px; overflow-x:auto; scrollbar-width:none;
            background:var(--card-background-color, #fff); border-bottom:1px solid var(--divider-color, #e1e4e8); }
  .tabbar::-webkit-scrollbar { display:none; }
  .tab { all:unset; cursor:pointer; position:relative; padding:12px 4px; font-size:14px; font-weight:500; white-space:nowrap; color:var(--secondary-text-color); border-bottom:2px solid transparent; }
  .tab[aria-selected="true"] { color:var(--primary-text-color); border-bottom-color:var(--sa); }
  .tab:focus-visible { outline:2px solid var(--sa); outline-offset:-2px; }
  .tab .badge { display:inline-grid; place-items:center; min-width:18px; height:18px; padding:0 5px; box-sizing:border-box; margin-left:6px; border-radius:9px;
                font-size:11px; font-weight:700; color:#fff; background:var(--sa); vertical-align:1px; }
  main { padding:20px 24px 96px; max-width:1400px; margin:0 auto; box-sizing:border-box; display:flex; flex-direction:column; gap:16px; }
  .cols { display:flex; gap:16px; flex-wrap:wrap; align-items:flex-start; }
  .col-main { flex:999 1 560px; min-width:0; display:flex; flex-direction:column; gap:16px; }
  .col-side { flex:1 1 320px; display:flex; flex-direction:column; gap:16px; min-width:0; }
  .box { background:var(--card-background-color, #fff); border-radius:var(--ha-card-border-radius, 14px); padding:16px; border:1px solid var(--divider-color, #e1e4e8); }
  .h2 { display:flex; align-items:center; gap:10px; font-size:16px; font-weight:500; margin:0 0 12px; }
  .h2 .grow { flex:1; }
  .list { display:flex; flex-direction:column; gap:8px; }
  .bar { display:flex; align-items:center; gap:12px; flex-wrap:wrap; }
  .bar .grow { flex:1; }
  .seg { display:inline-flex; border:1px solid color-mix(in srgb, var(--primary-text-color) 18%, transparent); border-radius:18px; overflow:hidden; }
  .seg button { all:unset; cursor:pointer; padding:7px 16px; font-size:13px; font-weight:500; color:var(--secondary-text-color); }
  .seg button[aria-pressed="true"] { color:var(--primary-text-color); background:color-mix(in srgb, var(--sa) 14%, transparent); }
  .seg button:focus-visible { outline:2px solid var(--sa); outline-offset:-2px; }
  .pills { display:flex; gap:8px; flex-wrap:wrap; }
  .fp { all:unset; cursor:pointer; padding:5px 12px; border-radius:14px; font-size:13px; font-weight:500; background:var(--secondary-background-color); }
  .fp[aria-pressed="true"] { color:color-mix(in srgb, var(--sa), var(--primary-text-color) 30%); background:color-mix(in srgb, var(--sa) 15%, transparent); }
  .fp:focus-visible { outline:2px solid var(--sa); outline-offset:2px; }
  .search { display:flex; align-items:center; gap:8px; border:1px solid color-mix(in srgb, var(--primary-text-color) 18%, transparent); border-radius:20px; padding:0 12px; height:40px; min-width:240px; flex:1 1 260px; }
  .search:focus-within { border-color:var(--sa); }
  .search input { all:unset; flex:1; font-size:14px; min-width:0; }
  .search svg { width:18px; height:18px; color:var(--secondary-text-color); flex:none; }
  .lnk { all:unset; white-space:nowrap; cursor:pointer; font-size:13px; font-weight:500; padding:4px 8px; border-radius:8px; color:color-mix(in srgb, var(--sa), var(--primary-text-color) 30%); }
  .lnk:hover { background:color-mix(in srgb, var(--sa) 8%, transparent); }
  .lnk:focus-visible { outline:2px solid var(--sa); outline-offset:2px; }
  .ok-line { display:inline-flex; gap:4px; align-items:center; font-size:13px; color:color-mix(in srgb, var(--success-color, #2f8a4c), var(--primary-text-color) 30%); }
  .ok-line svg { width:18px; height:18px; color:var(--success-color, #2f8a4c); }
  .note { display:flex; gap:8px; align-items:flex-start; padding:10px; border-radius:10px; font-size:13px; margin:12px 0; }
  .note svg { width:18px; height:18px; flex:none; }
  .note.warn { background:color-mix(in srgb, var(--warning-color, #b7791f) 12%, transparent); color:color-mix(in srgb, var(--warning-color, #b7791f), var(--primary-text-color) 45%); }
  .note.info { background:color-mix(in srgb, var(--sa) 10%, transparent); }
  .note.err { background:color-mix(in srgb, var(--error-color, #c53030) 10%, transparent); color:var(--error-color, #c53030); }
  .wide { display:flex; width:100%; }
  .prog { height:6px; border-radius:3px; background:var(--divider-color, #e1e4e8); overflow:hidden; margin:4px 0 6px; }
  .prog > i { display:block; height:100%; background:var(--sa); }
  .prow { padding:8px 0; border-bottom:1px solid var(--divider-color, #e1e4e8); display:flex; align-items:center; gap:10px; font-size:13px; }
  .prow:last-child { border-bottom:none; }
  .prow .nm { flex:1; font-size:13px; }
  .kv { display:grid; grid-template-columns:1fr auto; gap:6px 12px; font-size:13px; }
  .feat { margin:6px 0 0; padding-left:18px; font-size:13px; }
  .feat li { margin:2px 0; }
  .settings label.sw { display:flex; justify-content:space-between; gap:12px; align-items:center; padding:10px 0; border-bottom:1px solid var(--divider-color, #e1e4e8); font-size:14px; }
  .settings label.sw:last-of-type { border-bottom:none; }
  .settings input[type=checkbox] { width:18px; height:18px; accent-color:var(--sa); }
  .settings select { font:inherit; padding:6px 8px; border-radius:8px; border:1px solid var(--divider-color, #e1e4e8); background:var(--card-background-color); color:var(--primary-text-color); }
  figure { margin:0; display:flex; flex-direction:column; gap:6px; }
  figure .shot { all:unset; box-sizing:border-box; display:block; width:100%; position:relative; border-radius:12px; overflow:hidden; cursor:pointer; }
  figure .shot.on { box-shadow:0 0 0 3px #2563eb; } figure .shot.off img, figure .shot.off .ph { opacity:.4; }
  figure .shot:focus-visible { outline:3px solid var(--sa); outline-offset:4px; }
  figure img { width:100%; display:block; background:var(--secondary-background-color); min-height:60px; }
  figure .ph { height:110px; display:grid; place-items:center; background:var(--card-background-color, #fff); }
  figure .shot .mk { top:auto; right:8px; bottom:8px; width:34px; height:34px; }
  figcaption { display:flex; gap:6px 8px; align-items:center; font-size:13px; flex-wrap:wrap; }
  figcaption code { color:var(--secondary-text-color); font-size:12px; }
  .empty { font-size:14px; color:var(--secondary-text-color); padding:8px 0; } .box.empty { padding:16px 18px; }
  .floatbar { position:fixed; left:12px; right:12px; bottom:12px; z-index:5; display:flex; align-items:center; gap:10px; padding:10px 12px;
              background:var(--card-background-color, #fff); border:1px solid var(--divider-color, #e1e4e8); border-radius:14px; box-shadow:0 8px 24px -12px rgba(0,0,0,.35); }
  .float.dock { position:sticky; bottom:12px; z-index:5; display:flex; justify-content:center; margin-top:-76px; padding:0 12px 12px; pointer-events:none; }
  .dock .floatbar { position:static; flex:0 1 600px; min-width:0; flex-wrap:wrap; box-sizing:border-box; pointer-events:auto; }
  .floatbar .grow { flex:1; min-width:0; }
  .done-box { text-align:center; }
  @media (max-width: 600px) {
    .banner .row { padding:0 12px; }
    main { padding:12px 12px 96px; }
    .tabbar { padding:0 12px; gap:16px; }
  }
`;

export class StarterPanel extends HTMLElement {
  constructor() {
    super();
    this._tab = this._tabFromUrl();
    this._data = null;
    this._sel = null; // Set of slugs, filled with the recommended ones at the first state
    this._view = 'category';
    this._filter = 'all';
    this._scope = 'recommended';
    this._q = '';
    this._mode = 'both';
    this._dview = 0;
    this._drop = new Set();
    this._period = 'visit';
    this._news = null;
    this._week = null;
    this._settings = null;
    this._error = '';
    this._drawer = null; // Category of the drawer pulled out
    this._opened = new Set(); // Rooms showing all their projects
    this._picking = null; // Area whose illustration is being chosen (settings)
  }

  set panel(panel) {
    this._panel = panel;
    this._loadShared();
  }

  set narrow(narrow) {
    this._narrow = narrow;
    if (this._root) this._render();
  }

  set hass(hass) {
    const first = !this._hass;
    const dark = Boolean(this._hass?.themes?.darkMode);
    this._hass = hass;
    starterContrast(this, hass);
    if (!this._shared()) {
      this._loadShared();
      return;
    }
    if (first || !this._unsub) this._subscribe();
    if (this._lang !== window.Starter.lang(hass)) this._render();
    // Switched between light and dark: every drawing has its night, a form being changed is left as it is.
    else if (!first && dark !== Boolean(hass?.themes?.darkMode)) {
      this._drawBanner();
      this._render();
    }
    else this._menu();
  }

  /** Home Assistant's menu button (shown on a narrow screen or with the sidebar hidden) needs hass and narrow. */
  _menu() {
    const menu = this._root?.querySelector('.banner ha-menu-button');
    if (!menu) return;
    menu.hass = this._hass;
    menu.narrow = this._narrow;
  }

  connectedCallback() {
    this._onPop = this._onPop || (() => {
      const tab = this._tabFromUrl();
      if (tab === this._tab) return;
      this._open(tab);
      // The browser puts the page back where it was after this event
      requestAnimationFrame(() => this._top());
    });
    window.addEventListener('popstate', this._onPop);
    this._onHeight = this._onHeight || (() => this._fitHouse());
    window.addEventListener('resize', this._onHeight);
    // The house is drawn for its width: again when it changes for good, not at every pixel
    if (typeof ResizeObserver !== 'undefined' && !this._sizes) {
      this._sizes = new ResizeObserver(() => {
        const width = Math.round(this.clientWidth / 40) * 40;
        if (!width || width === this._width) return;
        this._width = width;
        if (this._tab === 'analysis') this._render();
      });
      this._sizes.observe(this);
    }
    if (this._hass && this._shared()) {
      this._subscribe();
      this._render();
    }
  }

  disconnectedCallback() {
    this._sizes?.disconnect();
    this._sizes = null;
    window.removeEventListener('popstate', this._onPop);
    window.removeEventListener('resize', this._onHeight);
    clearTimeout(this._brokenTimer);
    this._brokenTimer = null;
    this._fold?.detach();
    this._fold = null;
    if (this._unsub) {
      Promise.resolve(this._unsub).then((u) => typeof u === 'function' && u()).catch(() => {});
      this._unsub = null;
    }
  }

  // The helpers and translations of the card file. After an update, a page still open has those of the previous version,
  // without what this panel needs: the new file is read then, once
  _shared() {
    const version = this._panel?.config?.version;
    return Boolean(window.Starter) && (!version || this._asked || window.Starter.version === version);
  }

  _loadShared() {
    if (this._shared() || this._loading) return;
    const url = this._panel?.config?.card_url || '/starter_frontend/starter-card.js';
    this._loading = import(url)
      .catch(() => null)
      .then(() => {
        this._loading = null;
        this._asked = true;
        if (this._hass && this._shared()) {
          this._subscribe();
          this._render();
        }
      });
  }

  _subscribe() {
    if (this._unsub || !this._hass?.connection) return;
    this._unsub = this._hass.connection
      .subscribeMessage((state) => this._onState(state), { type: 'starter/subscribe' })
      .catch((err) => {
        this._unsub = null;
        this._error = String(err?.message || err || '');
        this._render();
      });
  }

  _onState(state) {
    // The catalogue comes with the first message, then only when it changed: the others keep the one received
    this._data = state.catalog ? state : { ...state, catalog: this._data?.catalog || { categories: [], projects: [] } };
    // A new catalogue: the screenshots that failed get another try
    if (state.catalog) this._broken = null;
    if (!this._sel) this._sel = new Set(this._recommendedSlugs());
    // Projects installed meanwhile leave the selection
    for (const slug of [...this._sel]) if (state.installed?.[slug]) this._sel.delete(slug);
    // The site was read again while What's new is open: its new items join the ones shown
    const read = this._data.online?.at;
    if (this._tab === 'news' && (!this._news || this._newsRead !== read)) this._loadNews(!!this._news);
    if (this._tab === 'dashboard' && !this._plan) this._loadPlan();
    this._render();
  }

  _recommendedSlugs() {
    const st = this._data?.status || {};
    return Object.keys(st).filter((s) => st[s] === 'recommended');
  }

  // ── Address: ?tab=… ──
  _tabFromUrl() {
    const tab = new URLSearchParams(window.location.search).get('tab');
    return STARTER_PANEL_TABS.includes(tab) ? tab : 'recommend';
  }

  _go(tab, state) {
    if (tab === this._tab && !state) return this._top();
    try {
      const params = new URLSearchParams(window.location.search);
      params.set('tab', tab);
      window.history.pushState(null, '', `${window.location.pathname}?${params}`);
    } catch (_e) {
      /* no history: the tab still changes */
    }
    this._open(tab, state);
  }

  // Every tab starts again from its top, as it was at first: only the box is kept. `state`: what it opens on instead
  _open(tab, state = {}) {
    this._tab = tab;
    Object.assign(this, {
      _q: '',
      _filter: 'all',
      _view: 'category',
      _scope: 'recommended',
      _allFloors: false,
      _allRooms: false,
      _opened: new Set(),
      _drawer: null,
      _last: null,
      _period: 'visit',
      _mode: 'both',
      _dview: 0,
      _created: null,
      _settings: null,
      _picking: null,
      _roomTypes: null,
      _arranged: null,
      _dirty: false,
      ...state,
    });
    if (tab === 'news') this._loadNews();
    if (tab === 'dashboard') this._loadPlan();
    if (tab === 'settings') this._loadSettings();
    this._render();
    this._top();
  }

  _top() {
    this._root?.querySelector('.page')?.scrollIntoView?.({ block: 'start' });
  }

  // From a room of the house to all its projects, in the Recommendations by room
  _goRoom(id) {
    this._go('recommend', { _view: 'room', _allFloors: true, _opened: new Set([id]) });
    this._root?.querySelector(`[data-floor=${JSON.stringify(id)}]`)?.scrollIntoView?.({ block: 'start' });
  }

  // ── Data helpers ──
  _projects() {
    return this._data?.catalog?.projects || [];
  }

  _project(slug) {
    return this._projects().find((p) => p.slug === slug);
  }

  _t() {
    return window.Starter.t(this._hass);
  }

  _plural(key, n) {
    const S = window.Starter;
    return S.plural(this._t(), key, n, S.locale(this._hass));
  }

  // ── Rendering ──
  _ensureShell() {
    if (this._root) return;
    this._root = this.attachShadow({ mode: 'open' });
    this._root.addEventListener('click', (ev) => this._click(ev));
    this._root.addEventListener('input', (ev) => this._input(ev));
    this._root.addEventListener('change', (ev) => this._change(ev));
    this._root.addEventListener('pointerdown', (ev) => {
      this._dragging = starterDragRoom(ev, (ids) => this._dropRoom(ids));
    });
    this._root.addEventListener('submit', (ev) => ev.preventDefault());
    // A screenshot that no longer exists (renamed in its repository, no dark twin) is left out rather than shown broken
    this._root.addEventListener(
      'error',
      (ev) => {
        const img = ev.target;
        if (!img?.classList?.contains('thumb')) return;
        this._broken = (this._broken || new Set()).add(img.getAttribute('src'));
        // Dozens can fail together (projects without a dark twin): the page is drawn again once for all of them
        this._brokenTimer = this._brokenTimer || setTimeout(() => {
          this._brokenTimer = null;
          this._render();
        }, 60);
      },
      true,
    );
    const S = window.Starter;
    // The parts are drawn again in place: the folded bar (fold.js) keeps following the same top bar and tabs
    this._root.innerHTML = `<style>${S.css}${STARTER_PANEL_CSS}${STARTER_SCENE_CSS}${STARTER_ART_CSS}${STARTER_PHONE_CSS}</style>
      <div class="page" style="--sa:${S.accent}"><header class="banner"></header><nav class="tabbar" role="tablist"></nav><main></main><div class="float"></div></div>`;
    this._parts = {
      banner: this._root.querySelector('.banner'),
      tabbar: this._root.querySelector('.tabbar'),
      main: this._root.querySelector('main'),
      float: this._root.querySelector('.float'),
    };
    starterContrast(this, this._hass);
  }

  _render() {
    if (!this._hass || !this._shared()) return;
    this._ensureShell();
    const S = window.Starter;
    // Before the first measure of the observer, so the house is not drawn twice
    this._width = this._width || Math.round((this.clientWidth || 0) / 40) * 40;
    this._lang = S.lang(this._hass);
    if (!S.langReady(this._hass) && !this._langRetry) {
      this._langRetry = setTimeout(() => {
        this._langRetry = null;
        this._render();
      }, 400);
    }
    // A form being changed is not redrawn under the user; a focused field gets its focus and caret back
    if (this._tab === 'settings' && (this._dirty || this._dragging)) return;
    const active = this._root.activeElement;
    const focus = active?.dataset?.focus;
    const back = focus ? null : this._focused(active);
    const caret = focus && typeof active.selectionStart === 'number' ? active.selectionStart : null;

    const t = this._t();
    const hide = this._data?.options?.hide_header === 'everyone';
    this._parts.banner.hidden = hide;
    this._phone?.();
    this.toggleAttribute?.('ph-night', Boolean(this._hass.themes?.darkMode));
    this._paint(this._parts.banner, hide ? '' : this._banner(t));
    this._menu();
    this._paint(this._parts.tabbar, this._tabbar(t));
    this._parts.main.classList.toggle('full', this._data ? ['analysis', 'dashboard'].includes(this._tab) : false);
    // The settings form holds what was typed: drawn from the saved options once they are read, saved or refused
    this._paint(this._parts.main, this._data ? this._content(t) : this._loading_(t), this._tab === 'settings' && this._resetForm);
    this._resetForm = false;
    this._parts.float.classList.toggle('dock', this._tab === 'analysis');
    this._paint(this._parts.float, this._tab === 'analysis' ? this._dock(t) : this._floatbar(t));
    if (back) this._root.querySelectorAll(back.selector)[back.index]?.focus({ preventScroll: true });
    if (focus) {
      const el = this._root.querySelector(`[data-focus="${focus}"]`);
      if (el) {
        el.focus();
        if (caret !== null && typeof el.setSelectionRange === 'function') el.setSelectionRange(caret, caret);
      }
    }
    if (hide) {
      this._fold?.detach();
      this._fold = null;
    } else if (this._fold) this._fold.sync();
    else this._attachFold();
    this._fitHouse();
  }

  // The building without its neighbours' floors when the whole of it does not fit on the screen: drawn again then
  _fitHouse() {
    const house = this._tab === 'analysis' && this._parts?.main.querySelector?.('.home > .house');
    if (!house) return;
    const short = starterTooTall(house, null, { short: Boolean(this._short), spare: this._house?.spare });
    if (short === Boolean(this._short)) return;
    this._short = short;
    this._render();
  }

  // The button that has the focus, found again after the drawing that its own click causes: by its first data attribute
  // (what it acts on), and its rank among the same ones (a project hangs in several rooms)
  _focused(el) {
    const name = el?.getAttributeNames?.().find((n) => n.startsWith('data-'));
    if (!name) return null;
    const selector = `[${name}=${JSON.stringify(el.getAttribute(name))}]`;
    return { selector, index: [...this._root.querySelectorAll(selector)].indexOf(el) };
  }

  // Draws a part only when it changed, and puts the screenshots already there back in place: a new <img> is decoded
  // again, so every state received or box ticked made them all blink
  _paint(el, html, force = false) {
    if (!force && el._html === html) return;
    el._html = html;
    const kept = new Map();
    for (const img of el.querySelectorAll('img')) {
      const src = img.getAttribute('src');
      kept.set(src, [...(kept.get(src) || []), img]);
    }
    el.innerHTML = html;
    if (!kept.size) return;
    for (const img of el.querySelectorAll('img')) {
      const old = kept.get(img.getAttribute('src'))?.shift();
      if (!old) continue;
      old.className = img.className;
      old.alt = img.alt;
      // The same drawing serves several rooms, each showing its own part of it
      const style = img.getAttribute('style');
      if (style !== old.getAttribute('style')) old.setAttribute('style', style || '');
      // Loaded already: painted with the rest of the part, not a frame later
      if (old.complete) old.decoding = 'sync';
      img.replaceWith(old);
    }
  }

  // A project's screenshot, unless it failed to load: drawn again, it would show and go at every render
  _image(p) {
    const night = this._hass?.themes?.darkMode && window.Starter.darkShot(p.image);
    return [night, p.image].find((src) => src && !this._broken?.has(src)) || '';
  }

  _attachFold() {
    this._fold = starterPanelFold(this, {
      top: '.banner',
      tabs: '.tabbar',
      tab: '.tab',
      key: (b) => b.dataset.tab,
      icons: STARTER_TAB_ICONS,
      badge: '.badge',
      name: '.banner .name',
      sub: '.banner .sub',
      icon: '.banner .logo',
      status: '.banner .status',
      acts: '.banner .hbtns > *',
      accent: window.Starter.accent,
      menu: () => ({ hass: this._hass, narrow: this._narrow, show: true }),
    });
  }

  _loading_(t) {
    const S = window.Starter;
    return this._error
      ? `<div class="box note err" role="alert">${S.svg('alertCircleOutline')}${S.esc(this._error)}</div>`
      : `<div class="box empty">${S.esc(t.loading)}</div>`;
  }

  // What the top bar says and shows for the open tab: its line, its status when it has one of its own, its scene's state
  _head(t) {
    const S = window.Starter;
    const d = this._data;
    const job = d?.job;
    if (!d) return { sub: t.panel_sub_loading, scene: { active: true } };
    const sum = d.summary || {};
    switch (this._tab) {
      case 'analysis':
        if (this._scanning) return { sub: t.panel_sub_loading, pill: [t.pill_scanning, S.accent], scene: { active: true } };
        return { sub: ['areas', 'devices', 'integrations'].map((k) => this._plural(k, Number(sum[k]) || 0)).join(' · '), scene: {} };
      case 'news': {
        const news = this._news || d.news || {};
        const projects = (news.projects || []).length;
        const features = (this._news ? news.releases || [] : news.features || []).length;
        const parts = [projects && this._plural('n_new_projects', projects), features && this._plural('n_new_features', features)].filter(Boolean);
        return { sub: parts.join(' · ') || t.no_news, scene: { active: !parts.length, count: projects + features } };
      }
      case 'dashboard': {
        const views = this._plan?.views || [];
        const kept = views.reduce((n, v, i) => n + v.cards.filter((_c, j) => !this._drop.has(`${i}:${j}`)).length, 0);
        const sub = this._plan ? `${this._plural('n_views', views.length)} · ${this._plural('n_cards', kept)}` : t.loading;
        return { sub, scene: { active: Boolean(this._created) } };
      }
      case 'settings':
        return {
          sub: `${this._plural('projects', this._projects().length)} · ${t.version} ${S.version}`,
          pill: this._dirty ? [t.pill_unsaved, 'var(--warning-color, #b7791f)'] : null,
          scene: { active: Boolean(this._dirty) },
        };
      default: {
        const rec = this._recommendedSlugs().length;
        if (job?.running) {
          const done = job.done.length + Object.keys(job.failed).length;
          return { sub: S.format(t.installing_n, { done, total: job.slugs.length }), scene: { active: true, ticks: Math.floor(job.slugs.length > 5 ? (5 * done) / job.slugs.length : done) } };
        }
        return { sub: rec ? this._plural('panel_sub_recommended', rec) : t.card_all_set, scene: rec ? {} : { done: true, ticks: 5 } };
      }
    }
  }

  _banner(t) {
    const S = window.Starter;
    const d = this._data;
    const head = this._head(t);
    const ago = d?.scanned_at ? S.ago(this._hass, d.scanned_at) : '';
    let [text, color] = head.pill || [S.format(t.pill_scanned, { when: ago || '…' }), 'var(--success-color, #2f8a4c)'];
    if (d?.online?.ok === false && !this._projects().length) [text, color] = [t.pill_offline, 'var(--error-color, #c53030)'];
    const pill = d ? `<span class="pill status" style="--s:${color}" role="status" title="${S.esc(text)}"><i></i><span>${S.esc(text)}</span></span>` : '';
    return `${starterTabScene(this._tab, Boolean(this._hass?.themes?.darkMode), head.scene, S.paths)}
      <div class="row"><ha-menu-button></ha-menu-button><span class="logo" aria-hidden="true">${S.icon}</span>
        <div class="names"><div class="name">${S.esc(t.title)}</div><div class="sub" title="${S.esc(head.sub)}">${S.esc(head.sub)}</div></div>
        ${pill}
        <div class="hbtns"><button class="rb" data-act="scan" aria-label="${S.esc(t.scan_again)}" title="${S.esc(t.scan_again)}">${S.svg('refresh')}</button></div>
      </div>`;
  }

  // The top bar alone, when only its state changed (a scan, a setting not saved yet)
  _drawBanner() {
    this.toggleAttribute?.('ph-night', Boolean(this._hass?.themes?.darkMode));
    if (!this._parts || !this._data || this._data.options?.hide_header === 'everyone') return;
    this._paint(this._parts.banner, this._banner(this._t()));
    this._menu();
    this._fold?.sync();
  }

  // A scan takes a moment: the header shows it for one sweep of the magnifier at least
  _scan() {
    this._scanning = true;
    this._drawBanner();
    const sweep = new Promise((done) => setTimeout(done, 2000));
    return Promise.all([this._ws({ type: 'starter/scan' }), sweep]).then(() => {
      this._scanning = false;
      this._drawBanner();
    });
  }

  _tabbar(t) {
    const S = window.Starter;
    const count = this._data?.news?.count || 0;
    return STARTER_PANEL_TABS.map((tab) => {
      const badge = tab === 'news' && count && this._tab !== 'news' ? `<span class="badge">${count}</span>` : '';
      return `<button class="tab" role="tab" data-tab="${tab}" aria-selected="${this._tab === tab}">${S.esc(t[STARTER_TAB_KEYS[tab]])}${badge}</button>`;
    }).join('');
  }

  _content(t) {
    switch (this._tab) {
      case 'analysis':
        return this._analysis(t);
      case 'news':
        return this._newsTab(t);
      case 'dashboard':
        return this._dashboard(t);
      case 'settings':
        return this._settingsTab(t);
      default:
        return this._recommend(t);
    }
  }

  // ── Analysis ──
  _analysis(t) {
    return starterAnalysis(this, t);
  }

  // What the catalogue is: how many projects, read when
  _catalogLine(t) {
    const S = window.Starter;
    const online = this._data.online || {};
    if (online.ok) return S.format(t.catalog_read, { n: this._projects().length, when: S.ago(this._hass, online.at) });
    return online.ok === false ? S.format(t.catalog_failed_short, { error: online.error || '?' }) : t.catalog_waiting;
  }

  // ── Recommendations ──
  _matches(p) {
    const q = starterFold(this._q).trim();
    if (!q) return true;
    const hay = starterFold(`${p.title} ${p.slug} ${p.tagline} ${p.keywords} ${(p.card_types || []).join(' ')}`);
    return q.split(/\s+/).every((w) => hay.includes(w));
  }

  _visible() {
    const st = this._data.status || {};
    const searching = Boolean(this._q.trim());
    const all = this._scope === 'all' || searching;
    return this._projects().filter((p) => {
      const s = st[p.slug];
      if (!this._matches(p)) return false;
      if (this._filter === 'todo' && s !== 'recommended') return false;
      if (this._filter === 'installed' && s !== 'installed') return false;
      if (this._filter === 'optional' && s !== 'optional') return false;
      if (this._filter === 'hidden') return s === 'hidden';
      if (s === 'hidden') return false;
      if (all) return true;
      return s === 'recommended' || s === 'optional' || (s === 'installed' && this._data.fits?.[p.slug]?.fits);
    });
  }

  // What can be done with a project: tick it, update it, or nothing left to do
  _choice(t, p) {
    const S = window.Starter;
    const inst = this._data.installed?.[p.slug];
    if (this._data.status?.[p.slug] === 'installed') {
      return inst?.update
        ? `<button class="btn" data-update="${S.esc(p.slug)}">${S.svg('update')}${S.esc(t.update)}</button>`
        : `<span class="ok-line">${S.svg('checkCircle')}${S.esc(t.st_installed)}</span>`;
    }
    const sel = this._sel?.has(p.slug);
    return `<button class="chk" data-sel="${S.esc(p.slug)}" role="checkbox" aria-checked="${sel ? 'true' : 'false'}" aria-label="${S.esc(S.format(t.select, { name: p.title }))}">${S.svg(sel ? 'checkboxMarked' : 'checkboxBlankOutline')}${S.esc(sel ? t.st_selected : t.choose)}</button>`;
  }

  _hideBtn(t, p) {
    const S = window.Starter;
    const s = this._data.status?.[p.slug];
    if (s === 'installed') return '';
    const label = s === 'hidden' ? t.show_again : t.not_for_me;
    return `<button class="rb flat" data-hide="${S.esc(p.slug)}" aria-label="${S.esc(label)}" title="${S.esc(label)}">${S.svg(s === 'hidden' ? 'eye' : 'eyeOffOutline', 18)}</button>`;
  }

  // A round button that opens the project's page on the showcase site
  _infoBtn(t, p) {
    const S = window.Starter;
    const label = `${t.details} · ${p.title}`;
    return `<a class="rb flat" href="${S.esc(S.siteUrl(p))}" target="_blank" rel="noopener" aria-label="${S.esc(label)}" title="${S.esc(label)}">${S.svg('informationOutline', 20)}</a>`;
  }

  // The project's screenshot, so the card can be seen before it is chosen
  _thumb(t, p) {
    const S = window.Starter;
    const src = this._image(p);
    return src ? `<img class="thumb" src="${S.esc(src)}" alt="${S.esc(S.format(t.preview_of, { name: p.title }))}" loading="lazy" decoding="async">` : '';
  }

  // What a bulk selection can tick: neither installed nor hidden. Select all also leaves out the projects that
  // don't fit the home (« All projects », a search): one click would otherwise queue dozens of installs
  _selectable(list, fitOnly = false) {
    const st = this._data.status || {};
    const skip = fitOnly ? ['installed', 'hidden', 'other'] : ['installed', 'hidden'];
    return list.filter((p) => !skip.includes(st[p.slug])).map((p) => p.slug);
  }

  // A group's box with three states, beside its tiles' boxes: ticks the whole group, or unticks it once full
  _groupBox(t, label, slugs, text) {
    if (!slugs.length) return '';
    const S = window.Starter;
    const on = slugs.filter((s) => this._sel?.has(s)).length;
    const full = on === slugs.length;
    const icon = full ? 'checkboxMarked' : on ? 'minusBox' : 'checkboxBlankOutline';
    // A checkbox keeps its name, aria-checked says its state
    const aria = S.format(t.group_select, { group: label });
    return `<button class="chk" data-many="${S.esc(slugs.join(','))}" data-on="${full ? '0' : '1'}" role="checkbox" aria-checked="${full ? 'true' : on ? 'mixed' : 'false'}" aria-label="${S.esc(aria)}" title="${S.esc(aria)}">${S.svg(icon)}${S.esc(text || t.select_all)}</button>`;
  }

  // One link that switches: Unselect all once everything on screen is ticked, else Select all (what the
  // screen shows and can be ticked); nothing to do either way, no link
  _selectToggle(t, pool) {
    const S = window.Starter;
    const sel = this._selected();
    if (sel.length && pool.every((slug) => this._sel?.has(slug))) {
      return `<button class="lnk" data-clear>${S.esc(t.unselect_all)}</button>`;
    }
    return pool.length ? `<button class="lnk" data-many="${S.esc(pool.join(','))}" data-on="1">${S.esc(t.select_all)}</button>` : '';
  }

  _recommend(t) {
    const S = window.Starter;
    const d = this._data;
    if (!this._projects().length) {
      return `<div class="box note ${d.online?.ok === false ? 'err' : 'info'}">${S.svg('bookOpenVariant')}${S.esc(d.online?.ok === false ? S.format(t.catalog_failed_short, { error: d.online.error || '?' }) : t.catalog_waiting)}</div>`;
    }
    const st = d.status || {};
    const n = (k) => Object.values(st).filter((v) => v === k).length;
    const searching = Boolean(this._q.trim());
    const pills = [
      ['all', t.f_all, null],
      ['todo', t.f_todo, n('recommended')],
      ['installed', t.f_installed, n('installed')],
      ['optional', t.f_optional, n('optional')],
      ['hidden', t.f_hidden, n('hidden')],
    ]
      .map(([k, label, c]) => `<button class="fp" data-filter="${k}" aria-pressed="${this._filter === k}">${S.esc(label)}${c === null ? '' : ` ${c}`}</button>`)
      .join('');
    const seg = (name, value, items) =>
      `<div class="seg" role="group">${items.map(([v, label]) => `<button data-${name}="${v}" aria-pressed="${value === v}">${S.esc(label)}</button>`).join('')}</div>`;
    const filters = `<div class="bar">
        ${seg('view', this._view, [['category', t.by_category], ['room', t.by_room]])}
        <label class="search">${S.svg('magnify')}<input data-focus="q" type="search" value="${S.esc(this._q)}" placeholder="${S.esc(S.format(t.search_all, { n: this._projects().length }))}" aria-label="${S.esc(t.search)}"></label>
        ${seg('scope', searching ? 'all' : this._scope, [['recommended', t.scope_rec], ['all', this._plural('scope_all', this._projects().length)]])}
      </div><div class="pills" style="margin-top:12px">${pills}</div>`;
    const list = this._visible();
    const wide = this._scope === 'all' || searching;
    const rooms = this._view === 'room';
    const groups = rooms ? this._byRoom(list) : this._byCategory(list);
    const line = `<p class="note-line">${S.esc(S.format(t.catalog_line, { n: this._projects().length }))}</p>`;
    let body;
    if (!groups.length) body = `<div class="desk flat">${filters}</div><section class="box empty">${S.esc(searching ? S.format(t.no_match, { q: this._q }) : t.nothing_to_show)}</section>`;
    else if (rooms) body = `<div class="desk flat">${filters}</div>${starterFloors(this, t, groups)}<p class="sub" style="margin:0">${S.esc(S.format(t.catalog_line, { n: this._projects().length }))}</p>`;
    else {
      const { cabinet, sections } = starterCabinet(this, t, groups, wide);
      body = `<div><div class="desk">${filters}${cabinet}</div><div class="tray">${sections}${line}</div></div>`;
    }
    return `<div class="cols"><div class="col-main">${body}</div><div class="col-side">${this._selection(t, this._selectable(list, true))}${this._job(t)}
        <section class="box"><h2 class="h2">${S.projectIcon('mdi:view-dashboard-outline', S.accent, 32)}${S.esc(t.then_dashboard)}</h2>
          <p class="sub" style="margin:0 0 12px">${S.esc(t.then_dashboard_text)}</p>
          <button class="btn wide" data-tab-go="dashboard">${S.esc(t.preview_dashboard)}${S.svg('arrowRight')}</button></section>
      </div></div>`;
  }

  _byCategory(list) {
    const cats = this._data.catalog?.categories || [];
    const out = cats.map((c) => ({ id: c.id, label: c.label, icon: c.icon, list: list.filter((p) => p.category === c.id) }));
    const known = new Set(cats.map((c) => c.id));
    const rest = list.filter((p) => !known.has(p.category));
    if (rest.length) out.push({ id: 'other', label: this._t().other_projects, icon: 'mdi:shape', list: rest });
    return out.filter((g) => g.list.length);
  }

  // The rooms as they are arranged, without the ones left out
  _rooms() {
    const o = this._data?.options;
    return starterRoomsOf(this._data || {}, o?.room_types, starterArranged(o), this._t()).filter((r) => r.zone !== 'hidden');
  }

  _areasOf(slug) {
    const hidden = this._data?.options?.room_hidden || [];
    return (this._data?.fits?.[slug]?.areas || []).filter((id) => !hidden.includes(id));
  }

  _byRoom(list) {
    const out = this._rooms().map((a) => ({ id: a.id, label: a.name, icon: a.icon || 'mdi:door', list: list.filter((p) => this._areasOf(p.slug).includes(a.id)) }));
    const home = list.filter((p) => !this._areasOf(p.slug).length);
    if (home.length) out.push({ id: '', label: this._t().whole_home, icon: 'mdi:home-outline', list: home });
    return out.filter((g) => g.list.length);
  }

  _selected() {
    const st = this._data?.status || {};
    return [...(this._sel || [])].filter((s) => this._project(s) && st[s] !== 'installed');
  }

  _selection(t, pool) {
    const S = window.Starter;
    const d = this._data;
    const sel = this._selected();
    const projects = sel.map((s) => this._project(s));
    const integrations = projects.filter((p) => p.kind === 'integration').length;
    const running = Boolean(d.job?.running);
    const market = d.marketplace;
    const inside = [this._plural('n_cards', projects.length - integrations), this._plural('integrations', integrations)];
    const restart = integrations
      ? `<div class="note warn">${S.svg('restart')}<span>${S.esc(this._plural('restart_note', integrations))}</span></div>`
      : `<p class="sub" style="margin:0">${S.esc(t.install_note)}</p>`;
    const action = market
      ? `<button class="btn acc wide" data-act="install" ${!sel.length || running ? 'disabled' : ''}>${S.svg('download')}${S.esc(this._plural('install_n', sel.length))}</button>`
      : `<div class="note info">${S.svg('alertCircleOutline')}<span>${S.esc(t.no_marketplace)}</span></div>
         <div class="list">${projects.map((p) => `<a class="btn" href="${S.esc(S.marketplaceUrl(p))}" target="_blank" rel="noopener">${S.esc(p.title)}${S.svg('openInNew')}</a>`).join('')}</div>`;
    const err = this._error ? `<div class="note err" role="alert">${S.svg('alertCircleOutline')}<span>${S.esc(this._error)}</span></div>` : '';
    return `<section class="box pack"><h2 class="h2">${S.esc(t.your_box)}<span class="grow"></span>${this._selectToggle(t, pool)}</h2>${starterBoxArt(projects)}
      <p class="big-n">${S.esc(this._plural('projects', sel.length))}</p><p class="sub">${S.esc(inside.join(' · '))}</p>${restart}${action}${err}</section>`;
  }

  _job(t) {
    const S = window.Starter;
    const job = this._data?.job;
    if (!job) return '';
    const total = job.slugs.length || 1;
    const over = job.done.length + Object.keys(job.failed).length;
    const pct = Math.round((over / total) * 100);
    const rows = job.slugs
      .map((slug) => {
        const p = this._project(slug) || { title: slug, icon: 'mdi:puzzle', accent: S.accent };
        let right;
        if (job.done.includes(slug)) right = `<span class="ok-line">${S.svg('checkCircle', 16)}${S.esc(t.done)}</span>`;
        else if (job.failed[slug]) right = `<span class="chip warn" title="${S.esc(job.failed[slug])}">${S.esc(t.failed)}</span>`;
        else if (job.current === slug) right = `<span class="sub" style="color:var(--sa)">${S.esc(t.installing)}</span>`;
        else right = `<span class="sub">${S.esc(t.waiting)}</span>`;
        return `<div class="prow">${S.projectIcon(p.icon, p.accent, 28)}<span class="nm">${S.esc(p.title)}</span>${right}</div>`;
      })
      .join('');
    const restart = !job.running && job.restart_needed
      ? `<div class="note warn">${S.svg('restart')}<span>${S.esc(this._confirmRestart ? t.restart_confirm : t.restart_now_text)}</span></div>
         <button class="btn acc wide" data-act="restart">${S.svg('restart')}${S.esc(this._confirmRestart ? t.restart_confirm_btn : t.restart_now)}</button>`
      : '';
    const title = job.running ? S.format(t.installing_n, { done: over, total: job.slugs.length }) : t.install_over;
    return `<section class="box job"><div class="up">${S.rocketFlying(150)}<span class="pct"><b>${pct} %</b>${S.esc(S.format(t.n_of, { done: over, total: job.slugs.length }))}</span></div><div class="grass"></div>
      <div class="rows"><h2 class="h2">${S.esc(title)}</h2><div class="prog"><i style="width:${pct}%"></i></div>${rows}${restart}</div></section>`;
  }

  _floatbar(t) {
    if (!this._narrow || this._tab !== 'recommend' || !this._data?.marketplace) return '';
    const S = window.Starter;
    const sel = this._selected();
    if (!sel.length) return '';
    const integrations = sel.filter((s) => this._project(s)?.kind === 'integration').length;
    return `<div class="floatbar"><span class="grow"><span class="nm" style="display:block">${S.esc(this._plural('n_selected', sel.length))}</span>
      <span class="sub">${S.esc(integrations ? t.restart_short_end : t.install_note_short)}</span></span>
      <button class="btn acc" data-act="install" ${this._data.job?.running ? 'disabled' : ''}>${S.svg('download')}${S.esc(t.install)}</button></div>`;
  }

  // Under the house, always in view: what a click on a project just did, the box and its installation
  _dock(t) {
    const d = this._data;
    if (!d) return '';
    const S = window.Starter;
    const sel = this._selected();
    const job = d.job?.running ? d.job : null;
    const last = this._last && this._project(this._last);
    if (!sel.length && !last && !job && !this._error) return '';
    const said = last ? S.format(sel.includes(this._last) ? t.in_box : t.out_of_box, { name: last.title }) : '';
    const title = job ? S.format(t.installing_n, { done: job.done.length + Object.keys(job.failed).length, total: job.slugs.length }) : `${t.your_box} · ${this._plural('projects', sel.length)}`;
    const install = d.marketplace && sel.length && !job ? `<button class="btn acc" data-act="install">${S.svg('download')}${S.esc(t.install)}</button>` : '';
    return `<div class="floatbar"><span class="grow" role="status"><span class="nm" style="display:block">${S.esc(title)}</span>
      ${this._error ? `<span class="sub" style="color:var(--error-color, #c53030)">${S.esc(this._error)}</span>` : said ? `<span class="sub">${S.esc(said)}</span>` : ''}</span>
      <button class="btn" data-tab-go="recommend">${S.esc(t.see_them)}</button>${install}</div>`;
  }

  // ── What's new ──
  _loadNews(more = false) {
    this._newsRead = this._data?.online?.at;
    const days = this._period === 'visit' ? undefined : Number(this._period);
    const ask = days ? { type: 'starter/news', days } : { type: 'starter/news' };
    this._hass
      .callWS(ask)
      .then((news) => {
        const shown = this._news;
        // What was shown is seen already: « since my last visit » only answers with the rest
        if (more && shown && !days) {
          const keys = new Set(news.releases.map((r) => `${r.slug}@${r.version}`));
          news = {
            ...news,
            since: shown.since,
            projects: [...new Set([...news.projects, ...shown.projects])],
            releases: [...news.releases, ...shown.releases.filter((r) => !keys.has(`${r.slug}@${r.version}`))],
          };
        }
        this._news = news;
        this._week = null;
        if (this._period === 'visit' && starterQuiet(news)) this._loadWeek();
        // Seen once shown: the sidebar badge goes, the tab keeps what it showed
        if (this._period === 'visit') this._hass.callWS({ type: 'starter/news/seen' }).catch(() => {});
        this._render();
      })
      .catch((err) => {
        this._error = String(err?.message || err || '');
        this._render();
      });
  }

  // Nothing since the last visit: the last 7 days are shown instead (quiet.js)
  _loadWeek() {
    const news = this._news;
    const keep = (week) => {
      if (this._news !== news) return;
      this._week = week;
      this._render();
    };
    this._hass.callWS({ type: 'starter/news', days: 7 }).then(keep, () => keep({ projects: [], releases: [] }));
  }

  _newsTab(t) {
    const S = window.Starter;
    const news = this._news;
    const per = [['visit', t.since_visit], ['7', t.days_7], ['30', t.days_30]]
      .map(([k, label]) => `<button class="fp" data-period="${k}" aria-pressed="${this._period === k}">${S.esc(label)}</button>`)
      .join('');
    if (!news) return `<section class="box"><div class="pills">${per}</div></section><div class="box empty">${S.esc(t.loading)}</div>`;
    const fits = this._data.fits || {};
    const night = Boolean(this._hass?.themes?.darkMode);
    const quiet = starterQuiet(news);
    const newProjects = ((quiet && this._week) || news).projects.map((slug) => this._project(slug)).filter(Boolean);
    const newPool = this._selectable(newProjects);
    const parcels = newProjects
      .map((p) => {
        const fit = fits[p.slug];
        const chip = fit?.fits
          ? `<span class="chip ok">${S.svg('check', 14)}${S.esc(S.format(t.fits_reason, { why: (fit.reasons || []).slice(0, 2).join(', ') }))}</span>`
          : `<span class="chip mut">${S.esc(t.st_other)}</span>`;
        const shot = this._thumb(t, p);
        return `<article class="parcel" style="--c:${S.esc(p.accent)}">${shot ? `<div class="show">${shot}</div>` : ''}<div class="body"><div class="top">${S.projectIcon(p.icon, p.accent, 40)}<h3 class="grow">${S.esc(p.title)}</h3></div>
          <p>${S.esc(p.tagline)}</p>${chip}<div class="ft" style="margin-top:12px">${this._choice(t, p)}<span class="grow"></span>${this._infoBtn(t, p)}</div></div></article>`;
      })
      .join('');
    const releases = news.releases.filter((r) => this._project(r.slug));
    const updates = releases.filter((r) => r.update).map((r) => r.slug);
    const update = (r) => {
      const p = this._project(r.slug);
      const feats = (r.features || []).map((f) => `<li>${S.esc(f)}</li>`).join('');
      const act = r.update
        ? `<button class="btn acc" data-update="${S.esc(r.slug)}">${S.svg('update')}${S.esc(S.format(t.update_to, { version: r.version }))}</button>`
        : `<span class="ok-line">${S.svg('checkCircle')}${S.esc(t.up_to_date)}</span>`;
      const shot = this._thumb(t, p);
      return `<article class="box upd">${shot ? `<span class="tabl"><span class="f">${shot}</span></span>` : S.projectIcon(p.icon, p.accent, 40)}<div class="grow"><div class="line"><h3>${S.esc(p.title)}</h3>${r.version ? `<span class="chip rec">${S.esc(r.version)}</span>` : ''}</div>
          ${feats ? `<ul class="feat">${feats}</ul>` : ''}<div class="line" style="margin-top:10px">${act}<a class="sub" href="${S.esc(S.siteUrl(p))}#changelog" target="_blank" rel="noopener" style="display:inline-flex;gap:4px;align-items:center">${S.esc(t.changelog)}${S.svg('openInNew', 14)}</a>${this._infoBtn(t, p)}</div></div></article>`;
    };
    // Day by day, the latest first
    const days = [...new Set(releases.map((r) => r.date))].sort().reverse();
    const byDay = days
      .map((day) => {
        const list = releases.filter((r) => r.date === day);
        return `<h2 class="day">${S.esc(S.date(this._hass, day))}<small>${S.esc(this._plural('projects', list.length))}</small></h2>${list.map(update).join('')}`;
      })
      .join('');
    const since = news.since ? S.date(this._hass, news.since.slice(0, 10)) : '';
    const opts = this._data.options || {};
    const sel = this._selected();
    const all = updates.length > 1 && this._data.marketplace ? `<button class="btn acc" data-update-all>${S.svg('update')}${S.esc(this._plural('update_all', updates.length))}</button>` : '';
    const main = quiet
      ? starterQuietNews(this, t, per, news, this._week, night)
      : `<section class="box just"><div class="post"><img loading="lazy" src="${S.art('scene-post', night)}" alt=""><div class="ti">${S.projectIcon('mdi:new-box', '#7c3aed', 42)}<div><h2>${S.esc(t.just_arrived)}</h2><p>${S.esc(newProjects.length ? this._plural('n_new_projects', newProjects.length) : t.no_new_projects)}</p></div></div></div><div class="grass"></div>
          <div class="bar"><div class="pills">${per}</div><span class="grow"></span><span class="sub">${S.esc(S.format(t.news_since, { date: since }))}</span>${this._groupBox(t, t.new_projects, newPool)}</div>
          <div class="news">${parcels}</div></section>
        <div class="gh" style="padding:6px 0 0"><h2>${S.esc(t.new_features)}</h2>${all}</div>
        ${byDay || `<div class="box empty">${S.esc(t.no_new_features)}</div>`}
        <p class="sub" style="margin:0">${S.esc(t.fixes_left_out)}</p>`;
    return `<div class="cols"><div class="col-main">${main}</div><div class="col-side">
        <section class="box pack"><h2 class="h2">${S.esc(t.your_box)}<span class="grow"></span>${this._selectToggle(t, this._selectable(newProjects, true))}</h2>${starterBoxArt(sel.map((slug) => this._project(slug)))}
          <p class="big-n">${S.esc(this._plural('projects', sel.length))}</p>
          ${this._data.marketplace ? `<button class="btn acc wide" data-act="install" ${!sel.length || this._data.job?.running ? 'disabled' : ''}>${S.svg('download')}${S.esc(this._plural('install_n', sel.length))}</button>` : ''}</section>
        ${this._job(t)}
        <section class="box"><h2 class="h2">${S.projectIcon('mdi:bell-outline', S.accent, 32)}${S.esc(t.be_told)}</h2>
          <div class="kv"><span>${S.esc(t.opt_badge)}</span><span class="chip ${opts.badge ? 'ok' : 'mut'}">${S.esc(opts.badge ? t.on : t.off)}</span>
          <span>${S.esc(t.opt_fit_only)}</span><span class="chip ${opts.news_fit_only ? 'ok' : 'mut'}">${S.esc(opts.news_fit_only ? t.on : t.off)}</span>
          <span>${S.esc(t.opt_notify)}</span><span class="chip ${(opts.notify || []).length ? 'ok' : 'mut'}">${(opts.notify || []).length || S.esc(t.off)}</span></div>
          <button class="btn wide" style="margin-top:12px" data-tab-go="settings">${S.svg('cog')}${S.esc(t.tab_settings)}</button></section>
      </div></div>`;
  }

  // ── Dashboard ──
  _planSlugs() {
    const d = this._data;
    if (!d) return [];
    return [...new Set([...Object.keys(d.installed || {}), ...this._selected()])];
  }

  _loadPlan() {
    if (!this._data) return;
    const slugs = this._planSlugs();
    this._hass
      .callWS({ type: 'starter/dashboard/plan', slugs, mode: this._mode })
      .then((plan) => {
        this._plan = plan;
        this._drop = new Set();
        this._dview = Math.min(this._dview, Math.max(0, plan.views.length - 1));
        this._render();
      })
      .catch((err) => {
        this._error = String(err?.message || err || '');
        this._render();
      });
  }

  _dashboard(t) {
    const S = window.Starter;
    const seg = `<div class="seg" role="group">${[['rooms', t.mode_rooms], ['themes', t.mode_themes], ['both', t.mode_both]]
      .map(([v, label]) => `<button data-mode="${v}" aria-pressed="${this._mode === v}">${S.esc(label)}</button>`)
      .join('')}</div>`;
    const plan = this._plan;
    const created = this._created
      ? `<section class="box note info done-box">${S.svg('checkCircle')}<span>${S.esc(S.format(t.dash_created, { title: this._created.title }))} <a href="/${S.esc(this._created.url_path)}">${S.esc(t.dash_open)}</a></span></section>`
      : '';
    const top = `<div class="dbar">${seg}<span class="grow"></span>
        <span class="sub" style="display:inline-flex;gap:6px;align-items:center">${S.svg('lock', 16)}${S.esc(t.dash_safe)}</span>
        <button class="btn acc" data-act="create" ${!plan?.views?.length || this._creating ? 'disabled' : ''}>${S.svg('viewDashboardOutline')}${S.esc(t.dash_create)}</button></div>`;
    const err = this._error ? `<div class="box note err" role="alert">${S.svg('alertCircleOutline')}<span>${S.esc(this._error)}</span></div>` : '';
    const night = Boolean(this._hass?.themes?.darkMode);
    const view = plan?.views?.[this._dview] || plan?.views?.[0];
    // The tablet hangs in the room of its view: the area of that name, else the living room
    const area = view?.kind === 'room' && (this._data.areas || []).find((a) => a.name === view.title);
    const { type } = area ? starterRoomType(area, this._data.options?.room_types) : { type: 'living_room' };
    const hung = (inner, note = '') => `${created}${top}${err}<div class="hang w-${STARTER_ROOMS[type].wall}">${starterRoomArt(type, night, 1092)}<div class="pad"><div class="screen">${inner}</div></div>${note}</div>`;
    if (!plan) return hung(`<div class="empty" style="padding:32px">${S.esc(t.loading)}</div>`);
    if (!plan.views.length) return hung(`<div class="empty" style="padding:32px">${S.esc(t.dash_empty)}</div>`);
    const tabs = plan.views
      .map((v, i) => `<button class="vt" data-dview="${i}" aria-pressed="${i === this._dview}">${/^mdi:[a-z0-9-]+$/.test(v.icon || '') ? `<ha-icon icon="${v.icon}"></ha-icon>` : ''}${S.esc(v.title)}</button>`)
      .join('');
    const installed = this._data.installed || {};
    const shots = view.cards
      .map((card, i) => {
        const key = `${this._dview}:${i}`;
        const p = this._project(card._starter) || {};
        const on = !this._drop.has(key);
        const img = this._thumb(t, { ...p, title: p.title || card.type }) || `<div class="ph">${S.projectIcon(p.icon, p.accent, 48)}</div>`;
        const pending = installed[card._starter] ? '' : `<span class="chip warn">${S.esc(t.not_installed_yet)}</span>`;
        return `<figure><button class="shot ${on ? 'on' : 'off'}" data-drop="${key}" role="checkbox" aria-checked="${on}" aria-label="${S.esc(S.format(t.keep, { name: p.title || card.type }))}">${img}<span class="mk ${on ? 'on' : 'off'}">${S.svg(on ? 'check' : 'plus', 22)}</span></button>
          <figcaption><span class="nm" style="font-size:13px">${S.esc(p.title || card.type)}</span><code>${S.esc(card.type)}</code>${pending}${on ? '' : `<span class="chip mut">${S.esc(t.left_out)}</span>`}</figcaption></figure>`;
      })
      .join('');
    const kept = view.cards.filter((_c, i) => !this._drop.has(`${this._dview}:${i}`)).length;
    return hung(
      `<div class="views"><b>${S.esc(t.dash_title)}</b>${tabs}</div>
        <div class="kept"><span class="sub">${S.esc(S.format(t.kept_of, { view: view.title, kept, total: view.cards.length }))}</span>${kept === view.cards.length ? `<button class="lnk" data-drop-all>${S.esc(t.leave_out_all)}</button>` : `<button class="lnk" data-keep-all>${S.esc(t.keep_all)}</button>`}</div>
        <div class="masonry">${shots}</div>`,
      `<p class="said">${S.esc(t.dash_shots_note)}</p>`,
    );
  }

  async _createDashboard() {
    const t = this._t();
    const plan = this._plan;
    if (!plan) return;
    this._creating = true;
    this._error = '';
    this._render();
    try {
      const list = await this._hass.callWS({ type: 'lovelace/dashboards/list' });
      const used = new Set((list || []).map((d) => d.url_path));
      let url = 'starter-dashboard';
      for (let n = 2; used.has(url); n += 1) url = `starter-dashboard-${n}`;
      const title = used.has('starter-dashboard') ? `${t.dash_title} ${url.split('-').pop()}` : t.dash_title;
      const created = await this._hass.callWS({
        type: 'lovelace/dashboards/create',
        url_path: url,
        title,
        icon: 'mdi:rocket-launch-outline',
        show_in_sidebar: true,
        require_admin: false,
        mode: 'storage',
      });
      const views = plan.views
        .map((v, vi) => ({
          title: v.title,
          path: v.path,
          icon: v.icon,
          cards: v.cards
            .filter((_c, ci) => !this._drop.has(`${vi}:${ci}`))
            .map((c) => {
              const { _starter: _drop, ...card } = c;
              return card;
            }),
        }))
        .filter((v) => v.cards.length);
      try {
        await this._hass.callWS({ type: 'lovelace/config/save', url_path: url, config: { title, views } });
      } catch (err) {
        // No empty dashboard left behind: the one just created goes again
        if (created?.id) await this._hass.callWS({ type: 'lovelace/dashboards/delete', dashboard_id: created.id }).catch(() => {});
        throw err;
      }
      this._created = { url_path: url, title };
    } catch (err) {
      this._error = await window.Starter.errorText(this._hass, err);
    }
    this._creating = false;
    this._render();
  }

  // ── Settings ──
  _loadSettings() {
    this._hass
      .callWS({ type: 'starter/settings' })
      .then((s) => {
        this._settings = s;
        this._resetForm = true;
        this._dirty = false;
        this._roomTypes = null;
        this._arranged = null;
        this._render();
      })
      .catch(() => {});
  }

  _settingsTab(t) {
    const S = window.Starter;
    const s = this._settings;
    if (!s) {
      if (!this._settingsLoading) {
        this._settingsLoading = true;
        Promise.resolve().then(() => {
          this._settingsLoading = false;
          this._loadSettings();
        });
      }
      return `<div class="box empty">${S.esc(t.loading)}</div>`;
    }
    const o = s.options;
    const phones = (s.notify_services || [])
      .map((n) => `<label class="sw"><span>${S.esc(n.replace(/^notify\.mobile_app_/, '').replace(/_/g, ' '))}</span><input type="checkbox" name="notify" value="${S.esc(n)}" ${o.notify.includes(n) ? 'checked' : ''}></label>`)
      .join('');
    const night = Boolean(this._hass?.themes?.darkMode);
    const style = o.house_style || STARTER_HOUSES[0];
    const houses = STARTER_HOUSES.map((h) => `<label class="hs"><input type="radio" name="house_style" value="${h}" ${h === style ? 'checked' : ''}>${starterMiniHouse(h, night)}<span class="cap">${S.esc(t[`house_${h}`])}${S.svg('checkCircle')}</span></label>`).join('');
    const sw = (name) => `<label class="sw"><span>${S.esc(t[`opt_${name === 'news_fit_only' ? 'fit_only' : name}`])}</span><input type="checkbox" name="${name}" ${o[name] ? 'checked' : ''}></label>`;
    return `<form class="cols settings" data-form="settings"><div class="col-main">
        <section class="box"><h2 class="h2">${S.projectIcon('mdi:home-outline', S.accent, 32)}${S.esc(t.set_house)}</h2><p class="hint">${S.esc(t.set_house_hint)}</p>
          <div class="houses" role="radiogroup" aria-label="${S.esc(t.set_house)}">${houses}</div></section>
        <section class="box"><h2 class="h2">${S.projectIcon('mdi:floor-plan', S.accent, 32)}${S.esc(t.set_rooms)}</h2><p class="hint">${S.esc(t.set_rooms_hint)}</p>
          <div class="rooms">${this._roomRows(t)}</div></section>
        <div class="bar"><span class="grow"></span><button class="btn acc" type="button" data-act="save" ${this._dirty ? '' : 'disabled'}>${S.svg('check')}${S.esc(t.save)}</button></div>
      </div><div class="col-side">
        <section class="box"><h2 class="h2">${S.projectIcon('mdi:bell-outline', S.accent, 32)}${S.esc(t.set_news)}</h2>${sw('badge')}${sw('news_fit_only')}</section>
        <section class="box"><h2 class="h2">${S.projectIcon('mdi:cellphone', S.accent, 32)}${S.esc(t.opt_notify)}</h2>
          ${phones || `<div class="empty">${S.esc(t.no_phones)}</div>`}</section>
        <section class="box"><h2 class="h2">${S.projectIcon('mdi:page-layout-header', S.accent, 32)}${S.esc(t.set_display)}</h2>
          <label class="sw"><span>${S.esc(t.opt_hide_header)}</span><select name="hide_header">
            <option value="never" ${o.hide_header === 'never' ? 'selected' : ''}>${S.esc(t.hide_never)}</option>
            <option value="everyone" ${o.hide_header === 'everyone' ? 'selected' : ''}>${S.esc(t.hide_everyone)}</option></select></label>
          <label class="sw"><span>${S.esc(t.phone_header)}</span><select name="phone_header">${['normal', 'tall'].map((v) => `<option value="${v}" ${(o.phone_header || 'normal') === v ? 'selected' : ''}>${S.esc(t[`phone_${v}`])}</option>`).join('')}</select></label></section>
        <section class="box"><h2 class="h2">${S.projectIcon('mdi:book-open-variant', S.accent, 32)}${S.esc(t.catalog_title)}</h2>
          <p class="sub" style="margin:0 0 12px">${S.esc(this._catalogLine(t))}</p>
          <button class="btn" type="button" data-act="refresh">${S.svg('refresh')}${S.esc(t.catalog_refresh)}</button></section>
        <section class="box"><h2 class="h2">${S.projectIcon('mdi:information-outline', S.accent, 32)}${S.esc(t.about)}</h2>
          <div class="kv"><span>${S.esc(t.version)}</span><span>${S.esc(S.version)}</span></div>
          <a class="btn wide" style="margin-top:12px" href="https://github.com/juju35/ha-starter" target="_blank" rel="noopener">GitHub${S.svg('openInNew')}</a></section>
      </div></form>`;
  }

  // The rooms with what is being changed in the settings, not saved yet
  _roomsDraft(t, more = {}) {
    const saved = this._settings?.options || {};
    return starterRoomsOf(this._data || {}, this._roomTypes || saved.room_types, { ...(this._arranged || starterArranged(saved)), ...more }, t);
  }

  // Every area in order, the ones left out at the place they come back to
  _roomOrder() {
    return this._roomsDraft(this._t(), { hidden: [] }).map((r) => r.id);
  }

  _roomRows(t) {
    return starterRoomRows(this, t, this._roomsDraft(t));
  }

  // Every change keeps the whole order as it is shown: the dashboard follows it without knowing the kinds of room
  _arrange(change) {
    this._arranged = { ...(this._arranged || starterArranged(this._settings?.options)), ...change };
    this._arranged.order = this._roomOrder();
    this._setDirty();
    this._drawRooms();
  }

  _dropRoom(ids) {
    this._dragging = false;
    const all = this._roomOrder();
    // The places of the group stay the same, its rooms are dealt again in them
    const next = [...ids];
    const order = all.map((id) => (ids.includes(id) ? next.shift() : id));
    if (order.join() !== all.join()) this._arrange({ order });
  }

  // The rooms alone: the rest of the form keeps what was typed
  _drawRooms() {
    const box = this._root?.querySelector('.rooms');
    if (!box) return;
    const back = this._focused(this._root.activeElement);
    this._paint(box, this._roomRows(this._t()), true);
    let el = back && this._root.querySelectorAll(back.selector)[back.index];
    // At the end of its floor, a room only has the other arrow left
    if (el?.disabled) el = el.parentElement.querySelector('button:not([disabled])');
    el?.focus({ preventScroll: true });
  }

  _setDirty() {
    this._dirty = true;
    const save = this._root.querySelector('[data-act="save"]');
    if (save) save.disabled = false;
    this._drawBanner();
  }

  _saveSettings() {
    const form = this._root.querySelector('[data-form="settings"]');
    if (!form) return;
    const rooms = this._arranged || starterArranged(this._settings?.options);
    const options = {
      badge: form.querySelector('[name=badge]').checked,
      news_fit_only: form.querySelector('[name=news_fit_only]').checked,
      notify: [...form.querySelectorAll('[name=notify]:checked')].map((i) => i.value),
      hide_header: form.querySelector('[name=hide_header]').value,
      phone_header: form.querySelector('[name=phone_header]').value,
      house_style: form.querySelector('[name=house_style]:checked')?.value || STARTER_HOUSES[0],
      room_types: this._roomTypes || this._settings?.options?.room_types || {},
      room_levels: rooms.levels,
      room_order: rooms.order,
      room_hidden: rooms.hidden,
    };
    this._hass
      .callWS({ type: 'starter/settings/update', options })
      .then((res) => {
        this._settings = { ...this._settings, options: res.options };
        this._dirty = false;
        this._resetForm = true;
        this._roomTypes = null;
        this._arranged = null;
        // The dashboard is planned again with the rooms as they are now
        this._plan = null;
        this._render();
      })
      .catch(async (err) => {
        this._dirty = false;
        this._resetForm = true;
        this._error = await window.Starter.errorText(this._hass, err);
        this._render();
      });
  }

  // ── Events ──
  _click(ev) {
    const el = ev.target.closest?.('button, a');
    if (!el || !this._root.contains(el)) return;
    const d = el.dataset;
    if (d.tab) return this._go(d.tab);
    if (d.tabGo) return this._go(d.tabGo);
    if (d.act === 'scan') return this._scan();
    if (d.act === 'refresh') return this._ws({ type: 'starter/catalog/refresh' });
    if (d.act === 'install') return this._install(this._selected());
    if (d.act === 'restart') return this._restart();
    if (d.act === 'create') return this._createDashboard();
    if (d.act === 'save') {
      ev.preventDefault();
      return this._saveSettings();
    }
    if (d.update) return this._install([d.update]);
    if ('updateAll' in d) return this._install((this._news?.releases || []).filter((r) => r.update).map((r) => r.slug));
    if (d.sel) {
      if (!this._sel) this._sel = new Set();
      if (this._sel.has(d.sel)) this._sel.delete(d.sel);
      else this._sel.add(d.sel);
      this._last = d.sel;
      this._plan = null;
      return this._render();
    }
    if (d.goRoom !== undefined) return this._goRoom(d.goRoom);
    if (d.hide) {
      const hidden = this._data.status?.[d.hide] !== 'hidden';
      if (hidden) this._sel?.delete(d.hide);
      return this._ws({ type: 'starter/hide', slug: d.hide, hidden });
    }
    if (d.drawer) {
      const again = this._drawer === d.drawer;
      this._drawer = again ? null : d.drawer;
      if (!d.go) return this._render();
      return this._go('recommend', { _drawer: d.drawer });
    }
    if (d.rooms) {
      this._allRooms = d.rooms === '1';
      return this._render();
    }
    if (d.floors) {
      this._allFloors = true;
      return this._render();
    }
    if (d.more !== undefined) {
      this._opened.add(d.more);
      return this._render();
    }
    if (d.pick) {
      this._picking = this._picking === d.pick ? null : d.pick;
      return this._drawRooms();
    }
    if (d.level) {
      const now = this._arranged || starterArranged(this._settings?.options);
      const { [d.of]: _, ...others } = now.levels;
      const zone = (levels) => this._roomsDraft(this._t(), { ...now, levels }).find((r) => r.id === d.of)?.zone;
      if (zone(now.levels) === STARTER_ZONES[d.level]) return undefined;
      // Nothing is kept of where it goes by itself; it arrives after the rooms already there
      return this._arrange({ levels: zone(others) === STARTER_ZONES[d.level] ? others : { ...others, [d.of]: d.level }, order: [...this._roomOrder().filter((id) => id !== d.of), d.of] });
    }
    if (d.up || d.down) {
      const id = d.up || d.down;
      const other = starterBeside(this._roomsDraft(this._t()), this._t(), id, d.up ? -1 : 1);
      return other && this._arrange({ order: this._roomOrder().map((r) => (r === id ? other : r === other ? id : r)) });
    }
    if (d.hideRoom || d.showRoom) {
      const { hidden } = this._arranged || starterArranged(this._settings?.options);
      this._picking = null;
      return this._arrange({ hidden: d.hideRoom ? [...hidden, d.hideRoom] : hidden.filter((id) => id !== d.showRoom) });
    }
    if (d.room) {
      const { [d.room]: _old, ...types } = this._roomTypes || this._settings?.options?.room_types || {};
      this._roomTypes = d.type ? { ...types, [d.room]: d.type } : types;
      this._setDirty();
      return this._drawRooms();
    }
    if (d.filter) {
      this._filter = d.filter;
      return this._render();
    }
    if (d.view) {
      this._view = d.view;
      return this._render();
    }
    if (d.scope) {
      this._scope = d.scope;
      if (d.scope === 'recommended') this._q = '';
      return this._render();
    }
    if (d.period) {
      this._period = d.period;
      this._news = null;
      this._loadNews();
      return this._render();
    }
    if (d.mode) {
      this._mode = d.mode;
      this._plan = null;
      this._dview = 0;
      this._loadPlan();
      return this._render();
    }
    if (d.dview !== undefined) {
      this._dview = Number(d.dview);
      return this._render();
    }
    if (d.many !== undefined) {
      if (!this._sel) this._sel = new Set();
      for (const slug of d.many.split(',').filter(Boolean)) {
        if (d.on === '1') this._sel.add(slug);
        else this._sel.delete(slug);
      }
      this._plan = null;
      return this._render();
    }
    if ('clear' in d) {
      this._sel = new Set();
      this._plan = null;
      return this._render();
    }
    if ('keepAll' in d || 'dropAll' in d) {
      const n = this._plan?.views?.[this._dview]?.cards?.length || 0;
      for (let i = 0; i < n; i += 1) {
        const key = `${this._dview}:${i}`;
        if ('keepAll' in d) this._drop.delete(key);
        else this._drop.add(key);
      }
      return this._render();
    }
    if (d.drop) {
      if (this._drop.has(d.drop)) this._drop.delete(d.drop);
      else this._drop.add(d.drop);
      return this._render();
    }
    return undefined;
  }

  _input(ev) {
    const el = ev.target;
    if (el.dataset?.focus === 'q') {
      this._q = el.value;
      this._render();
    }
  }

  _change(ev) {
    if (ev.target.closest?.('[data-form="settings"]')) this._setDirty();
  }

  _ws(msg) {
    this._error = '';
    return this._hass.callWS(msg).catch(async (err) => {
      this._error = await window.Starter.errorText(this._hass, err);
      this._render();
    });
  }

  _install(slugs) {
    if (!slugs.length) return;
    this._error = '';
    this._hass
      .callWS({ type: 'starter/install', slugs })
      .then(() => {
        for (const s of slugs) this._sel?.delete(s);
        this._plan = null;
      })
      .catch(async (err) => {
        this._error = await window.Starter.errorText(this._hass, err);
        this._render();
      });
  }

  // Two clicks: the first one asks (in the card, no dialog), the second one restarts
  _restart() {
    if (!this._confirmRestart) {
      this._confirmRestart = true;
      this._render();
      return;
    }
    this._confirmRestart = false;
    this._ws({ type: 'starter/restart' });
  }
}

starterPanelPhoneWatch(StarterPanel, (panel) => panel._data?.options?.phone_header);
if (!customElements.get('starter-panel')) customElements.define('starter-panel', StarterPanel);
