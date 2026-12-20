// ── helpers (shared with the panel through window.Starter) ─────────────────────
import { STARTER_CARD_VERSION } from "./card-picker.js";
import { STARTER_ACCENT, STARTER_ICON } from "./header-icon.js";
import { STARTER_PATHS } from "./icons.js";
import { StarterI18n } from "./i18n/strings.js";

export function starterEsc(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
}

export function starterFormat(text, values) {
  return String(text || '').replace(/\{(\w+)\}/g, (m, k) => (values && values[k] != null ? values[k] : m));
}

// The card's `language` option wins over the Home Assistant language; a full code the card knows (sr-Latn) is
// kept, else its base (fr-FR gives fr), else English.
export function starterLang(hass, config) {
  var lang = String(config?.language || (hass && (hass.locale?.language || hass.language)) || navigator.language || 'en');
  if (StarterI18n[lang]) return lang;
  lang = lang.split('-')[0];
  return StarterI18n[lang] ? lang : 'en';
}

// Locale for Intl: plain "pt" is European Portuguese in Home Assistant but Brazilian in Intl.
export function starterLocale(hass, config) {
  var lang = starterLang(hass, config);
  var full = String(config?.language || (hass && (hass.locale?.language || hass.language)) || '');
  var sameScript = /-Latn\b/i.test(full) === /-Latn\b/i.test(lang);
  var locale = full && full.split('-')[0] === lang.split('-')[0] && sameScript ? full : lang;
  return locale === 'pt' ? 'pt-PT' : locale;
}

// English key by key until the language file is loaded (the split leaves `{}` in its place).
export function starterT(hass, config) {
  return Object.assign({}, StarterI18n.en, StarterI18n[starterLang(hass, config)]);
}

// False while the release's language file is still on its way (its table is still empty).
export function starterLangReady(hass, config) {
  var lang = starterLang(hass, config);
  return lang === 'en' || Object.keys(StarterI18n[lang] || {}).length > 0;
}

// A counted text with the language's own plural rule: `key_one`, `key_few`, `key_many`, `key_other` (Serbian,
// Polish, Russian… have several), `{n}` replaced by the count.
export function starterPlural(t, key, n, locale) {
  var rule = 'other';
  try {
    rule = new Intl.PluralRules(locale || 'en').select(n);
  } catch (_e) {
    rule = n === 1 ? 'one' : 'other';
  }
  var text = t[`${key}_${rule}`] ?? t[`${key}_other`] ?? t[key] ?? '';
  return starterFormat(text, { n });
}

// « 2 min ago », in the user's language.
export function starterAgo(hass, iso, config) {
  if (!iso) return '';
  var then = Date.parse(iso);
  if (!Number.isFinite(then)) return '';
  var s = Math.round((then - Date.now()) / 1000);
  var abs = Math.abs(s);
  var [n, unit] = abs < 60 ? [s, 'second'] : abs < 3600 ? [Math.round(s / 60), 'minute'] : abs < 86400 ? [Math.round(s / 3600), 'hour'] : [Math.round(s / 86400), 'day'];
  try {
    return new Intl.RelativeTimeFormat(starterLocale(hass, config), { numeric: 'auto' }).format(n, unit);
  } catch (_e) {
    return '';
  }
}

export function starterDate(hass, day, config) {
  var d = new Date(`${day}T12:00:00Z`);
  if (Number.isNaN(d.getTime())) return day || '';
  try {
    return d.toLocaleDateString(starterLocale(hass, config), { day: 'numeric', month: 'short' });
  } catch (_e) {
    return day;
  }
}

export function starterErrorText(hass, err) {
  var fallback = String(err?.message || err || '').replace(/^Validation error: /, '');
  var key = err?.translation_key || err?.code;
  if (!key || typeof hass?.loadBackendTranslation !== 'function') return Promise.resolve(fallback);
  return Promise.resolve(hass.loadBackendTranslation('exceptions', 'starter'))
    .then((localize) => (localize || hass.localize)(`component.starter.exceptions.${key}.message`, err.translation_placeholders || {}) || fallback)
    .catch(() => fallback);
}

