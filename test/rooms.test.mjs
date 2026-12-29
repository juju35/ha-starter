// What each area looks like: guessed from its name in the languages of the panel, then its icon, unless it was chosen.
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { test } from 'node:test';
import { hassOf, load, state } from './harness.mjs';

const ctx = load();
const { starterRoomType, STARTER_ROOMS, STARTER_ROOM_TYPES } = ctx.p;
const type = (name, icon) => starterRoomType({ id: 'a', name, icon }).type;

test('every name of a kind of room, in every language, is recognised as this kind', () => {
  // Words that say another room as well in their language
  const close = { living_dining_room: ['living_room', 'dining_room'], facade: ['entryway'], veranda: ['loggia', 'terrace', 'garden'], terrace: ['veranda'], attic: ['cellar'], workshop: ['office'], laundry: ['office'], dining_room: ['living_room'], nursery: ['bedroom'], kids_room: ['bedroom'], teen_room: ['bedroom'], guest_room: ['bedroom'] };
  const wrong = [];
  for (const [lang, table] of Object.entries(ctx.c.StarterI18n)) {
    for (const kind of STARTER_ROOM_TYPES) {
      const got = type(table[`room_${kind}`]);
      if (got !== kind && !close[kind]?.includes(got)) wrong.push(`${lang} ${table[`room_${kind}`]}: ${got}, not ${kind}`);
    }
  }
  assert.deepEqual(wrong, []);
});

test('names of real homes', () => {
  const homes = {
    'Pièce de vie': 'open_plan', 'Salon / cuisine': 'open_plan', 'Salon et cuisine': 'open_plan', 'Cozinha e sala de estar': 'open_plan', 'Cozinha / sala de jantar': 'dining_room', 'Kitchen & living': 'open_plan', Wohnküche: 'open_plan', Séjour: 'living_dining_room', 'Cuisine / salle à manger': 'dining_room',
    Salon: 'living_room', 'Chambre Léa': 'bedroom', 'Chambre d’amis': 'guest_room', SdB: 'bathroom', WC: 'toilet', 'Cuisine 2': 'kitchen', Extérieur: 'garden', 'Salle de jeux': 'game_room',
    'Kids bathroom': 'bathroom', 'Guest toilet': 'toilet', 'Swimming pool': 'pool', 'Pool house': 'pool', 'Wine cellar': 'cellar', 'Local technique': 'server_room', Serverraum: 'server_room', 'Cave à vin': 'cellar', 'Front door': 'entryway', Gästebad: 'bathroom', Waschküche: 'laundry',
    Гостиная: 'living_room', 'Гостевая комната': 'guest_room', Кухня: 'kitchen', Vardagsrum: 'living_room', Mosókonyha: 'laundry', Łazienka: 'bathroom', Κουζίνα: 'kitchen', Balcon: 'loggia', Allée: 'facade', 'Chambre Gaston': 'bedroom', 'Chambre Bernard': 'bedroom', 'Gäste-WC': 'toilet', Gästezimmer: 'guest_room', Børneværelse: 'kids_room', Hálószoba: 'bedroom',
  };
  for (const [name, kind] of Object.entries(homes)) assert.equal(type(name), kind, name);
});

test('the icon when the name says nothing, a hallway without both, the choice above all', () => {
  assert.equal(type('Zone 4', 'mdi:stove'), 'kitchen');
  assert.equal(type('Zone 4', 'mdi:bed'), 'bedroom');
  assert.equal(type('Borne de recharge', 'mdi:car-electric'), 'garage');
  assert.deepEqual({ ...starterRoomType({ id: 'a', name: 'Zone 4' }) }, { type: 'hallway', from: 'none' });
  assert.deepEqual({ ...starterRoomType({ id: 'a', name: 'Kitchen' }, { a: 'gym' }) }, { type: 'gym', from: 'user' });
  assert.equal(starterRoomType({ id: 'a', name: 'Kitchen' }, { a: 'spaceship' }).type, 'kitchen');
});

test('every kind of room has its drawing, by day and by night', () => {
  for (const kind of STARTER_ROOM_TYPES) {
    for (const time of ['light', 'dark']) {
      const file = `custom_components/starter/frontend/art/${STARTER_ROOMS[kind].art || kind}-${time}.svg`;
      assert.ok(existsSync(new URL(`../${file}`, import.meta.url)), file);
    }
  }
});

test("the building goes without its neighbours' floors when the whole of it does not fit on the screen", () => {
  const p = new ctx.p.StarterPanel();
  p._hass = hassOf('en');
  p._data = state();
  p._tab = 'analysis';
  const draw = (style) => {
    p._data.options = { ...p._data.options, house_style: style };
    return Number(p._analysis(p._t()).match(/class="house" style="aspect-ratio:([\d.]+)/)[1]);
  };
  let ratio, style = 'apartment', drawn = 0;
  p._render = () => { ratio = draw(style); drawn += 1; };
  // As wide as the window, 200 px under its top
  const bottom = () => 200 + 1440 / ratio;
  p._parts = { main: { querySelector: () => ({ getBoundingClientRect: () => ({ width: 1440, bottom: bottom() }) }) } };
  const at = (width, height) => {
    Object.assign(ctx, { innerWidth: width, innerHeight: height });
    p._fitHouse();
    return Boolean(p._short);
  };
  p._render();
  const whole = bottom();
  assert.equal(at(1440, whole + 1), false, 'it fits');
  assert.equal(at(1440, whole - 1), true, 'its bottom would be out');
  assert.ok(bottom() < whole - 100, 'drawn short');
  assert.equal(at(1440, whole + 10), true, 'not back for a scrollbar');
  assert.equal(at(1440, whole + 25), false);
  assert.equal(drawn, 3, 'drawn again when it changes, only then');
  assert.equal(at(390, 500), false, 'a phone keeps it whole');
  style = 'chalet';
  p._render();
  assert.equal(at(1440, 300), false, 'the other houses have nothing to lose');
});
