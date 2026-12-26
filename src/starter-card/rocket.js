// ── The rocket ──
// One rocket everywhere: standing on its launch pad beside its red tower, lifting off while projects install, flying
// with the projects behind it once everything is installed. The card and the panel draw it from the same shapes; the
// origin of each shape is the rocket's foot. The header of the cards is a sky with hills, a cottage and a grass bar.

export function starterRocketBody(fire) {
  var flame = fire
    ? '<g class="rk-fire"><path d="M-22 8q-14 40 22 86q36 -46 22 -86z" fill="#ff7a1a"></path><path d="M-13 8q-8 30 13 56q21 -26 13 -56z" fill="#ffc53a"></path><path d="M-6 8q-3 18 6 32q9 -14 6 -32z" fill="#fff6cf"></path></g>'
    : '';
  return `${flame}<g transform="translate(-160 -224)"><path d="M130 150q-34 20 -31 74l32 -20zM190 150q34 20 31 74l-32 -20z" fill="#e2452a"></path><path d="M130 150q-34 20 -31 74l12 -7q0 -40 19 -52z" fill="#b8321a"></path><path d="M160 28q42 42 38 114q-2 40 -14 68h-48q-12 -28 -14 -68q-4 -72 38 -114z" fill="#fbfdff" stroke="#8fa3bd" stroke-width="2"></path><path d="M160 28q42 42 38 114q-2 40 -14 68h-19q24 -82 -5 -182z" fill="#d3deea"></path><path d="M160 28q23 23 32 56h-64q9 -33 32 -56z" fill="#e2452a"></path><path d="M160 28q23 23 32 56h-18q-2 -30 -14 -56z" fill="#b8321a"></path><path d="M125 172h70M127 180h66" stroke="#2f80ed" stroke-width="4"></path><path d="M126 96h68" stroke="#b9c6d3" stroke-width="2"></path><circle cx="160" cy="122" r="21" fill="#40597c"></circle><circle cx="160" cy="122" r="15" fill="#5ec8ff"></circle><path d="M150 118a11 11 0 0 1 10 -8" stroke="#fff" stroke-width="4" stroke-linecap="round" fill="none"></path><path d="M136 210h48l6 14h-60z" fill="#40597c"></path></g>`;
}

export function starterRocketPad(arms) {
  var tower = [62, 90].map((x, i) => {
    var zig = Array.from({ length: 6 }, (_, k) => `l${(k + i) % 2 ? -28 : 28} -32`).join('');
    return `<path d="M${x} 4${zig}" stroke="#b5321d" stroke-width="2.5" fill="none"></path>`;
  }).join('');
  return `<path d="M-84 4h178l12 16h-202z" fill="#8d99a6"></path><path d="M-84 4h178l3 4h-184z" fill="#c3ccd6"></path><path d="M-70 13h22M-30 13h22M12 13h22M54 13h22" stroke="#ffd23f" stroke-width="5"></path><path d="M62 4V-190M90 4V-190" stroke="#d8432b" stroke-width="6"></path>${tower}<path d="M56 -190h40" stroke="#8a2412" stroke-width="7" stroke-linecap="round"></path><path d="M76 -190v-16" stroke="#66737f" stroke-width="3"></path><circle cx="76" cy="-208" r="5" fill="#ff5b45"></circle><path d="M62 -132h${arms ? -40 : -12}M62 -74h${arms ? -38 : -12}" stroke="#66737f" stroke-width="7"></path>`;
}

