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

// The 90 px scene of the headers (cards and panel), in two layers. Behind, stretched to any width: the sky tinted by the
// accent, stars at night, two rows of hills and the ground bar. In front, at its own proportions on the right: a small
// village, the launch pad by the house with the rocket on it, the projects as a small constellation the rocket's path
// heads to, and the sun (the moon at night). `state`: idle | busy (an installation runs: the rocket lifts off and
// comes back, the smoke puffs) | done (everything is installed: the rocket has flown to the projects, the pad is empty).
var STARTER_SCENE_PROJECTS = [
  [790, 24, 'floorLamp', '#f59f00'],
  [850, 14, 'radiator', '#ef6c00'],
  [905, 30, 'cctv', '#ed5f68'],
  [960, 16, 'robotVacuum', '#ea0029'],
];
var STARTER_ROCKET = '<path d="M12 2.5C15.5 4 17 8.5 16 13L18 16V18L15 17H9L6 18V16L8 13C7 8.5 8.5 4 12 2.5Z"></path><circle cx="12" cy="8.5" r="1.6" fill="#fff"></circle>';

function starterSpark(x, y, r, o) {
  return `<path opacity="${o}" d="M${x} ${y - r}l${r * 0.28} ${r * 0.72} ${r * 0.72} ${r * 0.28} -${r * 0.72} ${r * 0.28} -${r * 0.28} ${r * 0.72} -${r * 0.28} -${r * 0.72} -${r * 0.72} -${r * 0.28} ${r * 0.72} -${r * 0.28}z"></path>`;
}

function starterHouse(x, base, w, h, fill, win) {
  var r = w / 2;
  return `<path style="fill:${fill}" d="M${x} ${base}V${base - h}L${x + r} ${base - h - r * 0.8}L${x + w} ${base - h}V${base}Z"></path><rect x="${x + w * 0.38}" y="${base - h * 0.55}" width="${w * 0.24}" height="${h * 0.55}" rx="1" fill="${win}"></rect>`;
}

