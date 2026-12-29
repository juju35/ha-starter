// ── The rooms of the home ──
// Each area of Home Assistant is drawn as a kind of room: guessed from its name (in the languages of the panel), then
// from its icon, unless the settings say which one. The drawings are the files of frontend/art/; the walls are CSS.

/** Accents, case and script variants off: « Été » finds « ete », « й » and « і » find « и ». */
export function starterFold(text) {
  return String(text || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[łøđæœßςі]/g, (c) => ({ ł: 'l', ø: 'o', đ: 'd', æ: 'ae', œ: 'oe', ß: 'ss', ς: 'σ', і: 'и' })[c]);
}

// From the most specific to the most common word: a « guest bathroom » is a bathroom, a « games room » is no bedroom.
// The names are folded, with a space before and after and between words.
const STARTER_ROOM_WORDS = [
  ['pool', /piscin|swimming| pool | poolhouse |schwimmbad|zwembad| basen |bazen|басеин|базен|бассеин|baseins|uszoda|medence|πισινα|jacuzzi| spa |hot tub|svommebassin|simbassang/],
  ['veranda', /veranda|weranda|marquise|udestue|winter ?garden|jardin d hiver|wintergarten|conservatory|sun ?room|orangerie|zimni zahrada|zimna zahrada|ogrod zimowy|jardim de inverno|jardin de invierno|gradina de iarna|giardino d inverno|vinterhave|uterum|telikert|zimski vrt|ziemas darz|веранд|зимов|зимна градина|зимнии сад|зимска башта|βεραντα/],
  ['facade', /facade|fachada|facciata| fatad|fasade|front of|front domu|hausfront|voorgevel|framsida|forside|homlokzat|priecelie|pruceli|procelj|прочеље|fassade|driveway|allee |portail| gate |front yard|porche | porch | perron |einfahrt|oprit|podjazd|uppfart|indkorsel|vialetto|przed domem|entree exterieure|фасад|προσοψη/],
  ['loggia', /balcon|balkon|loggia|balcao|varanda|altan|erkely|lodzi|балкон|лоджи|тераса на етаж|μπαλκον/],
  ['terrace', /terras|terrac|terraz|patio| deck |taras |teras|тераса|террас|ταρατσα/],
  ['workshop', /workshop|atelier|werkstatt|werkplaats|laborator|officina|taller |warsztat|vaerksted|verkstad|muhely|dielna|dilna|radionic|delavnic|darbnic|мастерск|маистерн|работилн|радиониц|εργαστηρ| shed |abri de jardin|cabanon| remise |gartenhaus|tool room/],
  ['garage', /garage|garaz|garaj|carport|car port|parking|cochera|box auto|гараж|γκαραζ/],
  ['garden', /garden|jardin|giardin|jardim|garten| tuin |achtertuin|voortuin|ogrod|gradin| have |tradgard|basta | vrt |zahrad|darzs| kert |udvar| yard |backyard|pelouse| lawn |potager| cour |outside|outdoor|exterieur|aussen|draussen|esterno|exterior| buiten |utomhus|udendors|venku|двор| сад |градина|башта|зовн|улица|κηπο|αυλη/],
  ['laundry', /laundry|utility|buanderie|lingerie|waschkuche|waschraum|hauswirtschaft|lavand|lavadero|wasruimte|washok|wasplaats|bijkeuken|pralni|vaskerum|bryggers|tvattstug|spalator|mosokonyha|pradeln|perionic|vesernic|velas mazg|прачечн|пральн|перал|перионица|вешерниц|πλυσταρι|πλυντηρ/],
  ['server_room', /server|serveur|сървър|servid|servr|serwer|szerver|streznik|сервер|διακομιστ| rack | nas |network|chaufferie|boiler|heizungs|technik|local technique|technical/],
  ['cellar', /cellar|basement| sklep | cave |sous sol|keller|cantina|sotano|bodega|adega|kelder|piwnic|kaelder|kallare|pivnit|pince |pivnic|podrum| klet |pagrab|подвал|пидвал|подвал| мазе |подрум|υπογει|cellier|pantry|storage|trastero|abstell|debarras/],
  ['attic', /attic|grenier|combles|dachboden|dachgeschoss|soffitta|mansard|desvan|buhardilla|sotao|zolder| pod |strych|poddasze| loft | vind |loftsrum|padlas|podkrovi|podkrovie| puda |tavan|podstres|benini|чердак|горищ|таван|поткровл|σοφιτ/],
  ['home_cinema', /cinema| cine |hemmabio|κινηματογραφ|биоскоп|theater|theatre|kino|media room|tv room|salle tv|projection|bioskop|biograf|bioscoop|mozi |кино|σινεμα/],
  ['game_room', /game| igru |spelu |игру|jeux|spielzimmer|spielraum|gioch|juego|jogos|speelkamer| gier |zabaw|spillerum|spelrum|jocuri|jatekszoba| herna |igraon|igraln|rotal|playroom|bill?iard|hobby|игров|игри|играон|παιχνιδ/],
  ['gym', /gym|fitness|sport|musculation|palestra|gimnasio|ginasio|silown|motionsrum|traning|edzo|posilovn|posilnovn|teretan|telovadn|trenaz|yoga|спорт|тренаж|фитнес|теретан|γυμναστ/],
  ['bathroom', /bath|salle de bain| sdb |salle d eau|douche|shower|badezimmer|bad |badkamer|badrum|badevaerelse|bagno| bano |cuarto de bano|casa de banho|banheiro|lazienk| baie |furdo|kupeln|koupeln|kupatil|kopalnic|vannas|doccia|ducha|ванн| баня |купатил|μπανιο|λουτρο/],
  ['toilet', /toilet|toalet|tualet|sanitario| w ?c | klo |gabinetto| aseo |lavabo|powder room|cloakroom|ustep|stranisc|labierici|zachod|retrete|туалет|тоалет|τουαλετ/],
  ['nursery', /nursery|bebis|bebe|baby|babies|neonat|niemowl|spadbarn|csecsemo|zidain|kojen|dojcat|бебе|малыш|немовл|μωρ/],
  ['teen_room', /teen| ado |adolescen|jugendzimmer|tiener|nastolat|tonar|tizeneves|kamasz|подрост|пидлит|тинеидж|εφηβ/],
  ['guest_room', /guest|logeer|chambre d ami| amis | invite| gast |gaste|gastr|ospiti|huesped|invitad|hospede|visitas|goscin|gaest|oaspet|vendeg|hosti|gostinsk|gostinj| goste |viesu istab|гостев|гостинск| гости | госте|για επισκεπτ|ξενων/],
  ['kids_room', / kids|child|enfant|kinder|bambin|cameretta| ninos? |crianca|infantil|dziec|bornevaer|bornerum|barnrum|copii|copil|gyerek|detsk|deti |decij|decj|otrosk|berni|bernu|детск|дитяч|дечи|παιδ/],
  // A kitchen, a table and a sofa in one
  ['open_plan', /open ?plan|open ?space|great room|piece de vie|piece a vivre|wohnkuche|offene kuche|woonkeuken|open keuken|cuisine (?:ouverte|americaine)|cocina abierta|cozinha aberta|(?:kitchen|cuisine|kuche|cucina|cocina|cozinha|keuken|kuchni| kok |kokken|bucatar|konyh|kuchyn|kuhinj|virtuv|кухн|кухињ|κουζιν).*(?:living|salon|sejour|wohnzimmer|soggiorno|woonkamer| sala (?!de jantar|da pranzo)| estar |dnevn| stue|vardagsrum| хол |дневн|гостин|витал|nappali|obyva|viesistab|σαλον)|(?:living|salon|sejour|wohnzimmer|soggiorno|woonkamer| sala (?!de jantar|da pranzo)| estar |dnevn| stue|vardagsrum| хол |дневн|гостин|витал|nappali|obyva|viesistab|σαλον).*(?:kitchen|cuisine|kuche|cucina|cocina|cozinha|keuken|kuchni| kok |kokken|bucatar|konyh|kuchyn|kuhinj|virtuv|кухн|кухињ|κουζιν)/],
  ['living_dining_room', /sejour|living dining|living and dining|wohn ?ess|salon salle|salon comedor|salon z jadaln|sala de estar e jantar/],
  ['dining_room', /dining|salle a manger|esszimmer|essbereich|sala da pranzo|comedor|sala de jantar|eetkamer|jadaln|spisestue|matsal|matrum|etkez|ebedlo|jedalen|jidelna|trpezarij|jedilnic|edamistab|трпезар|столов|идальн|трапезар|τραπεζαρ/],
  ['kitchen', /kitchen|cuisine|kuche |kueche|cucina|cocina|cozinha|keuken|kuchni|kokken| kok |koket|bucatar|konyh|kuchyn|kuhinj|virtuv|кухн|кухин|кухињ|κουζιν/],
  ['office', /office|bureau| buro | buero |arbeitszimmer|homeoffice|ufficio| studio |despacho|oficina|escritorio|kantoor|werkkamer|studeerkamer|biuro|gabinet|kontor|arbejdsv|arbetsrum|birou|dolgozo|iroda|pracovn|kancelar|radna soba|pisarn|delovna soba|birojs|kabinet| study |workspace|кабинет|офис|радна соба|канцелар|γραφει/],
  ['entryway', /entry|front door|wejsc| vhod|predsien|entree| entre |entrance|foyer|vestibul|eingang|diele |ingresso|entrada|recibidor|inkom|przedpok|wiatrolap|hall d entree|intrare|eloszob|predsin|zadver|ulaz|predsob|prieksnam|mudroom|прихож|передпок| вхид|вход|антре|предсоб| улаз|εισοδ/],
  ['living_room', /living|salon |lounge|wohnzimmer|wohnbereich|woonkamer|soggiorno|salotto| sala |pokoj dzienny|bawialn| stue|vardagsrum|allrum|sufragerie|nappali|obyva|dnevn|dzivojam|viesistab|family room|sitting|opholdsstue|гостин|витальн|всекидневн|дневн| хол |σαλονι|καθιστικ/],
  ['hallway', / hall |hallway|couloir|corridor|flur | gang |korytarz|corridoio|pasillo|corredor|overloop|palier|landing|escalier|stair|treppe| scale | scala |escalera|escadas| trap |schody|korridor|trappa|degagement| hol |folyos|chodb|hodnik|gaiten|koridor|коридор|сход|лестниц|стълб|степени|διαδρομ|σκαλ| χολ /],
  ['bedroom', /bedroom|chambre|schlaf|camera |habitacion|dormitor|quarto|slaapkamer|sypialn|sovev|sovrum|haloszob|spaln|loznic|spavac|gulamistab|master|parents|спальн|спалн|спава|υπνοδωμ|κρεβατοκ| zimmer |pokoj| istaba | soba |szoba| izba |комнат|кимнат| стая | соба |δωματι/],
];