// An inline MDI icon of the UI.
export function starterSvg(name, size) {
  var px = size || 20;
  return `<svg viewBox="0 0 24 24" width="${px}" height="${px}" aria-hidden="true"><path fill="currentColor" d="${STARTER_PATHS[name] || ''}"/></svg>`;
}

// A project's own icon (an mdi: name of the catalogue), drawn by Home Assistant's <ha-icon>.
export function starterProjectIcon(icon, accent, size) {
  var px = size || 40;
  var c = /^#[0-9a-f]{6}$/i.test(accent || '') ? accent : STARTER_ACCENT;
  var name = /^mdi:[a-z0-9-]+$/.test(icon || '') ? icon : 'mdi:puzzle';
  return `<span class="pa" style="width:${px}px;height:${px}px;--c:${c}"><ha-icon icon="${name}" style="--mdc-icon-size:${Math.round(px * 0.55)}px"></ha-icon></span>`;
}

export function starterKind(t, project) {
  if (project.kind === 'theme') return t.kind_theme;
  if (project.kind === 'integration') return project.panel ? t.kind_panel : project.with_card ? t.kind_integration_card : t.kind_integration;
  return t.kind_card;
}

// The Marketplace's « Add from link » for a project, on the user's own instance (my.home-assistant.io).
export function starterMarketplaceUrl(project) {
  var category = project.kind === 'integration' ? 'integration' : project.kind === 'theme' ? 'theme' : 'plugin';
  return `https://my.home-assistant.io/redirect/marketplace_repository/?owner=juju35&repository=${encodeURIComponent(project.slug)}&category=${category}`;
}

export function starterSiteUrl(project) {
  return `https://juju35.github.io/homeassistant-projects/projects/${encodeURIComponent(project.slug)}/`;
}

// Starter's sensors, found by their attributes (and their platform when the registry is loaded).
export function starterSensors(hass) {
  var out = { recommended: null, news: null, updates: null };
  var states = hass?.states || {};
  for (var id in states) {
    if (id.indexOf('sensor.') !== 0) continue;
    if (hass.entities?.[id] && hass.entities[id].platform !== 'starter') continue;
    var a = states[id]?.attributes || {};
    if ('summary' in a && 'projects' in a && 'installed' in a) out.recommended = states[id];
    else if ('since' in a && 'features' in a) out.news = states[id];
    else if ('projects' in a && Object.keys(a).filter((k) => !['friendly_name', 'icon', 'unit_of_measurement', 'state_class'].includes(k)).length === 1) out.updates = states[id];
  }
  return out;
}

