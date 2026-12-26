// ── Recommendations: the filing cabinet, the cards in its drawers, the box to install ──
import { STARTER_ROOMS, starterRoomArt, starterRoomType } from "./rooms.js";
import { starterFound, starterTablet } from "./tablet.js";

// Where to look in the 1168 px scene of each category, and its sky
const STARTER_DRAWER_FOCUS = { climate: 1000, energy: 842, home: 850, outdoor: 976, security: 928, appliances: 836, network: 1000, servers: 869, car: 945, everyday: 760, family: 800, maintenance: 700, themes: 880 };
const STARTER_DRAWER_WALLS = { appliances: ['#ddd3f7', '#352c5c'], network: ['#d6d4f6', '#2a2a5a'], servers: ['#d5dae1', '#2a3342'], everyday: ['#f6e3cf', '#4a3830'], family: ['#fbe0e6', '#4a2f40'], maintenance: ['#dfe7ee', '#2c3950'], themes: ['#e6defa', '#3a2f66'] };
const starterDrawerSky = (id, night) => STARTER_DRAWER_WALLS[id]?.[night ? 1 : 0] || (night ? 'linear-gradient(#14224a, #2a3d78)' : 'linear-gradient(#8fcbfb, #d8efff)');

/** One drawer per category. `open`: the one pulled out; `go`: the drawers of the Analysis tab open the Recommendations. */
export function starterDrawers(panel, groups, { open = null, go = false } = {}) {
  if (!groups.length) return '';
  const S = window.Starter;
  const night = Boolean(panel._hass?.themes?.darkMode);
  const drawers = groups
    .map((g) => {
      const files = Array.from({ length: Math.min(6, g.list.length * 2) }, (_, i) => `<i style="--c:${S.esc(g.list[i % g.list.length].accent)}"></i>`).join('');
      const focus = STARTER_DRAWER_FOCUS[g.id];
      const scene = focus ? `<img loading="lazy" src="${S.art(`scene-${g.id}`, night)}" alt="" style="left:calc(50% - ${Math.round(focus * 0.8)}px)">` : S.projectIcon(g.icon, S.accent, 44);
      return `<div class="drw ${open === g.id ? 'open' : ''}"><span class="ins" aria-hidden="true">${files}</span><button data-drawer="${S.esc(g.id)}" ${go ? 'data-go="1"' : `aria-expanded="${open === g.id}"`}>
        <span class="pc" style="background:${starterDrawerSky(g.id, night)}">${scene}</span><span class="lb">${S.esc(g.label)}<small>${g.list.length}</small></span><span class="pull"></span></button></div>`;
    })
    .join('');
  return `<div class="wood">${drawers}</div>`;
}

/** A project as an index card: its kind on the tab, its screenshot, why it is there, what can be done. */
export function starterFiche(panel, t, p, wide) {
  const S = window.Starter;
  const d = panel._data;
  const s = d.status?.[p.slug];
  const fit = d.fits?.[p.slug] || {};
  const sel = panel._sel?.has(p.slug) && s !== 'installed';
  const areas = Object.fromEntries((d.areas || []).map((a) => [a.id, a.name]));
  const why = [
    ...(fit.reasons || []).map((r) => `<span class="ok chip flat trunc" title="${S.esc(r)}">${S.esc(r)}</span>`),
    ...panel._areasOf(p.slug).slice(0, 2).map((a) => (areas[a] ? `<span class="chip mut">${S.esc(areas[a])}</span>` : '')),
  ];
  if (p.kind === 'integration' && s !== 'installed') why.push(`<span class="chip warn">${S.svg('restart', 14)}${S.esc(t.restart_short)}</span>`);
  if (s === 'other') why.push(`<span class="chip mut">${S.esc(t.st_other)}</span>`);
  if (s === 'optional') why.push(`<span class="chip warn">${S.esc(t.st_optional)}</span>`);
  if (fit.country_mismatch) why.push(`<span class="chip mut">${S.esc(t.country_only)}</span>`);
  const isNew = (d.news?.projects || []).includes(p.slug);
  const shot = panel._thumb(t, p);
  return `<article class="fi ${sel ? 'on' : ''} ${s === 'hidden' ? 'hiddenp' : ''}" style="--c:${S.esc(p.accent)}"><div class="tb"><ha-icon icon="${S.esc(p.icon)}"></ha-icon>${S.esc(S.kind(t, p))}</div>
    <div class="pp">${shot ? `<div class="pv">${shot}</div>` : ''}<h3>${S.esc(p.title)}${isNew ? `<span class="chip new">${S.esc(t.new)}</span>` : ''}</h3>
      ${wide || s === 'other' || !shot || !(fit.reasons || []).length ? `<p class="tagline">${S.esc(p.tagline)}</p>` : ''}
      <div class="why">${why.join('')}</div><div class="ft">${panel._choice(t, p)}<span class="grow"></span>${panel._hideBtn(t, p)}${panel._infoBtn(t, p)}</div></div></article>`;
}

/** « N selected of M » and the three-state box of a whole drawer or room. */
function starterGroupTail(panel, t, g, whole) {
  const S = window.Starter;
  const st = panel._data.status || {};
  if (g.list.every((p) => st[p.slug] === 'installed')) return `<span class="ok-line">${S.svg('checkCircle')}${S.esc(t.all_set)}</span>`;
  const pool = panel._selectable(g.list);
  const n = pool.filter((slug) => panel._sel?.has(slug)).length;
  return `<span class="n">${S.esc(S.format(t.sel_of, { n, total: pool.length }))}</span>${panel._groupBox(t, g.label, pool, whole)}`;
}