const STARTER_ROOM_ICONS = [
  ['toilet', /toilet|paper-roll/],
  ['bathroom', /shower|bathtub/],
  ['laundry', /washing-machine|tumble-dryer|iron/],
  ['kitchen', /stove|fridge|countertop|pot|coffee|faucet/],
  ['dining_room', /silverware|table-chair|table-furniture|food/],
  ['nursery', /baby|cradle|mother-nurse/],
  ['kids_room', /teddy|bunk-bed|human-child|toy|puzzle/],
  ['bedroom', /\bbed\b|sleep/],
  ['home_cinema', /projector|theater|movie|popcorn|filmstrip/],
  ['game_room', /gamepad|controller|billiard|dice|chess/],
  ['living_room', /sofa|television|fireplace/],
  ['office', /desk|laptop|monitor|chair-rolling|briefcase|book/],
  ['gym', /dumbbell|weight-lifter|yoga|treadmill|run/],
  ['garage', /garage|\bcar\b|car-/],
  ['workshop', /hammer|tools?\b|saw|wrench/],
  ['server_room', /server|\bnas\b|router|water-boiler/],
  ['cellar', /bottle-wine|barrel|home-floor-b/],
  ['attic', /home-roof/],
  ['hallway', /stairs|walk/],
  ['pool', /pool|hot-tub|swim/],
  ['terrace', /deck|patio|umbrella|grill/],
  ['loggia', /balcony/],
  ['garden', /flower|tree|grass|sprout|leaf|mower|fence/],
  ['facade', /gate|mailbox|home-city/],
  ['entryway', /door|coat-rack|key/],
];

