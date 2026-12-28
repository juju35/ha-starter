// ── Your rooms: where each one is ──
// The areas of Home Assistant as the user arranged them (settings): in the house, in the basement or outside, in which order on
// their floor, or left out. The Analysis, « By room » and the dashboard follow it; the floors stay those of Home Assistant.
import { STARTER_OUTDOOR, STARTER_ROOM_TYPES, starterRoomType } from "./rooms.js";
import { starterMiniRoom } from "./house.js";

/** What is saved about the rooms, each part with its default. */
export const starterArranged = (options) => ({ levels: options?.room_levels || {}, order: options?.room_order || [], hidden: options?.room_hidden || [] });

const starterUnder = (floor) => (floor?.level ?? 0) < 0;

// The zone of each place that is saved (ROOM_LEVELS of const.py)
export const STARTER_ZONES = { house: 'inside', basement: 'under', outside: 'outside' };

// Where a room can really be, by its kind: these are never in the house, those can be under the ground, or out of the house
const STARTER_NEVER_IN = ['facade', 'garden', 'terrace'];
const STARTER_CAN_UNDER = ['bedroom', 'kids_room', 'teen_room', 'guest_room', 'game_room', 'home_cinema', 'gym', 'office', 'bathroom', 'toilet', 'laundry', 'hallway', 'garage', 'workshop', 'server_room', 'cellar', 'pool'];
const STARTER_CAN_OUT = ['facade', 'garden', 'terrace', 'pool', 'kitchen', 'office', 'guest_room', 'gym', 'toilet', 'garage', 'workshop'];
/** The places of a room that can be chosen (ROOM_LEVELS), all of them when nothing tells its kind; `now`: the zone it goes to by itself, always one of them. */
export const starterChoices = ({ type, from }, now) =>
  Object.keys(STARTER_ZONES).filter((to) => from === 'none' || STARTER_ZONES[to] === now || (to === 'house' ? !STARTER_NEVER_IN.includes(type) : (to === 'basement' ? STARTER_CAN_UNDER : STARTER_CAN_OUT).includes(type)));

/** The areas in the order they are shown, each with its kind of room, its floor, its zone (inside, outside, under, hidden) and the places it can have. */
export function starterRoomsOf(data, types, { levels, order, hidden }, t) {
  const floors = (data.floors || []).map((f, i) => ({ ...f, i }));
  const home = { id: null, name: '', i: floors.length };
  // A room moved joins the floor of Home Assistant that is there, when there is one
  const ground = [...floors].reverse().find((f) => !starterUnder(f)) || home;
  const basement = floors.find(starterUnder) || { id: ':under', name: t.basement, level: -1, i: floors.length + 1 };
  const rank = new Map(order.map((id, i) => [id, i]));
  const zones = ['inside', 'outside', 'under', 'hidden'];
  return (data.areas || [])
    .map((area, i) => {
      const kind = starterRoomType(area, types || {});
      const own = floors.find((f) => f.id === area.floor) || home;
      // Until it is chosen, or when it can't be there: outside for a garden, a terrace…, the basement for a cellar on no floor, else where its floor is
      const told = STARTER_OUTDOOR.includes(kind.type) ? 'outside' : starterUnder(own) || (kind.type === 'cellar' && own === home) ? 'under' : 'inside';
      const places = starterChoices(kind, told);
      const zone = hidden.includes(area.id) ? 'hidden' : places.includes(levels[area.id]) ? STARTER_ZONES[levels[area.id]] : told;
      const floor = zone === 'under' && !starterUnder(own) ? basement : zone === 'inside' && starterUnder(own) ? ground : own;
      return { ...area, ...kind, zone, places, floor, at: rank.get(area.id) ?? order.length + i };
    })
    .sort((a, b) => zones.indexOf(a.zone) - zones.indexOf(b.zone) || (['inside', 'under'].includes(a.zone) ? a.floor.i - b.floor.i : 0) || a.at - b.at);
}

/** The rooms in groups with a title: one per floor, then outside, the basement and the ones left out. */
function starterRoomGroups(rooms, t) {
  const groups = [];
  for (const r of rooms) {
    const id = r.zone === 'inside' || r.zone === 'under' ? `${r.zone}:${r.floor.id}` : r.zone;
    const title = { outside: t.outdoors, hidden: t.rooms_ignored }[r.zone] || r.floor.name || t.place_house;
    if (groups[groups.length - 1]?.id !== id) groups.push({ id, title, zone: r.zone, rooms: [] });
    groups[groups.length - 1].rooms.push(r);
  }
  return groups;
}

