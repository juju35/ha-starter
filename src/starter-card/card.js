// ── starter-card: what Starter recommends, in a dashboard ──────────────────────────
// A rocket on its launch pad, standing out of the illustrated header beside three counts (to install, installed, new),
// the first recommended projects with their screenshot, why and an Install button (administrators, with the
// Marketplace), and a button to Starter's panel. While projects install the rocket lifts off, with the percentage and
// the steps. Everything comes from Starter's sensors.
import { STARTER_ACCENT, STARTER_ICON } from "./header-icon.js";
import { STARTER_DEFAULTS } from "./i18n-helpers.js";
import {
  STARTER_BASE_CSS,
  starterDarkShot,
  starterErrorText,
  starterEsc,
  starterFormat,
  starterLangReady,
  starterLocale,
  starterPlural,
  starterProjectIcon,
  starterSensors,
  starterSvg,
  starterT,
} from "./helpers.js";
import { starterCardScene } from "./rocket.js";
import { rcMorph } from "./in-place-redraw.js";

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
  /* The rocket: over the header and down beside the counts, on its own proportions; smaller on a narrow card */
  ha-card { position:relative; container:starter-card / inline-size; }
  .illus { position:relative; height:90px; }
  .rk-sky { position:absolute; inset:0 0 10px; overflow:hidden; }
  .rk-sky .stars, .rk-sky .hill { position:absolute; inset:0; width:100%; height:100%; }
  .rk-sky .cl { position:absolute; }
  .rk-sky .c1 { left:44%; top:6px; scale:.8; } .rk-sky .c2 { right:4px; top:14px; scale:.65; }
  .cott { position:absolute; right:168px; bottom:0; }
  .mini-hd .cott { right:26px; }
  .night .cott { filter:brightness(.75); } .night .cott .win { fill:#ffd86b; }
  .rk-grass { position:absolute; inset:80px 0 0; background:repeating-linear-gradient(90deg, #6bb548 0 18px, #5aa53a 18px 36px); }
  .night .rk-grass { filter:brightness(.6); }
  .rk-fade { position:absolute; inset:0 0 10px; background:linear-gradient(90deg, color-mix(in srgb, var(--card-background-color, #fff) 92%, transparent) 32%, transparent 48%); }
  .rk { position:absolute; z-index:2; right:10px; top:4px; width:180px; height:190px; overflow:visible; pointer-events:none; transform-origin:100% 100%; }
  .rk.mini { right:110px; top:0; width:170px; height:80px; }
  .illus-row .pill { background:var(--card-background-color, #fff); box-shadow:0 2px 6px rgba(10,20,50,.25); align-self:flex-start; margin-top:10px; font-size:13px; }
  .illus.full .illus-row { padding-right:176px; }
  .mini-hd .illus-row .rb { width:32px; height:32px; background:var(--card-background-color, #fff); align-self:flex-start; margin:7px -6px 0 -4px; }
  .mini-hd .illus-row .rb svg { width:17px; height:17px; }
  .mini-hd .titles { max-width:42%; }
  .mini-hd .illus-row .pill { margin-inline-start:auto; }
  .beside { padding-right:178px; min-height:74px; margin-bottom:10px; box-sizing:border-box; }
  .counts { display:grid; grid-template-columns:repeat(3, minmax(0,1fr)); gap:8px; }
  .counts .tile { flex-direction:column; align-items:center; justify-content:center; gap:0; padding:8px 4px; min-height:74px; box-sizing:border-box; text-align:center; }
  .counts b { font-size:24px; font-weight:700; line-height:1.2; }
  .counts span { font-size:13px; line-height:1.2; color:var(--secondary-text-color); overflow-wrap:anywhere; }
  .plain + .body .beside { padding-right:0; }
  .row { align-items:center; gap:14px; padding:10px; }
  .row .grow { flex:1; min-width:0; display:flex; flex-direction:column; gap:2px; }
  .row .nm { font-size:16px; font-weight:700; }
  .row .why { font-size:13px; line-height:1.35; color:var(--secondary-text-color); display:-webkit-box; -webkit-line-clamp:2; -webkit-box-orient:vertical; overflow:hidden; }
  .shot { position:relative; flex:none; width:132px; height:74px; overflow:hidden; border-radius:8px; display:grid; place-items:center; background:color-mix(in srgb, var(--c) 14%, var(--card-background-color, #fff)); box-shadow:0 0 0 1px var(--divider-color, #e1e4e8); }
  .shot img { position:absolute; left:0; top:0; width:200px; }
  .row .rb { width:44px; height:44px; color:#2563eb; border-color:#2563eb; background:transparent; }
  .night .row .rb { color:#8fbcff; border-color:#8fbcff; }
  .row .rb[disabled] { opacity:.45; cursor:default; }
  .pct { font-size:34px; font-weight:700; line-height:1.15; }
  .bar { height:10px; margin-top:8px; border-radius:5px; overflow:hidden; background:var(--secondary-background-color, #f1f3f5); }
  .bar > i { display:block; height:100%; background:${STARTER_ACCENT}; }
  .steps { display:flex; flex-direction:column; gap:8px; }
  .step { align-items:center; padding:9px 12px; font-weight:500; }
  .step .nm { flex:1; }
  .step .st { display:inline-flex; align-items:center; gap:5px; font-size:14px; color:var(--secondary-text-color); white-space:nowrap; }
  .step .st.done { color:color-mix(in srgb, var(--success-color, #2f8a4c), var(--primary-text-color) 30%); } .step .st.now { color:color-mix(in srgb, ${STARTER_ACCENT}, var(--primary-text-color) 20%); }
  .step .st svg { width:18px; height:18px; }
  @container starter-card (max-width: 420px) {
    .rk:not(.mini) { scale:.78; } .beside { padding-right:138px; } .illus.full .illus-row { padding-right:132px; } .cott { display:none; }
    .rk.mini { right:84px; } .counts { gap:6px; } .counts b { font-size:20px; } .counts span { font-size:12px; } .shot { width:96px; }
  }
  @container starter-card (max-width: 340px) {
    .illus-row .hd-ic { display:none; } .rk.mini { opacity:.35; }
  }
  .open { justify-content:center; width:100%; }
  .empty { font-size:13px; color:var(--secondary-text-color); text-align:center; padding:4px 0; }
  .err { font-size:13px; color:var(--error-color, #c53030); }
`;

function starterPercent(job) {
  return `${Math.round((100 * job.done) / Math.max(1, job.steps.length))} %`;
}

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

  // The installation under way as the sensor tells it, with the project this card just asked for
  _job(s) {
    var a = s.recommended?.attributes || {};
    var job = a.job;
    if (job?.steps?.length) return job;
    var busy = this._busy(s);
    if (!busy.length) return null;
    var known = Object.fromEntries((a.projects || []).map((p) => [p.slug, p]));
    return { done: 0, steps: busy.map((slug, i) => ({ slug, title: known[slug]?.title || slug, icon: known[slug]?.icon, accent: known[slug]?.accent, state: i ? 'waiting' : 'installing' })) };
  }

  // Header of the card: the sky and the rocket (or the icon pastille alone), the title, a line, the status pill, and
  // `extra` (the mini card's expand button).
  _header(t, s, extra) {
    var c = this._config;
    var rec = Number(s.recommended?.state) || 0;
    var job = this._job(s);
    var tall = this._tall();
    var locale = starterLocale(this._hass, c);
    var blue = this._night() ? '#8fbcff' : '#2563eb';
    var pill = job
      ? tall
        ? [starterFormat(t.n_of, { done: job.done, total: job.steps.length }), blue]
        : [starterPercent(job), blue]
      : rec
        ? [starterPlural(t, 'pill_to_install', rec, locale), blue]
        : [t.pill_all_set, 'var(--success-color, #2f8a4c)'];
    var row = `<span class="hd-ic">${STARTER_ICON}</span><div class="titles"><div class="t1">${starterEsc(c.title || t.title)}</div><div class="sub">${starterEsc(this._subtitle(t, s, job, locale))}</div></div><span class="pill" style="--s:${pill[1]}" role="status">${starterEsc(pill[0])}</span>${extra || ''}`;
    var night = this._night() ? ' night' : '';
    if (c.illustration === false) return `<div class="plain${night}">${row}</div>`;
    return `<div class="illus${night} ${tall ? 'full' : 'mini-hd'}">${starterCardScene(this._night(), job ? 'busy' : rec ? 'idle' : 'done', tall)}<div class="illus-row">${row}</div></div>`;
  }

  // The rocket stands beside the counts: there is a body under the header
  _tall() {
    return true;
  }

  _subtitle(t, s, job, locale) {
    if (job) return this._tall() ? t.installing : starterFormat(t.installing_n, { done: job.done, total: job.steps.length });
    var a = s.recommended?.attributes || {};
    return ['areas', 'devices'].filter((k) => Number.isFinite(a.summary?.[k])).map((k) => starterPlural(t, k, a.summary[k], locale)).join(' · ');
  }

  _body(t, s) {
    var c = this._config;
    if (!s.recommended) return `<div class="body"><div class="empty">${starterEsc(t.not_set_up)}</div></div>`;
    var a = s.recommended.attributes || {};
    var rec = Number(s.recommended.state) || 0;
    var admin = Boolean(this._hass?.user?.is_admin);
    var err = this._error ? `<div class="err" role="alert">${starterEsc(this._error)}</div>` : '';
    var open = admin ? `<button class="btn open" data-open>${starterEsc(t.open_starter)}${starterSvg('arrowRight', 18)}</button>` : '';
    var job = this._job(s);
    var night = this._night() ? ' night' : '';
    if (job) return `<div class="body${night}"><div class="beside"><div class="pct">${starterPercent(job)}</div><div class="bar"><i style="width:${starterPercent(job).replace(' ', '')}"></i></div></div>${this._steps(t, job)}${err}${open}</div>`;
    var counts = [[rec, t.count_to_install], [Number(a.installed) || 0, t.count_installed], [Number(s.news?.state) || 0, t.count_news]]
      .map(([n, label]) => `<div class="tile"><b>${n}</b><span>${starterEsc(label)}</span></div>`)
      .join('');
    var max = Math.max(1, Math.min(10, Number(c.max_items) || STARTER_DEFAULTS.max_items));
    var rows = (a.projects || []).slice(0, max).map((p) => this._row(t, p, admin));
    var list = rows.length ? rows.join('') : `<div class="empty">${starterEsc(rec ? '' : t.card_all_set)}</div>`;
    return `<div class="body${night}"><div class="beside counts">${counts}</div>${list}${err}${open}</div>`;
  }

  // A recommended project: the top of its screenshot (its icon until it loads), its name, why, and Install
  _row(t, p, admin) {
    var why = (p.reasons || []).join(', ');
    var src = this._shot(p);
    var img = src ? `<img src="${starterEsc(src)}" data-shot="${starterEsc(p.image)}" alt="" loading="lazy" decoding="async">` : '';
    var c = /^#[0-9a-f]{6}$/i.test(p.accent || '') ? p.accent : STARTER_ACCENT;
    var btn = admin ? `<button class="rb" data-install="${starterEsc(p.slug)}" aria-label="${starterEsc(`${t.install} · ${p.title}`)}" title="${starterEsc(t.install)}">${starterSvg('download', 22)}</button>` : '';
    return `<div class="tile row"><span class="shot" style="--c:${c}">${starterProjectIcon(p.icon, p.accent, 36)}${img}</span><div class="grow"><span class="nm">${starterEsc(p.title)}</span><span class="why" title="${starterEsc(why)}">${starterEsc(why)}</span></div>${btn}</div>`;
  }

  // The screenshot to show: its dark twin at night, unless it is missing
  _shot(p) {
    var dark = this._night() ? starterDarkShot(p.image) : '';
    if (dark && !this._broken?.has(dark)) return dark;
    return p.image && !this._broken?.has(p.image) ? p.image : '';
  }

  _steps(t, job) {
    var states = { done: ['done', t.done], failed: ['', t.failed], installing: ['now', t.installing], waiting: ['', t.waiting] };
    // A long installation: the last ones done, the current one and the next
    var from = job.steps.length > 6 ? Math.max(0, Math.min(job.done - 2, job.steps.length - 6)) : 0;
    return `<div class="steps">${job.steps
      .slice(from, from + 6)
      .map((p) => {
        var [cls, label] = states[p.state] || states.waiting;
        return `<div class="tile step">${starterProjectIcon(p.icon, p.accent, 34)}<span class="nm">${starterEsc(p.title)}</span><span class="st ${cls}">${p.state === 'done' ? starterSvg('checkCircle', 18) : ''}${starterEsc(label)}</span></div>`;
      })
      .join('')}</div>`;
  }

  _content(t, s) {
    return this._header(t, s) + this._body(t, s);
  }

  _render() {
    if (!this._config || !this._hass) return;
    if (!this._root) {
      this._root = this.attachShadow({ mode: 'open' });
      this._root.addEventListener('click', (ev) => this._click(ev));
      // No dark twin of a screenshot: the light one; no screenshot at all: the project's icon, under it
      this._root.addEventListener?.('error', (ev) => {
        var img = ev.target;
        if (!img?.dataset?.shot) return;
        var src = img.getAttribute('src');
        this._broken = (this._broken || new Set()).add(src);
        if (src === img.dataset.shot) img.remove();
        else img.src = img.dataset.shot;
      }, true);
    }
    var t = starterT(this._hass, this._config);
    if (!starterLangReady(this._hass, this._config)) setTimeout(() => this._render(), 300);
    var s = starterSensors(this._hass);
    // The same <ha-card> from one draw to the next: a new one stays empty until its own first render, a moment later,
    // and another card measuring the page meanwhile would move its scroll position.
    var card = this._root.querySelector?.('ha-card');
    if (card) rcMorph(card, this._content(t, s));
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
