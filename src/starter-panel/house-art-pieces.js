// What the drawings of the houses are made of: ids, gradients, clouds and trees.
// Every id is short here: house-art.js makes them those of one drawing.
let haCount = 0;
/** A new id; the count starts again with each drawing, so that the same house gives the same markup. */
const haUid = () => `u${haCount++}`;
export const haStart = () => {
  haCount = 0;
};
export const haId = haUid;
export const haRng = (s) => () => ((s = (s * 16807) % 2147483647) / 2147483647);
export const haR = (n) => +n.toFixed(1);
export const haRad = (id, a, b, o = 1) => `<radialGradient id="${id}"><stop offset="0" stop-color="${a}" stop-opacity="${o}"/><stop offset="1" stop-color="${b}" stop-opacity="0"/></radialGradient>`;
export const haLg = (id, a, b, h) => `<linearGradient id="${id}" x1="0" y1="0" x2="${h ? 1 : 0}" y2="${h ? 0 : 1}"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
// A cloud and a tree, for the landscapes.
export const haPuff = (x, y, s, o = 0.95) => `<g transform="translate(${x} ${y}) scale(${s})" opacity="${o}"><path d="M-46 8Q-48 -6 -32 -8Q-30 -24 -12 -22Q-2 -36 14 -28Q28 -30 32 -14Q48 -12 46 2Q44 10 32 10H-34Q-44 11 -46 8Z" fill="#fff"/><path d="M-44 7Q-20 1 0 4T45 3Q43 10 32 10H-34Q-44 11 -44 7Z" fill="#d6e6f2"/></g>`;
export const haLeafy = (x, y, s, seed, C = ["#3f7a3c", "#4f8f45", "#64a653", "#7dbb63"], trunk = "#6b4a30") => { const r = haRng(seed); let b = ""; for (let k = 0; k < 46; k++) { const a = r() * 6.28, d = Math.sqrt(r()) * 34, px = Math.cos(a) * d, py = -76 + Math.sin(a) * d * 0.86; b += `<ellipse cx="${haR(px)}" cy="${haR(py)}" rx="${haR(8 + r() * 6)}" ry="${haR(7 + r() * 4)}" fill="${C[Math.min(3, Math.max(0, Math.floor(((-py - 44) / 66) * 3 + r())))]}"/>`; } return `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cy="1" rx="30" ry="4" fill="#1d3a1a" opacity=".22"/><path d="M-5 2Q-3 -26 -4 -52L4 -52Q3 -24 6 2Z" fill="${trunk}"/><path d="M-2 -36L-17 -58M2 -40L16 -62" stroke="${trunk}" stroke-width="3.500"/><circle cy="-76" r="34" fill="${C[0]}"/>${b}</g>`; };