export const STARTER_OUTDOOR = ['terrace', 'facade', 'garden', 'pool'];

/** The kind of room of an area, and how it is known: `user`, `name`, `icon`, or `none` (drawn as a hallway). */
export function starterRoomType(area, chosen) {
  const own = chosen?.[area.id];
  if (own && STARTER_ROOMS[own]) return { type: own, from: 'user' };
  const name = ` ${starterFold(area.name).replace(/[^\p{L}]+/gu, ' ').trim()} `;
  const byName = STARTER_ROOM_WORDS.find(([, words]) => words.test(name));
  if (byName) return { type: byName[0], from: 'name' };
  const icon = String(area.icon || '').replace(/^mdi:/, '');
  const byIcon = icon && STARTER_ROOM_ICONS.find(([, words]) => words.test(icon));
  return byIcon ? { type: byIcon[0], from: 'icon' } : { type: 'hallway', from: 'none' };
}

// Each kind of room: `art` its file, `wall` its wallpaper (art-css.js), then the part of the drawing shown in a room
// 539 px wide: from `x` over `w`, scaled by `k`, `left` px from the wall. `floor`: the skirting (12 px of the drawing) or
// ground, `high` units, drawn on when the room is wider than its furniture. Every other room fills 626 of the 1092.
// `above`: its wall goes on over the drawing, up to the ceiling.
const STARTER_CARPET = 'rgb(255 255 255/.55)';
export const STARTER_ROOMS = {
  living_room: { art: 'living', wall: 'living', x: 0, w: 798, k: 0.675, full: true },
  living_dining_room: { wall: 'living' },
  open_plan: { wall: 'living', w: 808, k: 0.667 },
  kitchen: { art: 'kitchen', wall: 'kitchen', x: 0, w: 602, k: 0.88, left: 4, floor: 'rgb(205 216 212/.8)' },
  dining_room: { wall: 'peach' },
  office: { art: 'desk', wall: 'attic', x: 345, w: 455, k: 0.86, left: 60, top: 82, floor: 'rgb(51 80 126/.55)' },
  bedroom: { wall: 'upstairs' },
  nursery: { wall: 'mint' },
  kids_room: { art: 'upstairs', wall: 'upstairs', full: true },
  teen_room: { wall: 'lilac' },
  guest_room: { wall: 'sage' },
  bathroom: { wall: 'aqua', floor: '#c3d3da' },
  toilet: { wall: 'mint', floor: '#c3d3cc' },
  laundry: { wall: 'aqua', floor: '#c3d3da' },
  entryway: { wall: 'warm', floor: '#c9d2da' },
  hallway: { wall: 'sage' },
  game_room: { wall: 'peach' },
  home_cinema: { wall: 'plum', floor: '#4e1f36' },
  gym: { wall: 'cool', floor: '#4b5866' },
  garage: { art: 'kitchen', wall: 'kitchen', x: 641, w: 451, k: 1.08, left: 25, floor: 'rgb(205 216 212/.8)' },
  workshop: { wall: 'workshop', floor: '#98a1ab' },
  server_room: { art: 'cellar', wall: 'cellar', x: 0, w: 580, k: 0.93, full: true, floor: 'rgb(108 118 131/.5)' },
  cellar: { art: 'wine_cellar', wall: 'cellar', floor: 'rgb(139 147 160/.55)', high: 14 },
  attic: { art: 'attic', wall: 'attic', x: 0, w: 555, k: 0.972, full: true, floor: 'rgb(140 85 38/.7)' },
  terrace: { wall: 'out', floor: '#a97039', high: 22 },
  facade: { wall: 'out', floor: '#5aa53a', high: 16 },
  garden: { wall: 'out', w: 640, k: 0.843, floor: '#5aa53a' },
  pool: { wall: 'out', floor: '#e6d3b0', high: 36 },
  loggia: { wall: 'out', floor: '#b9a88e', above: true },
  veranda: { wall: 'out', floor: '#9a6a40', high: 16 },
};
export const STARTER_ROOM_TYPES = Object.keys(STARTER_ROOMS);
const STARTER_ROOM_W = 539;
const starterPct = (n) => `${+n.toFixed(3)}%`;

