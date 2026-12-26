// ── What's new, when nothing is ──
// The cat sleeps on the empty mailbox. Since the last visit: the last 7 days are shown under it; without anything there
// either, or over the period asked, two recommended projects to discover.

const STARTER_QUIET_PICKS = 2;

export const starterQuiet = (news) => !news.projects.length && !news.releases.length;

function starterQuietParcel(panel, t, p, note) {
  const S = window.Starter;
  const shot = panel._thumb(t, p);
  return `<article class="parcel" style="--c:${S.esc(p.accent)}">${shot ? `<div class="show low">${shot}</div>` : ''}<div class="body"><div class="top">${S.projectIcon(p.icon, p.accent, 36)}<div class="grow"><h3>${S.esc(p.title)}</h3>${note}</div></div>
    <div class="ft" style="margin-top:12px">${panel._choice(t, p)}<span class="grow"></span>${panel._infoBtn(t, p)}</div></div></article>`;
}

function starterQuietWeek(panel, t, week) {
  const S = window.Starter;
  const day = (date) => `<span class="sub">${S.esc(S.date(panel._hass, date))}</span>`;
  const projects = week.projects.map((slug) => panel._project(slug)).filter(Boolean);
  const rows = week.releases
    .filter((r) => panel._project(r.slug))
    .map((r) => {
      const p = panel._project(r.slug);
      const act = r.update
        ? `<button class="btn acc" data-update="${S.esc(r.slug)}">${S.svg('update')}${S.esc(S.format(t.update_to, { version: r.version }))}</button>`
        : `<span class="ok-line" role="img" aria-label="${S.esc(t.up_to_date)}" title="${S.esc(t.up_to_date)}">${S.svg('checkCircle')}</span>`;
      return `<li>${S.projectIcon(p.icon, p.accent, 36)}<div class="grow"><b>${S.esc(p.title)}</b>${r.version ? ` <span class="chip rec">${S.esc(r.version)}</span>` : ''}<span class="sub">${S.esc((r.features || []).join(' · '))}</span></div>${day(r.date)}${act}</li>`;
    });
  if (!projects.length && !rows.length) return '';
  const small = (key, n) => `<h3 class="qh">${S.esc(panel._plural(key, n))}</h3>`;
  return `<div class="gh" style="padding:6px 0 0"><h2>${S.esc(t.last_7_days)}</h2></div>
    ${projects.length ? `${small('n_new_projects', projects.length)}<div class="news">${projects.map((p) => starterQuietParcel(panel, t, p, week.dates?.[p.slug] ? day(week.dates[p.slug]) : '')).join('')}</div>` : ''}
    ${rows.length ? `${small('n_new_features', rows.length)}<section class="box"><ul class="last">${rows.join('')}</ul></section>` : ''}`;
}

function starterQuietPicks(panel, t) {
  const S = window.Starter;
  const all = panel._recommendedSlugs().map((slug) => panel._project(slug)).filter(Boolean);
  if (!all.length) return '';
  const fits = panel._data.fits || {};
  const parcels = all.slice(0, STARTER_QUIET_PICKS).map((p) => {
    const why = (fits[p.slug]?.reasons || []).slice(0, 2).join(', ');
    return starterQuietParcel(panel, t, p, why ? `<span class="chip ok">${S.svg('check', 14)}${S.esc(S.format(t.fits_reason, { why }))}</span>` : '');
  });
  return `<div class="gh" style="padding:6px 0 0"><h2>${S.esc(t.to_discover)}</h2></div><div class="news">${parcels.join('')}</div>
    <button class="btn" style="align-self:flex-start" data-tab-go="recommend">${S.esc(panel._plural('panel_sub_recommended', all.length))}${S.svg('arrowRight')}</button>`;
}

/** The main column of What's new. `week`: the last 7 days, null until they are known. */
export function starterQuietNews(panel, t, pills, news, week, night) {
  const S = window.Starter;
  const visit = panel._period === 'visit';
  const recent = visit && week ? starterQuietWeek(panel, t, week) : '';
  const since = S.date(panel._hass, String(news.since || '').slice(0, 10));
  // « 14 déc. » ends with the full stop of the sentence
  const said = visit && (!week || recent) ? S.format(t.quiet_since, { date: since }) : S.format(t.quiet_days, { n: visit ? 7 : panel._period });
  const mine = Object.values(panel._data.installed || {});
  const current = mine.length && !mine.some((i) => i.update) ? `<span class="chip ok">${S.svg('check', 14)}${S.esc(t.quiet_up_to_date)}</span>` : '';
  return `<section class="box just"><div class="quiet"><img loading="lazy" src="${S.art('scene-quiet', night)}" alt=""><div class="qt"><h2>${S.esc(t.quiet_title)}</h2><p>${S.esc(said.replace('..', '.'))}<br>${S.esc(t.quiet_cat)}</p>${current}</div></div><div class="grass"></div>
      <div class="bar" style="padding-bottom:14px"><div class="pills">${pills}</div></div></section>
    ${recent || (visit && !week ? '' : starterQuietPicks(panel, t))}`;
}