// The 90 px scene of the headers (cards and panel): a sky tinted by the accent, the sun (stars at night), hills, a
// house that the rocket takes off from, sparkles, and the ground bar. `state`: idle | busy (install running: the
// rocket climbs) | done (everything installed: no smoke, the sparkles glow). Two layers: the sky, hills and ground
// stretch to any width, the drawing keeps its proportions on the right, so a wide panel never crops the house.
export function starterScene(night, state) {
  var a = STARTER_ACCENT;
  var sky = night ? '#121a26' : '#fff';
  var tint = night ? 18 : 12;
  var busy = state === 'busy';
  return `<svg class="scene" viewBox="0 0 400 90" preserveAspectRatio="none" aria-hidden="true">
    <rect width="400" height="90" style="fill:color-mix(in srgb, ${a} ${tint}%, ${sky})"></rect>
    <path d="M0 78 Q60 56 130 70 T260 64 T400 72 V90 H0Z" style="fill:color-mix(in srgb, ${a} 22%, ${sky})"></path>
    <rect y="84" width="400" height="6" style="fill:color-mix(in srgb, ${a} 62%, ${sky})"></rect>
  </svg><svg class="scene art${busy ? ' busy' : ''}" viewBox="0 0 400 90" preserveAspectRatio="xMaxYMax meet" aria-hidden="true">
    ${night ? '<g fill="#fff" opacity=".8"><circle cx="40" cy="18" r="1"/><circle cx="120" cy="30" r="1.2"/><circle cx="210" cy="14" r="1"/><circle cx="300" cy="24" r="1.1"/><circle cx="360" cy="10" r=".9"/></g><circle cx="372" cy="22" r="9" fill="#e6ecf5"/>' : '<circle cx="372" cy="24" r="11" fill="#f5b83d"/>'}
    <g style="fill:color-mix(in srgb, ${a} 42%, transparent)"><path d="M268 84 V58 L294 38 L320 58 V84Z"></path><rect x="286" y="66" width="14" height="18" fill="${night ? '#f5d76e' : '#fff'}" opacity="${night ? '.9' : '.7'}"></rect><path d="M330 84 V66 L346 54 L362 66 V84Z"></path></g>
    <g class="rocket"><g transform="translate(222 22) rotate(45 9 9)"><path fill="${a}" d="M12 2.5C15.5 4 17 8.5 16 13L18 16V18L15 17H9L6 18V16L8 13C7 8.5 8.5 4 12 2.5Z"></path><circle cx="12" cy="8.5" r="1.6" fill="#fff"></circle></g>${state === 'done' ? '' : `<path class="smoke" d="M226 44 q-10 10 -22 12 q-8 6 -18 6" fill="none" stroke="color-mix(in srgb, ${a} 35%, transparent)" stroke-width="3" stroke-linecap="round"></path>`}</g>
    <g fill="${a}" class="sparks"${state === 'done' ? ' opacity="1"' : ' opacity=".75"'}><path d="M180 26 l2.5 6 6 2.5 -6 2.5 -2.5 6 -2.5 -6 -6 -2.5 6 -2.5z"></path><path d="M250 54 l1.6 4 4 1.6 -4 1.6 -1.6 4 -1.6 -4 -4 -1.6 4 -1.6z"></path><path d="M160 52 l1.4 3.4 3.4 1.4 -3.4 1.4 -1.4 3.4 -1.4 -3.4 -3.4 -1.4 3.4 -1.4z"></path></g>
  </svg>`;
}

