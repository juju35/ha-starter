// Starter's sidebar badge, loaded on every page: the news of What's new on the panel's sidebar item — new projects
// that fit the home and new features of installed projects with an update — in the accent colour, like Home
// Assistant's own notifications count. The count is the state of Starter's news sensor, found by its attributes,
// which Home Assistant keeps up to date; the badge follows it, and goes once What's new is opened. The last value is
// kept by the browser, so the sidebar shows it at once.
var STARTER_COUNT_KEY = 'starter-count';
var STARTER_EVERY_MS = 15000;
// The badge takes the accent colour; its text is white.
var STARTER_BADGE_COLOR = 'var(--primary-color, #3f51b5)';
// The news sensor carries these attributes; `badge` is false when the badge is turned off in the settings.
var STARTER_COUNT_ATTRS = ['features', 'since', 'badge'];

function starterBadgeSaved() {
  try {
    var n = parseInt(localStorage.getItem(STARTER_COUNT_KEY), 10);
    return Number.isFinite(n) && n > 0 ? n : 0;
  } catch (_err) {
    return 0;
  }
}
window.__starterBadgeCount ??= starterBadgeSaved();

// The Starter item in Home Assistant's sidebar, or null until the sidebar is drawn. The recent sidebar gives each
// item the id `sidebar-panel-<path>` and sets its href as a property (not an attribute), so the id is the reliable
// hook; `[href]` and `[data-panel]` catch the older sidebars (an <a> wrapping a paper-icon-item).
function starterSidebarItem() {
  var ha = document.querySelector('home-assistant')?.shadowRoot;
  var sidebar = ha?.querySelector('home-assistant-main')?.shadowRoot?.querySelector('ha-sidebar')?.shadowRoot;
  if (!sidebar) return null;
  return (
    sidebar.querySelector('#sidebar-panel-starter') ||
    sidebar.querySelector('[href="/starter"]') ||
    sidebar.querySelector('[data-panel="starter"]')
  );
}

// One badge span, styled as Home Assistant's own sidebar badge (class `badge`, so the sidebar's CSS places it and
// shows or hides it by slot and expanded state) but in the accent colour instead of the default.
function starterBadgeSpan(text, slot, key) {
  var el = document.createElement('span');
  el.className = 'badge starter-badge';
  el.slot = slot;
  el.dataset.key = key;
  el.textContent = text;
  // The start badge (shown collapsed, over the icon) is placed by Home Assistant's `ha-svg-icon + .badge` rule — but a
  // custom panel's sidebar icon is an <ha-icon>, not a bare <ha-svg-icon>, so that rule does not match and the badge
  // would sit in the start slot, beside the icon. Position it ourselves (over the icon, like Home Assistant's own: top
  // var(--ha-space-1), left 26px) so it never affects the row's layout; the end badge stays in flow at the trailing
  // edge. The host's expanded/collapsed opacity rules still show the right one by slot.
  var place = slot === 'start' ? 'position:absolute; top:var(--ha-space-1, 4px); left:26px; z-index:1; pointer-events:none; ' : '';
  el.style.cssText = `${place}display:inline-flex; justify-content:center; min-width:18px; height:18px; box-sizing:border-box; padding:0 5px; align-items:center; border-radius:9px; font-size:11px; font-weight:500; line-height:1; color:#fff; background:${STARTER_BADGE_COLOR};`;
  return el;
}

