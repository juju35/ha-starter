// ── Analysis: the home, cut open ──
// The house chosen in the settings (house-art.js) with the areas of Home Assistant in it, floor by floor: what was found
// in each and the projects that fit it, hung on its wall as small tablets. What is outside stands on the grass under it,
// the servers and the network are in the basement, then come the drawers of the catalogue (cabinet.js).
import { starterDrawers } from "./cabinet.js";
import { hmHouseSvg } from "./house-art.js";
import { HA_STYLE } from "./house-art-shells.js";
import { STARTER_SITE_WALL, starterSiteHouse } from "./house-juju35.js";
import { STARTER_OUTDOOR, STARTER_ROOMS, starterRoomArt, starterRoomType } from "./rooms.js";
import { starterFound, starterTablet } from "./tablet.js";

export const STARTER_HOUSES = ['juju35', 'country', 'modern', 'apartment', 'chalet', 'coastal', 'cabin'];
// Rooms shown before « N more rooms » is opened
const STARTER_ROOMS_SHOWN = 6;
// One unit of the drawing in pixels, from the width where rooms stand two by two
const STARTER_HOUSE_SCALE = 1.55;
const STARTER_TWO_ROOMS = 820;
const STARTER_BASEMENT = ['network', 'servers'];

const starterHouseCache = new Map();

/** The house in a picture of its own (kept from one drawing of the panel to the next) and where its rooms are. */
export function starterHouse({ style, night, rows, width }) {
  const w = Math.max(560, Math.round(width / STARTER_HOUSE_SCALE / 20) * 20);
  const scale = width / w;
  const side = w < 700 ? 52 : 93;
  const site = style === 'juju35';
  const { wall } = site ? { wall: STARTER_SITE_WALL } : { ...HA_STYLE.chalet, ...HA_STYLE[style] };
  const bw = Math.min(703 + wall * 2, w - side * 2);
  const x0 = Math.round((w - bw) / 2);
  const rh = Math.round((width < STARTER_TWO_ROOMS ? 330 : 392) / Math.min(scale, STARTER_HOUSE_SCALE));
  const key = [style, night, rows.join(''), w, rh].join('|');
  let house = starterHouseCache.get(key);
  if (!house) {
    const floors = rows.map((n) => ({ rooms: Array.from({ length: n }, () => ({ on: night })) }));
    const box = { floors, night, w, x0, x1: x0 + bw, rh };
    const { svg, ...rest } = site ? starterSiteHouse(box) : { sky: night ? '#0c1430' : HA_STYLE[style].air[0], ...hmHouseSvg({ ...box, lived: night, style, u: '' }) };
    const file = svg.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" ');
    house = { ...rest, src: `data:image/svg+xml,${encodeURIComponent(file)}`, left: (x0 / w) * 100, wide: (bw / w) * 100 };
    if (starterHouseCache.size > 40) starterHouseCache.clear();
    starterHouseCache.set(key, house);
  }
  return house;
}

/** The areas with their kind of room, what was found in them and their projects, where the house puts them. */
export function starterHomeRooms(panel) {
  const d = panel._data;
  const chosen = d.options?.room_types || {};
  const levels = new Map((d.floors || []).map((f, i) => [f.id, { ...f, i }]));
  const shown = panel._projects().filter((p) => d.fits?.[p.slug]?.fits && d.status?.[p.slug] !== 'hidden');
  const rooms = (d.areas || []).map((area) => ({
    id: area.id,
    name: area.name,
    found: area.found || [],
    floor: levels.get(area.floor) || null,
    ...starterRoomType(area, chosen),
    list: shown.filter((p) => (d.fits[p.slug].areas || []).includes(area.id)),
  }));
  const alone = shown.filter((p) => !(d.fits[p.slug].areas || []).length);
  const outside = (r) => STARTER_OUTDOOR.includes(r.type);
  const under = (r) => !outside(r) && (r.floor?.level ?? 0) < 0;
  const order = (r) => (r.floor ? r.floor.i : levels.size);
  return {
    inside: rooms.filter((r) => !outside(r) && !under(r)).sort((a, b) => order(a) - order(b)),
    outside: rooms.filter(outside),
    under: rooms.filter(under),
    whole: alone.filter((p) => !STARTER_BASEMENT.includes(p.category)),
    basement: alone.filter((p) => STARTER_BASEMENT.includes(p.category)),
  };
}

const starterPairs = (list) => Array.from({ length: Math.ceil(list.length / 2) }, (_, i) => list.slice(i * 2, i * 2 + 2));

/** The rooms in rows of `per`, floor by floor; the first row of a floor carries its name. */
function starterRows(rooms, per) {
  const floors = [];
  for (const r of rooms) {
    const last = floors[floors.length - 1];
    if (last && last.id === (r.floor?.id ?? null)) last.rooms.push(r);
    else floors.push({ id: r.floor?.id ?? null, name: r.floor?.name || '', rooms: [r] });
  }
  return floors.flatMap((f) => (per === 1 ? f.rooms.map((r) => [r]) : starterPairs(f.rooms)).map((row, i) => ({ rooms: row, plate: i ? '' : f.name })));
}

