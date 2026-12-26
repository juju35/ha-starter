// ── starter-card: what Starter recommends, in a dashboard ──────────────────────────
// The illustrated header (the rocket takes off from the house while an installation runs), three counts
// (recommended, installed, news), the first recommended projects with why and an Install button (administrators,
// with the Marketplace), and a button to Starter's panel. Everything comes from Starter's sensors.
import { STARTER_ACCENT, STARTER_ICON } from "./header-icon.js";
import { STARTER_DEFAULTS } from "./i18n-helpers.js";
import {
  STARTER_BASE_CSS,
  starterAgo,
  starterErrorText,
  starterEsc,
  starterFormat,
  starterLangReady,
  starterLocale,
  starterPlural,
  starterProjectIcon,
  starterScene,
  starterSensors,
  starterSvg,
  starterT,
} from "./helpers.js";

export var STARTER_CARD_CSS = `
  ${STARTER_BASE_CSS}
  :host { display:block; }
  ha-card { overflow:hidden; }
  .hd-ic { width:40px; height:40px; border-radius:50%; display:grid; place-items:center; flex:none; color:${STARTER_ACCENT};
           background:color-mix(in srgb, var(--card-background-color, #fff) 70%, transparent); box-shadow:0 0 0 1px color-mix(in srgb, ${STARTER_ACCENT} 25%, transparent); }
  .hd-ic svg { width:24px; height:24px; }
  .plain { display:flex; align-items:center; gap:12px; padding:16px 16px 0; }
  .plain .titles { flex:1; min-width:0; }
  .body { padding:16px; display:flex; flex-direction:column; gap:12px; }
  .counts { display:grid; grid-template-columns:repeat(3, minmax(0,1fr)); gap:8px; }
  .counts .tile { flex-direction:column; align-items:center; gap:0; padding:8px; text-align:center; }
  .counts b { font-size:20px; font-weight:500; line-height:1.3; }
  .counts span { font-size:13px; color:var(--secondary-text-color); }
  .row { align-items:center; padding:10px; }
  .row .grow { flex:1; min-width:0; display:flex; flex-direction:column; gap:3px; }
  .row .nm { font-size:14px; }
  .why { display:flex; flex-wrap:wrap; gap:4px; }
  .why .chip.trunc { display:block; max-width:100%; min-width:0; overflow:hidden; text-overflow:ellipsis; }
  .open { justify-content:center; width:100%; }
  .empty { font-size:13px; color:var(--secondary-text-color); text-align:center; padding:4px 0; }
  .err { font-size:13px; color:var(--error-color, #c53030); }
`;

export class StarterCard extends HTMLElement {
  static getStubConfig() {
    return {};
  }

  static getConfigElement() {
    return document.createElement('starter-card-editor');
  }

  setConfig(config) {
    this._config = Object.assign({}, STARTER_DEFAULTS, config || {});
    this._key = null;
    if (this._hass) this._render();
  }

  getCardSize() {
    return 5;
  }

  getGridOptions() {
    return { columns: 12, min_columns: 6, rows: 'auto' };
  }

  set hass(hass) {
    this._hass = hass;
    var s = starterSensors(hass);
    this._followJob(s);
    var key = [s.recommended, s.news, hass?.themes?.darkMode, hass?.locale?.language, hass?.user?.is_admin].map((x) => (x?.last_updated) || x);
    if (this._key && key.every((k, i) => k === this._key[i])) return;
    this._key = key;
    this._render();
  }

  // Projects being installed now: the installation under way (any card or the panel started it), and the one this
  // card just asked for, until the Marketplace job shows it.
  _busy(s) {
    var job = s.recommended?.attributes?.installing || [];
    return this._installing && !job.includes(this._installing) ? [...job, this._installing] : job;
  }

  // The button this card pressed stays busy while the job lists its project, and goes once the job is past it.
  _followJob(s) {
    if (!this._installing) return;
    var job = s.recommended?.attributes?.installing || [];
    if (job.includes(this._installing)) this._jobSeen = true;
    else if (this._jobSeen) this._clearInstalling();
  }

  _clearInstalling() {
    clearTimeout(this._installTimer);
    this._installing = null;
    this._jobSeen = false;
  }

  connectedCallback() {
    if (this._hass && !this._root) this._render();
  }

  disconnectedCallback() {
    this._clearInstalling();
  }

  _night() {
    var theme = this._config?.illustration_theme;
    if (theme === 'day') return false;
    if (theme === 'night') return true;
    return Boolean(this._hass?.themes?.darkMode);
  }