/**
 * The furniture of a room, along its floor: everything is in percents of its width, so it follows the room. `ref`: the
 * width of the room in the same unit as its text (539 for half a house, about 1092 for a whole floor).
 */
export function starterRoomArt(type, night, ref = STARTER_ROOM_W) {
  const spec = STARTER_ROOMS[type] || STARTER_ROOMS.hallway;
  const whole = spec.full && ref > 800;
  const { x = 0, w = 626, k = 0.86, left = 0, top = 0 } = whole ? { w: 1092, k: ref / 1092 } : spec;
  const at = whole ? 0 : ref > STARTER_ROOM_W ? (ref - STARTER_ROOM_W) * 0.62 + left : left;
  const src = window.Starter.art(spec.art || type, night);
  const [from, to] = [(at / ref) * 100, ((at + w * k) / ref) * 100].map(starterPct);
  const ground = spec.floor || STARTER_CARPET;
  const floor = whole || (ref <= STARTER_ROOM_W && !left)
    ? ''
    : `<span class="fl" style="aspect-ratio:${+(ref / ((spec.high || 12) * k)).toFixed(3)};background:linear-gradient(90deg, ${ground} ${from}, transparent ${from} ${to}, ${ground} ${to})"></span>`;
  return `<span class="art" aria-hidden="true">${floor}<span class="crop${spec.above ? ' above' : ''}" style="left:${starterPct((at / ref) * 100)};width:${starterPct(((w * k) / ref) * 100)};aspect-ratio:${w}/${310 - top}"><img loading="lazy" src="${src}" alt="" style="width:${starterPct((1092 / w) * 100)};left:${starterPct((-x / w) * 100)}"></span></span>`;
}