const starterPlate = (name) => (name ? `<span class="plate">${window.Starter.esc(name)}</span>` : '');
// The ones still to install first: they are what the tab is about
const STARTER_RANK = { recommended: 0, optional: 1, installed: 2, other: 3 };

function starterRoomIn(panel, t, room, max) {
  const S = window.Starter;
  const rank = (p) => STARTER_RANK[panel._data.status?.[p.slug]] ?? 3;
  const list = [...room.list].sort((a, b) => rank(a) - rank(b));
  const rest = list.length - max;
  // The others are one click away, in the Recommendations of this room
  const label = rest > 0 ? S.esc(`${room.name} · ${panel._plural('projects', list.length)}`) : '';
  const more = rest > 0 ? `<button class="tabl plus" data-go-room="${S.esc(room.id || '')}" aria-label="${label}" title="${label}">+${rest}</button>` : '';
  const tablets = list.slice(0, max).map((p) => starterTablet(panel, t, p)).join('') + more;
  return `<div class="in"><div class="rn">${S.esc(room.name)}<small>${S.esc(panel._plural('projects', list.length))}</small></div>${starterFound(room.found)}<div class="tabls">${tablets}</div></div>`;
}

const starterWall = (type) => `w-${(STARTER_ROOMS[type] || STARTER_ROOMS.hallway).wall}`;

function starterCell(panel, t, room, { wide, night, plate = '', style = '', max = wide ? 4 : 3, per = 2 }) {
  // Lamps found by the scan, seen from their room
  const pin = room.list.length ? `<span class="pin" aria-hidden="true"></span>` : '';
  return `<section class="cell ${starterWall(room.type)}${wide ? ' wide' : ''}" style="${style}">${starterRoomArt(room.type, night, wide ? 1092 : undefined)}${pin}${starterRoomIn(panel, t, room, per === 1 ? 2 : max)}${starterPlate(plate)}</section>`;
}

/** What is outside, on the grass: two areas side by side on the same hills, a tree where they meet. */
function starterYards(panel, t, rooms, { night, per, sky }) {
  if (!rooms.length) return '';
  const [far, near] = night ? ['#1f4040', '#173230'] : ['#a5dc85', '#7cc45a'];
  const lands = [
    ['M0 62Q180 10 420 44T860 26T1280 52V230H0Z', 'M0 112Q260 70 560 102T1280 84V230H0Z'],
    ['M0 40Q240 74 520 34T980 48T1280 22V230H0Z', 'M0 96Q320 122 640 88T1280 108V230H0Z'],
  ];
  const tree = window.Starter.art('tree', night);
  const rows = per === 1 ? rooms.map((r) => [r]) : starterPairs(rooms);
  return rows
    .map((row, i) => {
      const [a, b] = lands[i % 2];
      const cells = row.map((r) => starterCell(panel, t, r, { wide: per === 2 && row.length === 1, night, max: 3 })).join('');
      return `<div class="yard" style="background:linear-gradient(${sky}, ${night ? '#35466f' : '#eef8fd'})"><svg class="land" viewBox="0 0 1280 230" preserveAspectRatio="none" aria-hidden="true"><path d="${a}" fill="${far}"/><path d="${b}" fill="${near}"/></svg>
        <div class="zones">${cells}${row.length > 1 ? `<img class="seam" loading="lazy" src="${tree}" alt="">` : ''}</div>${i ? '' : starterPlate(t.outdoors)}</div><div class="grass"></div>`;
    })
    .join('');
}