export function starterRocketSmoke() {
  var puffs = [[-74, 6, 20, 0], [74, 6, 20, 0], [-48, -2, 24, 1], [48, -2, 24, 1], [-22, 2, 24, 2], [22, 2, 24, 2], [0, -6, 22, 3], [0, 12, 14, 2], [-98, 12, 12, 1], [100, 12, 12, 1]];
  var tones = ['#c6d2df', '#d6dfe9', '#e4ebf3', '#f1f5f9'];
  return `<g class="rk-smoke">${puffs.map(([x, y, r, k]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${tones[k]}"></circle>`).join('')}</g>`;
}

// In flight, the projects it leaves behind as coloured dots. `w`: width in px of the drawing (170 × 130).
export function starterRocketFlying(w) {
  var dots = [[16, 118, '#ffb020'], [44, 108, '#2f80ed'], [70, 92, '#e04fa0']]
    .map(([x, y, c]) => `<circle cx="${x}" cy="${y}" r="8" fill="#fff"></circle><circle cx="${x}" cy="${y}" r="5" fill="${c}"></circle>`)
    .join('');
  return `<svg class="rk-fly" width="${w}" height="${Math.round((w * 130) / 170)}" viewBox="0 0 170 130" aria-hidden="true"><path d="M2 122Q70 116 100 74" fill="none" stroke="#fff" stroke-width="3" stroke-dasharray="2 8" stroke-linecap="round"></path>${dots}<g transform="translate(99 75) rotate(40) scale(.47)">${starterRocketBody(true)}</g></svg>`;
}

// What stands on the pad: `state` idle | busy | done.
function starterRocketStage(state) {
  if (state === 'busy') return `${starterRocketPad(false)}<g transform="translate(0 -50) scale(.81)"><g class="rk-lift">${starterRocketBody(true)}</g></g>${starterRocketSmoke()}`;
  if (state === 'done') return starterRocketPad(false);
  return starterRocketPad(true) + starterRocketBody(false);
}

var STARTER_COTTAGE = '<svg class="cott" width="82" height="40" viewBox="0 0 82 40" aria-hidden="true"><path d="M5 18h32v22H5z" fill="#f1dcb8"></path><path d="M5 27h32M5 33h32M14 18v9M27 18v9M10 27v6M32 27v6" stroke="#d3b483" stroke-width="1"></path><path d="M0 20L21 3l21 17z" fill="#d0623a"></path><path d="M4 17h34M9 13h24M14 9h14" stroke="#9c3f1d" stroke-width="1" opacity=".5"></path><path d="M29 3h5v9l-5 -4z" fill="#a5533a"></path><path d="M17 28h8v12h-8z" fill="#7b4a22"></path><path class="win" d="M8 24h6v6H8zM28 24h6v6h-6z" fill="#cfeafc" stroke="#fff"></path><path d="M62 24h3v16h-3z" fill="#6e4027"></path><g fill="#5f9f35"><circle cx="56" cy="21" r="8"></circle><circle cx="71" cy="21" r="8"></circle><circle cx="63" cy="13" r="10"></circle></g><g fill="#86c84a"><circle cx="59" cy="12" r="4"></circle><circle cx="70" cy="17" r="3.500"></circle></g></svg>';

// The header's sky, 80 px over a 10 px grass bar, and the rocket: standing out of it on the full card (`tall`), at the
// header's height on the mini card.
export function starterCardScene(night, state, tall) {
  var [a, b, h1, h2, cl] = night ? ['#0d1a42', '#2a3d78', '#234b45', '#1a3a36', '#4a5f92'] : ['#7cc0f8', '#d3ecff', '#a9dc8e', '#7cc45f', '#fff'];
  var cloud = (cls) => `<svg class="cl ${cls}" width="46" height="30" viewBox="-23 -20 46 30" aria-hidden="true"><g fill="${cl}"><circle cx="-14" cy="0" r="8"></circle><circle cx="0" cy="-6" r="12"></circle><circle cx="14" cy="-1" r="9"></circle><rect x="-22" y="0" width="45" height="8" rx="4"></rect></g></svg>`;
  var stars = night
    ? `<svg class="stars" viewBox="0 0 460 80" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><g fill="#fff" opacity=".8">${[[190, 14], [214, 34], [248, 10], [300, 26], [338, 12], [420, 18], [440, 44], [282, 50]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.2"></circle>`).join('')}</g></svg>`
    : '';
  var sky = `<div class="rk-sky" style="background:linear-gradient(${a},${b})">${stars}${cloud('c1')}${cloud('c2')}<svg class="hill" viewBox="0 0 460 80" preserveAspectRatio="none" aria-hidden="true"><path d="M0 80V66Q90 48 200 62T460 52V80Z" fill="${h1}"></path><path d="M0 80V74Q150 60 280 71T460 66V80Z" fill="${h2}"></path></svg>${STARTER_COTTAGE}</div><i class="rk-grass"></i><i class="rk-fade"></i>`;
  if (tall) {
    var flying = state === 'done' ? `<g transform="translate(54 104) rotate(52) scale(.56)">${starterRocketBody(true)}</g>` : '';
    return `${sky}<svg class="rk ${state}" viewBox="0 0 180 190" aria-hidden="true"><g transform="translate(84 170) scale(.74)">${starterRocketStage(state)}</g>${flying}</svg>`;
  }
  var trail = [[16, 64, '#ffb020'], [41, 59, '#2f80ed'], [64, 50, '#e04fa0']].map(([x, y, c]) => `<circle cx="${x}" cy="${y}" r="8" fill="#fff"></circle><circle cx="${x}" cy="${y}" r="5.500" fill="${c}"></circle>`).join('');
  var stage = state === 'done'
    ? `<path d="M0 66Q60 62 88 42" stroke="#fff" stroke-width="2.500" stroke-dasharray="1 6" stroke-linecap="round" fill="none"></path>${trail}<g transform="translate(96 54) rotate(58) scale(.36)">${starterRocketBody(true)}</g>`
    : `<g transform="translate(102 78) scale(.355)">${starterRocketStage(state)}</g>`;
  return `${sky}<svg class="rk mini ${state}" viewBox="0 0 170 80" aria-hidden="true">${stage}</svg>`;
}

export var STARTER_ROCKET_CSS = `
  .rk-fly { display:block; overflow:visible; }
  .rk-fire { transform-box:fill-box; transform-origin:50% 0; animation:rk-fire .6s ease-in-out infinite alternate; }
  .rk-lift { animation:rk-lift 2.4s ease-in-out infinite; }
  .rk-smoke { transform-box:fill-box; transform-origin:50% 100%; animation:rk-smoke 2.4s ease-in-out infinite; }
  @keyframes rk-fire { from { transform:scaleY(.86); } to { transform:scaleY(1.08); } }
  @keyframes rk-lift { 0%,100% { transform:translateY(8px); } 50% { transform:translateY(-10px); } }
  @keyframes rk-smoke { 0%,100% { transform:scale(.94); } 50% { transform:scale(1.05); } }
  @media (prefers-reduced-motion: reduce) { .rk-fire, .rk-lift, .rk-smoke { animation:none; } }
`;