export function starterScene(night, state) {
  var a = STARTER_ACCENT;
  var base = night ? '#121a26' : '#fff';
  var tone = (p) => `color-mix(in srgb, ${a} ${p}%, ${base})`;
  var near = tone(night ? 62 : 52);
  var win = night ? '#f5d76e' : '#fff';
  var done = state === 'done';
  // Stars keep round at any width: their own layer, cropped rather than stretched
  var stars = night
    ? `<svg class="scene" viewBox="0 0 1280 90" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><g fill="#fff" opacity=".7">${[[260, 20, 0.8], [420, 14, 1], [520, 30, 0.8], [610, 12, 1.1], [700, 26, 0.9], [830, 10, 1], [940, 22, 0.8], [1010, 14, 1.2], [1120, 30, 0.9], [1200, 12, 1], [120, 28, 0.9], [340, 8, 0.8]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"></circle>`).join('')}</g></svg>`
    : '';
  var back = `<svg class="scene" viewBox="0 0 400 90" preserveAspectRatio="none" aria-hidden="true">
    <defs><linearGradient id="starter-sky" x1="0" x2="0" y1="0" y2="1"><stop offset="0" style="stop-color:${tone(night ? 6 : 2)}"></stop><stop offset="1" style="stop-color:${tone(night ? 16 : 10)}"></stop></linearGradient></defs>
    <rect width="400" height="90" fill="url(#starter-sky)"></rect>
    <path style="fill:${tone(night ? 30 : 20)}" d="M0 70C36 54 68 66 108 58S176 46 220 60 288 50 332 56 380 48 400 54V90H0Z"></path>
    <path style="fill:${tone(night ? 45 : 34)}" d="M0 78C44 66 80 76 124 70S200 62 244 72 312 64 356 70 388 66 400 68V90H0Z"></path>
    <rect y="84" width="400" height="6" style="fill:${tone(62)}"></rect>
  </svg>`;
  var pane = night ? '#1c2633' : '#fff';
  var projects = STARTER_SCENE_PROJECTS.map(([x, y, icon, c]) => {
    var k = 9.6 / 24;
    return `<circle cx="${x}" cy="${y}" r="10.5" fill="${c}" opacity="${done ? 0.24 : 0.14}"></circle><circle cx="${x}" cy="${y}" r="8" fill="${pane}" style="stroke:color-mix(in srgb, ${c} 50%, ${base})"></circle><path transform="translate(${x - 12 * k} ${y - 12 * k}) scale(${k})" fill="${c}" d="${STARTER_PATHS[icon]}"></path>`;
  }).join('');
  var line = STARTER_SCENE_PROJECTS.map(([x, y]) => `${x},${y}`).join(' ');
  var sky = night
    ? `<g class="sun"><circle cx="1170" cy="22" r="9" fill="#e6ecf5"></circle><circle cx="1175" cy="18" r="8" style="fill:${tone(6)}"></circle></g>`
    : '<g class="sun"><circle cx="1170" cy="24" r="18" fill="#f5b83d" opacity=".18"></circle><circle cx="1170" cy="24" r="11" fill="#f5b83d"></circle><g transform="translate(1170 24) scale(1.1)"><path d="M0 -12v-4M0 12v4M-12 0h-4M12 0h4M-8.5 -8.5l-2.8 -2.8M8.5 -8.5l2.8 -2.8M-8.5 8.5l-2.8 2.8M8.5 8.5l2.8 2.8" fill="none" stroke="#ffb512" stroke-width="2.2" stroke-linecap="round"/><path d="M-7 -3Q-5 -8 1 -8" fill="none" stroke="#fff5bf" stroke-linecap="round" stroke-width="1.5"/></g></g>';
  var gx = 1060;
  var tower = `<g fill="none" style="stroke:${tone(55)}" stroke-width="1.6"><path d="M${gx + 14} 76V36M${gx + 24} 76V36M${gx + 14} 36H${gx + 24}M${gx + 14} 48H${gx + 6}"></path>${[40, 49, 58, 67].map((y) => `<path d="M${gx + 14} ${y}L${gx + 24} ${y + 8}"></path>`).join('')}</g>`;
  // Done: the rocket has reached the projects, tilted towards them
  var rocket = done
    ? `<g fill="${a}" transform="translate(986 6) rotate(-60 12 12) scale(.9)">${STARTER_ROCKET}</g>`
    : `<g class="rocket" fill="${a}" transform="translate(${gx - 14} 34) scale(1.15)">${STARTER_ROCKET}</g>
      <g class="puff" fill="${night ? tone(35) : '#fff'}" opacity="${night ? 0.8 : 0.95}"><ellipse cx="${gx - 1}" cy="76" rx="14" ry="4.5"></ellipse><ellipse cx="${gx - 14}" cy="75" rx="8" ry="4"></ellipse></g>`;
  var art = `<svg class="scene art${state === 'busy' ? ' busy' : ''}" viewBox="740 0 460 90" preserveAspectRatio="xMaxYMax meet" aria-hidden="true">
    <style>.busy .rocket{animation:starter-lift 2.4s ease-in-out infinite;transform-box:fill-box}.busy .puff{animation:starter-puff 2.4s ease-in-out infinite;transform-box:fill-box;transform-origin:center}
      @keyframes starter-lift{0%,100%{translate:0 0}50%{translate:0 -18px}}@keyframes starter-puff{0%,100%{scale:1;opacity:.95}50%{scale:1.35;opacity:.5}}
      @media (prefers-reduced-motion: reduce){.busy .rocket,.busy .puff{animation:none}}</style>
    ${sky}
    <polyline points="${line}" fill="none" style="stroke:${tone(35)}" stroke-width="1" stroke-dasharray="2 3"></polyline>${projects}
    ${starterHouse(1000, 76, 18, 11, near, win)}${starterHouse(1022, 76, 13, 8, near, win)}
    <rect x="1040" y="62" width="2.2" height="14" style="fill:${near}"></rect><circle cx="1041" cy="60" r="6" style="fill:${near}"></circle>
    ${starterHouse(1100, 76, 26, 16, near, win)}${tower}
    <path d="M${gx - 6} 32C${gx - 30} 6 1000 2 968 12" fill="none" style="stroke:${tone(45)}" stroke-width="1.6" stroke-dasharray="1 5" stroke-linecap="round"></path>
    ${rocket}
    <g fill="${a}" class="sparks" opacity="${done ? 1 : 0.75}">${starterSpark(1140, 40, 5, 0.9)}${starterSpark(770, 50, 4, 0.7)}</g>
  </svg>`;
  // The stars stay above the hills (y ≤ 30), so their layer can come after the sky's
  return back + stars + art;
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
  .chip.mut { color:var(--secondary-text-color); background:color-mix(in srgb, var(--secondary-text-color) 14%, transparent); }
  .pill { display:inline-flex; align-items:center; gap:6px; padding:4px 10px; border-radius:999px; font-size:12px; font-weight:600; white-space:nowrap;
          color:color-mix(in srgb, var(--s), var(--primary-text-color) 30%); background:color-mix(in srgb, var(--card-background-color, #fff) 75%, transparent); }
  .pill i { width:8px; height:8px; border-radius:50%; background:var(--s); flex:none; }
  .illus { position:relative; height:90px; overflow:hidden; }
  .illus .scene { position:absolute; inset:0; width:100%; height:100%; }
  /* On a card the drawing takes the right 60 %, at 60 % of its size, and fades out under the title. */
  /* The sun would sit under the status pill: cards go without it */
  .illus .scene.art .sun { display:none; }
  .illus .scene.art { left:auto; width:60%; -webkit-mask-image:linear-gradient(90deg, transparent 0, #000 45%); mask-image:linear-gradient(90deg, transparent 0, #000 45%); }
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
  paths: STARTER_PATHS,
  projectIcon: starterProjectIcon,
  kind: starterKind,
  marketplaceUrl: starterMarketplaceUrl,
  siteUrl: starterSiteUrl,
  sensors: starterSensors,
  scene: starterScene,
  css: STARTER_BASE_CSS,
};