export function starterAnalysis(panel, t) {
  const S = window.Starter;
  const d = panel._data;
  const night = Boolean(panel._hass?.themes?.darkMode);
  const width = panel._width || 1280;
  const per = width >= STARTER_TWO_ROOMS ? 2 : 1;
  const style = STARTER_HOUSES.includes(d.options?.house_style) ? d.options.house_style : STARTER_HOUSES[0];
  const home = starterHomeRooms(panel);

  // The rooms with the most projects are in view, the others behind a strip
  const top = [...home.inside].sort((a, b) => b.list.length - a.list.length).slice(0, STARTER_ROOMS_SHOWN);
  // A room alone on its row gets a neighbour of its floor back
  const floorOf = (r) => r.floor?.id ?? null;
  for (const r of per === 2 ? home.inside.filter((x) => !top.includes(x)) : []) {
    if (top.filter((x) => floorOf(x) === floorOf(r)).length % 2) top.push(r);
  }
  const more = panel._allRooms ? [] : home.inside.filter((r) => !top.includes(r));
  const rows = starterRows(home.inside.filter((r) => !more.includes(r)), per);
  if (home.whole.length || !rows.length) {
    const found = [...new Set(home.whole.flatMap((p) => d.fits[p.slug].reasons || []))].slice(0, 4);
    rows.unshift({ rooms: [{ id: '', name: t.whole_home, type: 'attic', found, list: home.whole }], plate: '' });
  }
  const house = starterHouse({ style, night, rows: rows.map((r) => r.rooms.length), width });
  let n = 0;
  const cells = rows
    .flatMap(({ rooms, plate }) => rooms.map((room, i) => {
      const at = house.places[n++];
      const box = `left:${at.left.toFixed(3)}%;top:${at.top.toFixed(3)}%;width:${at.width.toFixed(3)}%;height:${at.height.toFixed(3)}%`;
      return starterCell(panel, t, room, { wide: per === 2 && rooms.length === 1, per, night, plate: i === rooms.length - 1 ? plate : '', style: box });
    }))
    .join('');

  const sum = d.summary || {};
  const counts = ['areas', 'devices', 'entities', 'integrations'].map((k) => `<span><b>${Number(sum[k]) || 0}</b> ${S.esc(t[`sum_${k}`])}</span>`).join('');
  const todo = panel._recommendedSlugs().length;
  const see = todo
    ? `<button class="see" data-tab-go="recommend">${S.rocketFlying(per === 2 ? 112 : 76)}<span class="bub">${S.esc(panel._plural('panel_sub_recommended', todo))}<b>${S.esc(t.see_them)}</b></span></button>`
    : '';
  const strip = more.length
    ? `<button class="more" data-rooms="1" aria-expanded="false" style="left:${house.left.toFixed(2)}%;width:${house.wide.toFixed(2)}%;top:${house.ground.toFixed(2)}%">${S.svg('chevronRight', 24)}<b>+ ${S.esc(panel._plural('areas', more.length))}</b><span>${S.esc(more.map((r) => r.name).join(', '))}</span></button>`
    : panel._allRooms && home.inside.length > STARTER_ROOMS_SHOWN
      ? `<button class="more" data-rooms="0" aria-expanded="true" style="left:${house.left.toFixed(2)}%;width:${house.wide.toFixed(2)}%;top:${house.ground.toFixed(2)}%">${S.svg('chevronDown', 24)}<b>${S.esc(t.fewer_rooms)}</b></button>`
      : '';

  const under = starterRows(home.under, per)
    .map(({ rooms, plate }) => `<div class="level">${rooms.map((r, i) => starterCell(panel, t, r, { wide: per === 2 && rooms.length === 1, night, plate: i === rooms.length - 1 ? plate : '' })).join('')}</div>`)
    .join('');
  const found = [...new Set(home.basement.flatMap((p) => d.fits[p.slug].reasons || []))].slice(0, 4);
  const servers = home.basement.length
    ? `<div class="level">${starterCell(panel, t, { name: t.cellar_title, type: 'server_room', found, list: home.basement }, { wide: per === 2, night })}</div>`
    : '';

  return `<div class="home ${night ? 'night' : ''}" style="background:${house.sky}">
      <header class="sky"><div class="hi"><h2>${S.esc(t.home_title)}</h2><p class="counts-line">${counts}</p>
        <p>${S.esc(S.format(t.scanned, { when: S.ago(panel._hass, d.scanned_at) || '…' }))} · <button class="txt" data-act="scan">${S.esc(t.scan_again)}</button></p></div>${see}</header>
      <div class="house" style="aspect-ratio:${house.ratio.toFixed(4)}"><img class="walls" src="${S.esc(house.src)}" alt="">${cells}${strip}</div>
      <div class="grass"></div>${starterYards(panel, t, home.outside, { night, per, sky: house.sky })}
      <div class="soil"><div class="dig">${under || servers ? `<div class="base">${under}${servers}</div>` : ''}
        <h2>${S.esc(t.fits_title)}</h2><p>${S.esc(t.drawers_hint)} ${S.esc(panel._catalogLine(t))} · <button class="txt" data-act="refresh">${S.esc(t.catalog_refresh)}</button></p>
        ${starterDrawers(panel, panel._byCategory(panel._projects().filter((p) => d.fits?.[p.slug]?.fits && d.status?.[p.slug] !== 'hidden')), { go: true }) || `<p>${S.esc(t.fits_none)}</p>`}</div></div></div>`;
}

/** A room as a small picture (settings), whatever the size of its box. */
export function starterMiniRoom(type, night) {
  return `<span class="mini-room ${starterWall(type)}">${starterRoomArt(type, night)}</span>`;
}

/** A house as a small picture (settings), four rooms in it. */
export function starterMiniHouse(style, night) {
  const house = starterHouse({ style, night, rows: [2, 2], width: 1440 });
  const rooms = ['bedroom', 'bathroom', 'living_room', 'kitchen'];
  const cells = house.places
    .map((at, i) => `<span class="mini-room ${starterWall(rooms[i])}" style="left:${at.left.toFixed(2)}%;top:${at.top.toFixed(2)}%;width:${at.width.toFixed(2)}%;height:${at.height.toFixed(2)}%">${starterRoomArt(rooms[i], night)}</span>`)
    .join('');
  return `<span class="mini-house" style="background:${house.sky}"><span style="aspect-ratio:${house.ratio.toFixed(4)}"><img class="walls" src="${window.Starter.esc(house.src)}" alt="">${cells}</span></span>`;
}
