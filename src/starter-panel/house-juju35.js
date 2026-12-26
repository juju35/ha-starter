// ── The juju35 house: the red roof, the brick chimney and the solar panels of the showcase site ──
// Same contract as hmHouseSvg (house-art.js): the drawing, and where its rooms are in percents of it. It is the first
// choice of the settings and the default one.
const STARTER_SITE_DAY = { sky: '#aedafe', out: '#40597c', slab: '#c98a4c', roof: '#f0531f', roof2: '#c93a10', far: '#a5dc85', near: '#7cc45a', lawn: '#6bb548', wall: '#f3dfc3' };
const STARTER_SITE_NIGHT = { sky: '#0b1a44', out: '#3a5080', slab: '#a06c3a', roof: '#b83c14', roof2: '#8a2708', far: '#1f4040', near: '#173230', lawn: '#3f7329', wall: '#5a4335' };
export const STARTER_SITE_WALL = 9;

const starterSitePanels = [1, -1]
  .map((side) => {
    const cells = [0, 62, 124, 186]
      .map((x) => `<g transform="translate(${x} 0)"><rect width="57" height="40" rx="3" fill="#163a86" stroke="#c3ccd6" stroke-width="2"/><path d="M14.5 2v36M28.5 2v36M42.5 2v36M2 13.5h53M2 26.5h53" stroke="#7fa8f0" stroke-width="1.2"/></g>`)
      .join('');
    return `<g transform="${side < 0 ? 'translate(1208 0) scale(-1 1) ' : ''}translate(108 249) rotate(-27.5)"><path d="M-6 43H250" stroke="#66737f" stroke-width="5"/>${cells}</g>`;
  })
  .join('');

// The gable, 1208 wide for walls of 1120, its eaves at y 320
const starterSiteRoof = (c) => `<path d="M604 6L1208 320H0Z" fill="${c.roof}"/><path d="M604 6L1208 320H0Z" fill="url(#tiles)"/><path d="M604 40L1132 320H76Z" fill="${c.roof2}"/><path d="M604 40L1132 320H76Z" fill="none" stroke="#000" stroke-opacity=".18" stroke-width="6"/>
  <path d="M786 24h72v132l-72 -37.4z" fill="url(#brick)"/><rect x="776" y="16" width="92" height="16" rx="4" fill="#9aa6b2"/><path d="M792 16l3 -17h20l3 17zM826 16l3 -17h20l3 17z" fill="#c8674a"/><path d="M776 105l10 5.2v8.4l72 37.4v-8.4l12 6.2v14l-94 -48.800z" fill="#87929d"/>${starterSitePanels}
  <circle cx="604" cy="196" r="46" fill="#fff"/><circle cx="604" cy="196" r="37" fill="${c.window}"/><path d="M604 159v74M567 196h74" stroke="#fff" stroke-width="6"/>`;

export function starterSiteHouse({ floors, night, w, x0, x1, rh }) {
  const c = { ...(night ? STARTER_SITE_NIGHT : STARTER_SITE_DAY), window: night ? '#ffd86b' : '#a9dcf7' };
  const bw = x1 - x0;
  const k = bw / 1120;
  const top = Math.round(334 * k) + 8;
  const slab = 10;
  const places = [];
  let y = top;
  let walls = '';
  for (const { rooms } of floors) {
    const n = rooms.length;
    const iw = (bw - STARTER_SITE_WALL * (n + 1)) / n;
    walls += `<rect x="${x0}" y="${y}" width="${bw}" height="${rh}" fill="${c.out}"/><rect x="${x0 - 3}" y="${y}" width="${bw + 6}" height="${slab}" fill="${c.slab}"/><path d="M${x0 - 3} ${y + 1}h${bw + 6}" stroke="#fff" stroke-opacity=".25" stroke-width="2"/>`;
    rooms.forEach((_room, i) => {
      const x = x0 + STARTER_SITE_WALL + i * (iw + STARTER_SITE_WALL);
      walls += `<rect x="${x}" y="${y + slab}" width="${iw}" height="${rh - slab}" fill="${c.wall}"/>`;
      places.push({ x, y: y + slab, w: iw, h: rh - slab });
    });
    y += rh;
  }
  walls += `<rect x="${x0 - 6}" y="${y}" width="${bw + 12}" height="${slab}" fill="${c.slab}"/>`;
  const ground = y + slab;
  const height = ground + 40;
  const orb = night
    ? `<circle cx="42" cy="38" r="30" fill="#dfe8ff" opacity=".12"/><circle cx="42" cy="38" r="21" fill="#f1ecd2"/><g fill="#d6cfae"><circle cx="35" cy="33" r="5"/><circle cx="48" cy="42" r="6"/><circle cx="39" cy="49" r="3"/></g>${[[0.18, 20], [0.3, 70], [0.72, 26], [0.9, 60], [0.04, 130], [0.96, 160]].map(([x, sy]) => `<circle cx="${Math.round(x * w)}" cy="${sy}" r="1.3" fill="#fff" opacity=".8"/>`).join('')}`
    : '<circle cx="42" cy="38" r="40" fill="#ffe28a" opacity=".35"/><circle cx="42" cy="38" r="30" fill="#ffe28a" opacity=".5"/><circle cx="42" cy="38" r="21" fill="#ffc83c"/>';
  const land = `<path d="M0 ${ground - 74}Q${w * 0.14} ${ground - 112} ${w * 0.33} ${ground - 84}T${w * 0.67} ${ground - 98}T${w} ${ground - 80}V${height}H0Z" fill="${c.far}"/><path d="M0 ${ground - 34}Q${w * 0.2} ${ground - 62} ${w * 0.44} ${ground - 40}T${w} ${ground - 50}V${height}H0Z" fill="${c.near}"/><rect y="${ground - 6}" width="${w}" height="46" fill="${c.lawn}"/>`;
  const defs = `<defs><linearGradient id="brick" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="#c8674a"/><stop offset="1" stop-color="#8f3d27"/></linearGradient><pattern id="tiles" width="34" height="26" patternUnits="userSpaceOnUse"><path d="M0 0v7a17 15 0 0 0 34 0V0M-17 13v7a17 15 0 0 0 34 0v-7M17 13v7a17 15 0 0 0 34 0v-7" fill="none" stroke="#000" stroke-opacity=".13" stroke-width="2"/></pattern></defs>`;
  const svg = `<svg viewBox="0 0 ${w} ${height}">${defs}<rect width="${w}" height="${height}" fill="${c.sky}"/>${orb}${land}${walls}<g transform="translate(${(x0 - 44 * k).toFixed(2)} ${(top - 320 * k).toFixed(2)}) scale(${k.toFixed(4)})">${starterSiteRoof(c)}</g></svg>`;
  return {
    svg,
    ratio: w / height,
    ground: (ground / height) * 100,
    sky: c.sky,
    places: places.map((p) => ({ left: (p.x / w) * 100, top: (p.y / height) * 100, width: (p.w / w) * 100, height: (p.h / height) * 100 })),
  };
}