/** The list of the settings: a row per room, to drag, to move with its arrows, to put in the house, in the basement or outside where it can be, or to leave out. */
export function starterRoomRows(panel, t, rooms) {
  const S = window.Starter;
  const night = Boolean(panel._hass?.themes?.darkMode);
  if (!rooms.length) return `<div class="empty">${S.esc(t.areas_none)}</div>`;
  const lang = panel._hass?.locale?.language || panel._hass?.language;
  const change = t.change.toLocaleLowerCase(lang);
  const picks = (r) => {
    const pick = (value, on, art, name) => `<button class="pk" type="button" role="radio" aria-checked="${on}" data-room="${S.esc(r.id)}" data-type="${value}">${art}${S.esc(name)}</button>`;
    const all = STARTER_ROOM_TYPES.map((k) => pick(k, r.from === 'user' && k === r.type, starterMiniRoom(k, night), t[`room_${k}`]));
    return `<div class="picks" role="radiogroup" aria-label="${S.esc(r.name)}"><p>${S.esc(S.format(t.room_which, { name: r.name }))}</p><div>${pick('', r.from !== 'user', `<span class="auto">${S.svg('autoFix', 28)}</span>`, t.room_auto)}${all.join('')}</div></div>`;
  };
  const row = (r, i, list) => {
    const id = S.esc(r.id);
    const open = panel._picking === r.id;
    const named = (key) => {
      const label = S.esc(S.format(t[key], { name: r.name }));
      return `aria-label="${label}" title="${label}"`;
    };
    const off = r.zone === 'hidden';
    const labels = { house: t.place_house, basement: t.basement, outside: t.outdoors };
    const place = (value) => `<button type="button" data-level="${value}" data-of="${id}" aria-pressed="${STARTER_ZONES[value] === r.zone}">${S.esc(labels[value])}</button>`;
    const where = r.places.length > 1 ? `<div class="seg" role="group" ${named('room_where')}>${r.places.map(place).join('')}</div>` : '';
    const tools = off
      ? `<button class="btn" type="button" data-show-room="${id}">${S.svg('eye')}${S.esc(t.show_room)}</button>`
      : `${where}<span class="ud"><button class="rb" type="button" data-up="${id}" ${named('move_up')} ${i ? '' : 'disabled'}>${S.svg('chevronUp')}</button><button class="rb" type="button" data-down="${id}" ${named('move_down')} ${i < list.length - 1 ? '' : 'disabled'}>${S.svg('chevronDown')}</button></span><button class="rb" type="button" data-hide-room="${id}" ${named('ignore_room')}>${S.svg('eyeOffOutline')}</button>`;
    return `<div class="rit" data-id="${id}"><div class="rrow${off ? ' off' : ''}">${off ? '' : `<span class="grip" aria-hidden="true">${S.svg('grip')}</span>`}<span class="thumb-room">${starterMiniRoom(r.type, night)}</span>
      <div class="grow"><b>${S.esc(r.name)}</b><button class="lnk" type="button" data-pick="${id}" aria-expanded="${open}">${S.esc(t[`room_${r.type}`])} · ${S.esc(open ? t.close.toLocaleLowerCase(lang) : change)}</button>${r.from === 'none' ? `<span class="chip warn">${S.esc(t.room_unknown)}</span>` : ''}</div>${tools}</div>${open ? picks(r) : ''}</div>`;
  };
  return starterRoomGroups(rooms, t)
    .map((g) => `<h3 class="rz">${S.esc(g.title)}${g.zone === 'hidden' ? `<small>${S.esc(t.rooms_ignored_hint)}</small>` : ''}</h3><div class="rzone">${g.rooms.map(row).join('')}</div>`)
    .join('');
}

/** The room before (-1) or after (1) this one in its group, none at the end. */
export function starterBeside(rooms, t, id, by) {
  const list = starterRoomGroups(rooms, t).find((g) => g.rooms.some((r) => r.id === id))?.rooms.map((r) => r.id) || [];
  return list[list.indexOf(id) + by];
}

/** A row dragged by its handle, among the rows of its group, Escape to give up: `done` gets the ids of the group in their new order. */
export function starterDragRoom(ev, done) {
  const grip = ev.target.closest?.('.grip');
  const item = grip?.closest('.rit');
  if (!item || ev.button || ev.isPrimary === false) return false;
  ev.preventDefault();
  const list = item.parentElement;
  const rows = [...list.children];
  const rank = rows.indexOf(item);
  const grab = ev.clientY - item.getBoundingClientRect().top;
  const off = new AbortController();
  let y = ev.clientY;
  let shift = 0;
  const follow = () => {
    // Where the row is without its shift, whatever the scroll
    const top = item.getBoundingClientRect().top - shift;
    shift = y - grab - top;
    item.style.transform = `translateY(${shift}px)`;
    return item.getBoundingClientRect();
  };
  // The row held never moves in the page, or the pointer would lose it: its neighbours do.
  /** Under the pointer, past every row whose middle it crossed: true when it changed places. */
  const settle = () => {
    for (let moved = false; ; moved = true) {
      const box = follow();
      const [prev, next] = [item.previousElementSibling, item.nextElementSibling].map((el) => el && { el, box: el.getBoundingClientRect() });
      if (prev && box.top < prev.box.top + prev.box.height / 2) list.insertBefore(prev.el, item.nextElementSibling);
      else if (next && box.bottom > next.box.top + next.box.height / 2) list.insertBefore(next.el, item);
      else return moved;
    }
  };
  const end = () => {
    off.abort();
    item.classList.remove('drag');
    item.style.transform = '';
    done([...list.children].map((el) => el.dataset.id));
  };
  // Escape, or a gesture the browser takes over: back where it was
  const cancel = () => {
    for (const el of rows.slice(0, rank)) list.insertBefore(el, item);
    for (const el of rows.slice(rank + 1)) list.insertBefore(el, null);
    end();
  };
  const on = (el, type, act, capture = false) => el.addEventListener(type, act, { capture, signal: off.signal });
  item.classList.add('drag');
  on(grip, 'pointermove', (e) => {
    y = e.clientY;
    if (settle()) item.scrollIntoView({ block: 'nearest' });
  });
  on(grip, 'pointercancel', cancel);
  on(grip, 'lostpointercapture', end);
  // The page scrolled under the pointer
  on(window, 'scroll', settle, true);
  on(window, 'keydown', (e) => {
    if (e.key !== 'Escape') return;
    e.preventDefault();
    e.stopPropagation();
    cancel();
  }, true);
  grip.setPointerCapture(ev.pointerId);
  return true;
}