// Charter styles shared by the cards and the panel: tinted pastilles, calm tiles, outlined buttons (never filled),
// chips, status pill, the illustrated header.
export var STARTER_BASE_CSS = `
  .pa { border-radius:50%; display:grid; place-items:center; flex:none; color:var(--c); background:color-mix(in srgb, var(--c) 16%, transparent); }
  .pa svg { width:55%; height:55%; }
  .tile { display:flex; gap:12px; align-items:flex-start; padding:12px; border-radius:10px; background:var(--secondary-background-color, #f4f5f7); min-width:0; }
  .tile.sel { outline:2px solid ${STARTER_ACCENT}; outline-offset:-2px; }
  .btn { all:unset; box-sizing:border-box; cursor:pointer; display:inline-flex; align-items:center; justify-content:center; gap:6px; min-height:36px; padding:6px 14px;
         border-radius:18px; font:500 13px/1.2 var(--paper-font-body1_-_font-family, inherit); color:var(--primary-text-color);
         border:1px solid color-mix(in srgb, var(--primary-text-color) 18%, transparent); background:transparent; white-space:nowrap; }
  .btn:hover { background:color-mix(in srgb, ${STARTER_ACCENT} 8%, transparent); }
  .btn:focus-visible, .rb:focus-visible { outline:2px solid ${STARTER_ACCENT}; outline-offset:2px; }
  .btn.acc { color:color-mix(in srgb, ${STARTER_ACCENT}, var(--primary-text-color) 30%); border-color:${STARTER_ACCENT}; }
  .btn[disabled] { opacity:.55; cursor:default; }
  .btn svg { width:18px; height:18px; color:${STARTER_ACCENT}; }
  .rb { all:unset; box-sizing:border-box; cursor:pointer; width:40px; height:40px; flex:none; border-radius:50%; display:grid; place-items:center; color:var(--primary-text-color);
        border:1px solid color-mix(in srgb, var(--primary-text-color) 18%, transparent); background:color-mix(in srgb, var(--card-background-color, #fff) 55%, transparent); }
  .rb.flat { border:none; background:transparent; width:36px; height:36px; }
  .rb:hover { background:color-mix(in srgb, ${STARTER_ACCENT} 8%, transparent); }
  .rb svg { width:20px; height:20px; }
  .chip { --c:var(--secondary-text-color); display:inline-flex; align-items:center; gap:4px; padding:2px 10px; border-radius:12px; font-size:12px; font-weight:500; line-height:18px;
          white-space:nowrap; color:color-mix(in srgb, var(--c), var(--primary-text-color) 35%); background:color-mix(in srgb, var(--c) 15%, transparent); }
  .chip svg { width:14px; height:14px; }
  .chip.ok { --c:var(--success-color, #2f8a4c); } .chip.rec { --c:#2563eb; } .chip.warn { --c:var(--warning-color, #b7791f); }
  .chip.new { --c:#7c3aed; } .chip.flat { color:var(--primary-text-color); background:var(--card-background-color, #fff); border:1px solid var(--divider-color, #e1e4e8); }
  .chip.mut { color:var(--secondary-text-color); background:var(--secondary-background-color, #f4f5f7); }
  .pill { display:inline-flex; align-items:center; gap:6px; padding:4px 10px; border-radius:999px; font-size:12px; font-weight:600; white-space:nowrap;
          color:color-mix(in srgb, var(--s), var(--primary-text-color) 30%); background:color-mix(in srgb, var(--card-background-color, #fff) 75%, transparent); }
  .pill i { width:8px; height:8px; border-radius:50%; background:var(--s); flex:none; }
  .illus { position:relative; height:90px; overflow:hidden; }
  .illus .scene { position:absolute; inset:0; width:100%; height:100%; }
  /* The drawing fades out under the title, so the text stays readable on a narrow card. */
  .illus .scene.art { -webkit-mask-image:linear-gradient(90deg, transparent 15%, #000 60%); mask-image:linear-gradient(90deg, transparent 15%, #000 60%); }
  .illus .scene.busy .rocket { animation:starter-climb 2.4s ease-in-out infinite; }
  @keyframes starter-climb { 0%,100% { transform:translate(0,0); } 50% { transform:translate(6px,-6px); } }
  @media (prefers-reduced-motion: reduce) { .illus .scene.busy .rocket { animation:none; } }
  .illus-row { position:relative; height:84px; padding:0 16px; display:flex; align-items:center; gap:12px; }
  .illus-row .titles { flex:1; min-width:0; }
  .nm { font-size:15px; font-weight:500; line-height:1.25; }
  .t1 { font-size:16px; font-weight:500; line-height:1.25; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
  .sub { font-size:13px; line-height:1.35; color:var(--secondary-text-color); }
  .mut { color:var(--secondary-text-color); }
  .kind { font-size:13px; font-weight:500; color:color-mix(in srgb, var(--c), var(--primary-text-color) 40%); }
`;

window.Starter = {
  version: STARTER_CARD_VERSION,
  accent: STARTER_ACCENT,
  icon: STARTER_ICON,
  i18n: StarterI18n,
  esc: starterEsc,
  format: starterFormat,
  lang: starterLang,
  locale: starterLocale,
  t: starterT,
  langReady: starterLangReady,
  plural: starterPlural,
  ago: starterAgo,
  date: starterDate,
  errorText: starterErrorText,
  svg: starterSvg,
  projectIcon: starterProjectIcon,
  kind: starterKind,
  marketplaceUrl: starterMarketplaceUrl,
  siteUrl: starterSiteUrl,
  sensors: starterSensors,
  scene: starterScene,
  css: STARTER_BASE_CSS,
};
