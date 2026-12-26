// ── What hangs on the walls of a room: what was found in it, and its projects ──
export const starterFound = (list) => (list?.length ? `<div class="found">${list.map((x) => `<span><i></i>${window.Starter.esc(x)}</span>`).join('')}</div>` : '');

/** A project as a tablet on the wall: the top of its screenshot, ticked or not. */
export function starterTablet(panel, t, p, cls = '') {
  const S = window.Starter;
  const installed = panel._data.status?.[p.slug] === 'installed';
  const sel = panel._sel?.has(p.slug);
  const shot = panel._thumb(t, p) || `<span class="noshot">${S.projectIcon(p.icon, p.accent, 24)}<b>${S.esc(p.title)}</b></span>`;
  const face = (mark, icon) => `<span class="f">${shot}</span><span class="mk ${mark}">${S.svg(icon, 17)}</span>`;
  if (installed) return `<span class="tabl ${cls}" title="${S.esc(`${p.title} · ${t.st_installed}`)}">${face('ok', 'check')}</span>`;
  const label = S.esc(S.format(sel ? t.unselect : t.select, { name: p.title }));
  return `<button class="tabl ${cls}" data-sel="${S.esc(p.slug)}" role="checkbox" aria-checked="${sel ? 'true' : 'false'}" aria-label="${label}" title="${S.esc(p.title)}">${face(sel ? 'on' : 'off', sel ? 'check' : 'plus')}</button>`;
}