/** By category: the cabinet, then the cards of each drawer, the open one first. */
export function starterCabinet(panel, t, groups, wide) {
  const S = window.Starter;
  const open = groups.find((g) => g.id === panel._drawer);
  const first = open ? [open, ...groups.filter((g) => g !== open)] : groups;
  const sections = first
    .map((g) => `<section class="n${Math.min(3, g.list.length)}"><div class="gh"><h2>${S.esc(g.label)}</h2>${g.list.length > 1 ? starterGroupTail(panel, t, g, t.whole_drawer) : ''}</div><div class="fiches">${g.list.map((p) => starterFiche(panel, t, p, wide)).join('')}</div></section>`)
    .join('');
  return { cabinet: starterDrawers(panel, groups, { open: open?.id }), sections: `<div class="files">${sections}</div>` };
}

// Rooms drawn before the strip that names the others, projects of a room before « Show N more »
const STARTER_FLOORS_SHOWN = 4;
const STARTER_FLOOR_PROJECTS = 3;

/** By room: each one with its projects on the wall, as tablets big enough to be read. */
export function starterFloors(panel, t, groups) {
  const S = window.Starter;
  const night = Boolean(panel._hass?.themes?.darkMode);
  const chosen = panel._data.options?.room_types;
  const shown = panel._allFloors || panel._q.trim() ? groups : groups.slice(0, STARTER_FLOORS_SHOWN);
  const rest = groups.slice(shown.length);
  const floors = shown
    .map((g) => {
      const area = (panel._data.areas || []).find((a) => a.id === g.id);
      const { type } = area ? starterRoomType(area, chosen) : { type: 'attic' };
      const all = panel._opened?.has(g.id) || g.list.length <= STARTER_FLOOR_PROJECTS;
      const list = all ? g.list : g.list.slice(0, STARTER_FLOOR_PROJECTS);
      const cards = list
        .map((p) => `<div class="big">${starterTablet(panel, t, p, 'lg')}<div class="nb"><span>${S.esc(p.title)}</span></div><div class="act">${panel._data.installed?.[p.slug]?.update ? panel._choice(t, p) : ''}${panel._hideBtn(t, p)}${panel._infoBtn(t, p)}</div></div>`)
        .join('');
      const more = all ? '' : `<button class="txt" data-more="${S.esc(g.id)}">+ ${S.esc(panel._plural('projects', g.list.length - list.length))}</button>`;
      return `<section class="cell floor w-${STARTER_ROOMS[type].wall}" data-floor="${S.esc(g.id)}">${starterRoomArt(type, night, 868)}<div class="in"><div class="who"><h2 class="rn">${S.esc(g.label)}</h2><p>${S.esc(panel._plural('projects', g.list.length))}</p>${starterFound(area?.found)}<div class="tail">${starterGroupTail(panel, t, g, t.whole_room)}</div>${more}</div><div class="bigs">${cards}</div></div></section>`;
    })
    .join('');
  const strip = rest.length
    ? `<button class="rest" data-floors="1">${S.svg('chevronDown', 24)}<span>${S.esc(rest.map((g) => `${g.label} (${g.list.length})`).join(' · '))}</span></button>`
    : '';
  return `<div class="floors">${floors}${strip}</div>`;
}

/** The moving box the selected projects go in, their cards sticking out of it. */
export function starterBoxArt(projects) {
  const S = window.Starter;
  const cards = projects
    .slice(0, 4)
    .map((p, i) => `<g transform="translate(${38 + i * 27} ${[18, 10, 12, 20][i]}) rotate(${[-7, -2, 5, 11][i]} 14 40)"><rect width="30" height="56" rx="5" fill="${S.esc(p.accent)}" stroke="#fff" stroke-width="2"/><path d="M7 12h16M7 19h16M7 26h10" stroke="#fff" stroke-width="3" stroke-linecap="round"/></g>`)
    .join('');
  return `<svg class="boxart" viewBox="0 0 180 150" aria-hidden="true"><ellipse cx="90" cy="143" rx="84" ry="6" fill="#000" opacity=".22"/><path d="M22 62h136v20H22z" fill="#7d5628"/><path d="M22 62L34 42h112l12 20z" fill="#c99a5b"/>${cards}<path d="M22 62h136v78a3 3 0 0 1 -3 3H25a3 3 0 0 1 -3 -3z" fill="#d6a564"/><path d="M140 62h18v78a3 3 0 0 1 -3 3h-15z" fill="#000" opacity=".08"/><path d="M22 62L2 84l8 5l22 -20zM158 62l20 22l-8 5l-22 -20z" fill="#e3b577"/><path d="M22 64h136" stroke="#a87436" stroke-width="3"/><path d="M30 76v58M151 74v62" stroke="#c08c49" stroke-dasharray="3 6"/><circle cx="90" cy="105" r="21" fill="#2563eb"/><path d="M78 106l12 -12l12 12M82 104v11h16v-11" stroke="#fff" stroke-width="3" fill="none" stroke-linejoin="round" stroke-linecap="round"/></svg>`;
}