  // Header of the card: the scene (or the icon pastille), the title, a line, the status pill, and `extra` (the mini
  // card's expand button).
  _header(t, s, extra) {
    var c = this._config;
    var rec = Number(s.recommended?.state) || 0;
    var a = s.recommended?.attributes || {};
    var areas = a.summary?.areas;
    var locale = starterLocale(this._hass, c);
    var line = this._subtitle(t, a, areas, locale);
    var pill = rec
      ? `<span class="pill" style="--s:#2563eb" role="status"><i></i>${starterEsc(starterPlural(t, 'pill_to_install', rec, locale))}</span>`
      : `<span class="pill" style="--s:var(--success-color, #2f8a4c)" role="status"><i></i>${starterEsc(t.pill_all_set)}</span>`;
    var title = starterEsc(c.title || t.title);
    var row = `<span class="hd-ic">${STARTER_ICON}</span><div class="titles"><div class="t1">${title}</div><div class="sub">${starterEsc(line)}</div></div>${pill}${extra || ''}`;
    if (c.illustration === false) return `<div class="plain">${row}</div>`;
    var busy = this._busy(s).length > 0;
    return `<div class="illus">${starterScene(this._night(), busy ? 'busy' : rec ? 'idle' : 'done')}<div class="illus-row">${row}</div></div>`;
  }

  _subtitle(t, a, areas, locale) {
    var parts = [];
    var ago = starterAgo(this._hass, a.scanned_at, this._config);
    if (ago) parts.push(starterFormat(t.scanned, { when: ago }));
    if (Number.isFinite(areas)) parts.push(starterPlural(t, 'areas', areas, locale));
    return parts.join(' · ');
  }

  _body(t, s) {
    var c = this._config;
    var _locale = starterLocale(this._hass, c);
    var a = s.recommended?.attributes || {};
    var rec = Number(s.recommended?.state) || 0;
    var news = Number(s.news?.state) || 0;
    var admin = Boolean(this._hass?.user?.is_admin);
    var counts = `<div class="counts">
      <div class="tile"><b>${rec}</b><span>${starterEsc(t.count_recommended)}</span></div>
      <div class="tile"><b>${Number(a.installed) || 0}</b><span>${starterEsc(t.count_installed)}</span></div>
      <div class="tile"><b>${news}</b><span>${starterEsc(t.count_news)}</span></div></div>`;
    var max = Math.max(1, Math.min(10, Number(c.max_items) || STARTER_DEFAULTS.max_items));
    var job = this._busy(s);
    var rows = (a.projects || []).slice(0, max).map((p) => {
      var why = (p.reasons || []).map((r) => `<span class="chip flat trunc" title="${starterEsc(r)}">${starterEsc(r)}</span>`).join('');
      var busy = job.includes(p.slug);
      var btn = admin
        ? `<button class="btn" data-install="${starterEsc(p.slug)}" ${job.length ? 'disabled' : ''}>${starterSvg(busy ? 'progressDownload' : 'download', 16)}${starterEsc(busy ? t.installing : t.install)}</button>`
        : '';
      return `<div class="tile row">${starterProjectIcon(p.icon, p.accent, 32)}<div class="grow"><span class="nm">${starterEsc(p.title)}</span><div class="why">${why}</div></div>${btn}</div>`;
    });
    var list = rows.length ? rows.join('') : `<div class="empty">${starterEsc(rec ? '' : t.card_all_set)}</div>`;
    var err = this._error ? `<div class="err" role="alert">${starterEsc(this._error)}</div>` : '';
    var open = admin ? `<button class="btn open" data-open>${starterEsc(t.open_starter)}${starterSvg('arrowRight', 18)}</button>` : '';
    if (!s.recommended) return `<div class="body"><div class="empty">${starterEsc(t.not_set_up)}</div></div>`;
    return `<div class="body">${counts}${list}${err}${open}</div>`;
  }

  _content(t, s) {
    return this._header(t, s) + this._body(t, s);
  }

  _render() {
    if (!this._config || !this._hass) return;
    if (!this._root) {
      this._root = this.attachShadow({ mode: 'open' });
      this._root.addEventListener('click', (ev) => this._click(ev));
    }
    var t = starterT(this._hass, this._config);
    if (!starterLangReady(this._hass, this._config)) setTimeout(() => this._render(), 300);
    var s = starterSensors(this._hass);
    // The same <ha-card> from one draw to the next: a new one stays empty until its own first render, a moment later,
    // and another card measuring the page meanwhile would move its scroll position.
    var card = this._root.querySelector?.('ha-card');
    if (card) card.innerHTML = this._content(t, s);
    else this._root.innerHTML = `<style>${STARTER_CARD_CSS}${this._css ? this._css() : ''}</style><ha-card>${this._content(t, s)}</ha-card>`;
  }

  _click(ev) {
    var install = ev.target.closest?.('[data-install]');
    if (install && !this._installing && !this._busy(starterSensors(this._hass)).length) {
      this._install(install.dataset.install);
      return;
    }
    if (ev.target.closest?.('[data-open]')) {
      window.history.pushState(null, '', '/starter');
      window.dispatchEvent(new CustomEvent('location-changed', { detail: { replace: false } }));
    }
  }

  _install(slug) {
    this._installing = slug;
    this._jobSeen = false;
    this._error = '';
    this._render();
    // A job too quick to be seen in the sensor: the button comes back after a while all the same
    this._installTimer = setTimeout(() => {
      if (this._jobSeen) return;
      this._clearInstalling();
      this._render();
    }, 30000);
    this._hass.callWS({ type: 'starter/install', slugs: [slug] }).catch((err) =>
      starterErrorText(this._hass, err).then((text) => {
        this._error = text;
        this._clearInstalling();
        this._render();
      }),
    );
  }
}