// The badge on the sidebar item: the number of things to deal with, like the notifications count; none when there is
// nothing. On the recent sidebar (ha-list-item-button / ha-md-list-item) it mirrors Home Assistant's own badge — a
// span in the start slot (shown when the sidebar is collapsed, over the icon) and one in the end slot (shown when
// expanded) — so the sidebar's CSS handles the placement and the collapsed/expanded switch. On the older sidebar (an
// <a>) a single span is placed at the right. Redrawn when Home Assistant rebuilds its items; unchanged, it writes
// nothing (so the observer below does not loop).
function starterBadgeRedraw() {
  var item = starterSidebarItem();
  if (!item) return false;
  var count = window.__starterBadgeCount;
  var spans = item.querySelectorAll(':scope > .starter-badge');
  if (!count) {
    for (var b of spans) b.remove();
    return true;
  }
  var text = count > 99 ? '99+' : String(count);
  var key = text;
  if (item.localName === 'a') {
    var badge = spans[0];
    if (badge && badge.dataset.key === key) return true;
    if (!badge) {
      badge = document.createElement('span');
      badge.className = 'starter-badge';
      item.style.position = 'relative';
      item.appendChild(badge);
    }
    badge.dataset.key = key;
    badge.textContent = text;
    badge.style.cssText = `position:absolute; right:12px; top:50%; transform:translateY(-50%); min-width:18px; height:18px; box-sizing:border-box; padding:0 5px; display:inline-flex; align-items:center; justify-content:center; border-radius:9px; font-size:11px; font-weight:500; line-height:1; pointer-events:none; z-index:1; color:#fff; background:${STARTER_BADGE_COLOR};`;
    return true;
  }
  if (spans.length === 2 && spans[0].dataset.key === key) return true;
  for (var old of spans) old.remove();
  // The start badge goes right after the icon, so the sidebar's `ha-svg-icon + .badge` rule places it over the icon.
  var icon = item.querySelector(':scope > ha-svg-icon[slot="start"]') || item.querySelector(':scope > ha-icon[slot="start"]');
  var start = starterBadgeSpan(text, 'start', key);
  if (icon) item.insertBefore(start, icon.nextSibling);
  else item.appendChild(start);
  item.appendChild(starterBadgeSpan(text, 'end', key));
  return true;
}

// Until the sidebar has drawn the item (it may come after this module): every 250 ms for 5 seconds
function starterBadgeRedrawSoon(tries = 20) {
  if (starterBadgeRedraw() || tries <= 1) return;
  setTimeout(() => starterBadgeRedrawSoon(tries - 1), 250);
}

// The sidebar rebuilds its items (opened, folded, panels changed): the badge is added again when it is dropped
function starterBadgeObserve() {
  var item = starterSidebarItem();
  var sidebar = item?.getRootNode();
  if (!sidebar) {
    setTimeout(starterBadgeObserve, 500);
    return;
  }
  if (sidebar.__starterBadgeObserved) return;
  sidebar.__starterBadgeObserved = true;
  new MutationObserver(() => {
    if (window.__starterBadgeRaf) return;
    window.__starterBadgeRaf = requestAnimationFrame(() => {
      window.__starterBadgeRaf = 0;
      starterBadgeRedraw();
    });
  }).observe(sidebar, { childList: true, subtree: true });
}

// The count: the badge drawn again when it changes, kept for the next page
function starterSetBadge(count) {
  count = Math.max(0, parseInt(count, 10) || 0);
  if (window.__starterBadgeCount === count) return;
  window.__starterBadgeCount = count;
  try {
    localStorage.setItem(STARTER_COUNT_KEY, String(count));
  } catch (_err) {
    // drawn anyway, not kept
  }
  starterBadgeRedraw();
}

// The news: the state of Starter's news sensor (the one sensor with all of STARTER_COUNT_ATTRS), 0 when its badge is
// off. The platform is checked too when the registry is loaded.
function starterCount(hass) {
  var states = hass?.states;
  if (!states) return 0;
  var total = 0;
  for (var id in states) {
    if (!id.startsWith('sensor.')) continue;
    var st = states[id];
    var attrs = st?.attributes;
    if (!attrs || !STARTER_COUNT_ATTRS.every((a) => a in attrs)) continue;
    if (hass.entities?.[id] && hass.entities[id].platform !== 'starter') continue;
    var n = Number(st.state);
    if (attrs.badge !== false && Number.isFinite(n)) total += n;
  }
  return total;
}

// The counts read from the sensors, reported for the sidebar badge
function starterFollow() {
  var hass = document.querySelector('home-assistant')?.hass;
  if (!hass?.user?.is_admin || document.hidden) return;
  starterSetBadge(starterCount(hass));
}

if (!window.__starterBadge_init) {
  window.__starterBadge_init = true;
  starterBadgeRedrawSoon();
  starterBadgeObserve();
  // The counts read a few seconds after the page, once Home Assistant has drawn it, then every 15 seconds
  setTimeout(starterFollow, 3000);
  setInterval(starterFollow, STARTER_EVERY_MS);
}
