"""Starter's state: the catalogue, the scan of the home, what fits, what is installed, what is new.

One manager per config entry (the integration allows a single one), in `entry.runtime_data`. It reads the
site's catalogue and news at start and every 12 hours, scans the home at start and again a few seconds after the
registries change, and tells the panel, the cards and the sensors (dispatcher signal) when something changed. What must
survive a restart is stored: the last catalogue and news read (a restart without network still has them), hidden
projects and the last visit of What's new.
"""

from __future__ import annotations

import asyncio
import contextlib
import logging
from collections.abc import Callable
from datetime import datetime, timedelta
from typing import Any

from awesomeversion import AwesomeVersion, AwesomeVersionException
from homeassistant.config_entries import ConfigEntry
from homeassistant.const import EVENT_HOMEASSISTANT_STARTED
from homeassistant.core import CALLBACK_TYPE, Event, HomeAssistant, callback
from homeassistant.helpers import area_registry as ar
from homeassistant.helpers import device_registry as dr
from homeassistant.helpers import entity_registry as er
from homeassistant.helpers import floor_registry as fr
from homeassistant.helpers.dispatcher import async_dispatcher_send
from homeassistant.helpers.event import async_call_later, async_track_time_interval
from homeassistant.helpers.storage import Store
from homeassistant.util import dt as dt_util

from . import catalog as cat
from . import marketplace as mp
from .const import (
    CATALOG_INTERVAL,
    CATALOG_STALE,
    CONF_BADGE,
    CONF_HIDE_HEADER,
    CONF_HOUSE_STYLE,
    CONF_NEWS_FIT_ONLY,
    CONF_NOTIFY,
    CONF_PHONE_HEADER,
    CONF_ROOM_HIDDEN,
    CONF_ROOM_LEVELS,
    CONF_ROOM_ORDER,
    CONF_ROOM_TYPES,
    DEFAULT_BADGE,
    DEFAULT_NEWS_FIT_ONLY,
    DOMAIN,
    EVENT_INSTALLED,
    EVENT_NEWS,
    HOUSE_STYLES,
    NEWS_DEFAULT_DAYS,
    RESCAN_DELAY,
    SIGNAL_UPDATE,
    STORAGE_KEY,
    STORAGE_VERSION,
)
from .dashboard import plan
from .scanner import Fit, Home, found_by_area, match, scan

_LOGGER = logging.getLogger(__name__)

# Least time between two news notifications on the phones chosen in the settings.
NOTIFY_EVERY = timedelta(days=7)


def newer(candidate: str | None, current: str | None) -> bool:
    """True when `candidate` is a later version than `current` (unknown versions are never newer)."""
    if not candidate or not current:
        return False
    try:
        return AwesomeVersion(candidate.lstrip("v")) > AwesomeVersion(current.lstrip("v"))
    except AwesomeVersionException:
        return False


def news_key(item: dict[str, Any]) -> str:
    """What identifies a news item once seen or told: the project for a new one, project@version for a release."""
    return f"new:{item['slug']}" if item["kind"] == "new" else f"{item['slug']}@{item.get('version') or item['date']}"


class StarterManager:
    """The state of Starter for one config entry."""

    def __init__(self, hass: HomeAssistant, entry: ConfigEntry) -> None:
        self.hass = hass
        self.entry = entry
        self._store: Store[dict[str, Any]] = Store(hass, STORAGE_VERSION, STORAGE_KEY)
        self._stored: dict[str, Any] = {}
        self.catalog: dict[str, Any] = {"categories": [], "projects": []}
        # Bumped whenever the catalogue changes: the panel's subscription sends it again only then
        self.catalog_rev = 0
        self.news_items: list[dict[str, Any]] = []
        self.online: dict[str, Any] = {"ok": None, "at": None, "error": None}
        self.home: Home | None = None
        self.fits: dict[str, Fit] = {}
        self._found: dict[str, list[str]] = {}  # area id → what was found in it
        self.installed: dict[str, dict[str, Any]] = {}
        self.job: mp.InstallJob | None = None
        self.scanned_at: datetime | None = None
        self._unsubs: list[CALLBACK_TYPE] = []
        self._rescan: CALLBACK_TYPE | None = None
        self._tasks: set[asyncio.Task] = set()
        self._disk_domains: set[str] = set()
        self._reading: asyncio.Task | None = None

    # ── Options ──
    def option(self, key: str, default: Any) -> Any:
        return self.entry.options.get(key, default)

    @property
    def hidden(self) -> set[str]:
        return set(self._stored.get("hidden", []))

    # ── Lifecycle ──
    async def async_setup(self) -> None:
        self._stored = await self._store.async_load() or {}
        cached = self._stored.get("catalog") or {}
        if cached.get("data"):
            with contextlib.suppress(cat.CatalogError):
                self.catalog = cat.clean(cached["data"])
                self.catalog_rev += 1
                self.online = {"ok": True, "at": cached.get("at"), "error": None}
        with contextlib.suppress(cat.CatalogError):
            self.news_items = cat.clean_news({"items": self._stored.get("news") or []})
        await self.async_scan(notify=False)

        for event in (
            er.EVENT_ENTITY_REGISTRY_UPDATED,
            dr.EVENT_DEVICE_REGISTRY_UPDATED,
            ar.EVENT_AREA_REGISTRY_UPDATED,
            fr.EVENT_FLOOR_REGISTRY_UPDATED,
        ):
            self._unsubs.append(self.hass.bus.async_listen(event, self._schedule_rescan))
        self._unsubs.append(async_track_time_interval(self.hass, self._interval_refresh, CATALOG_INTERVAL))
        if self.hass.is_running:
            self._start(self.async_refresh_catalog())
        else:
            self._unsubs.append(self.hass.bus.async_listen_once(EVENT_HOMEASSISTANT_STARTED, self._started))

    async def async_unload(self) -> None:
        for unsub in self._unsubs:
            unsub()
        self._unsubs.clear()
        if self._rescan:
            self._rescan()
            self._rescan = None
        for task in list(self._tasks):
            task.cancel()
        # A save still waiting (hidden projects, last visit) is written now: a reload must find it
        if self._stored:
            await self._store.async_save(self._stored)

    def _start(self, coro: Any) -> asyncio.Task:
        task = self.hass.async_create_background_task(coro, f"{DOMAIN} task")
        self._tasks.add(task)
        task.add_done_callback(self._tasks.discard)
        return task

    @callback
    def _started(self, _event: Event) -> None:
        # Resources and the Marketplace are loaded now: scan again, then read the online catalogue
        self._start(self._after_start())

    async def _after_start(self) -> None:
        await self.async_scan()
        await self.async_refresh_catalog()

    @callback
    def _interval_refresh(self, _now: datetime) -> None:
        self._start(self.async_refresh_catalog())

    @callback
    def _schedule_rescan(self, _event: Event) -> None:
        if self._rescan:
            self._rescan()
        self._rescan = async_call_later(self.hass, RESCAN_DELAY, self._do_rescan)

    @callback
    def _do_rescan(self, _now: datetime) -> None:
        self._rescan = None
        self._start(self.async_scan())

    def _save(self) -> None:
        self._store.async_delay_save(lambda: self._stored, 2)

    @callback
    def changed(self) -> None:
        async_dispatcher_send(self.hass, SIGNAL_UPDATE)

    # ── Catalogue, scan ──
    async def async_refresh_catalog(self) -> None:
        """Read the site's catalogue and news; on failure the last ones read stay."""
        first = not self.catalog["projects"]
        before = {p["slug"] for p in self.catalog["projects"]}
        try:
            fetched = await cat.async_fetch(self.hass)
        except cat.CatalogError as err:
            _LOGGER.debug("Online catalogue not read: %s", err)
            self.online = {**self.online, "ok": False, "error": str(err)}
            self.changed()
            return
        now = dt_util.utcnow().isoformat()
        self.online = {"ok": True, "at": now, "error": None}
        self._stored["catalog"] = {"data": fetched, "at": now}
        if fetched != self.catalog:
            self.catalog = fetched
            self.catalog_rev += 1
        try:
            cut = self.news_items
            self.news_items = await cat.async_fetch_news(self.hass)
            self._see_uncut(cut)
            self._stored["news"] = self.news_items
        except cat.CatalogError as err:
            # The catalogue is in: the news of the last read stay until the next one
            _LOGGER.debug("Online news not read: %s", err)
        self._save()
        added = set() if first else {p["slug"] for p in fetched["projects"]} - before
        self._compute()
        self.changed()
        if added:
            self.hass.bus.async_fire(EVENT_NEWS, {"projects": sorted(added)})
        await self._async_notify_news()

    @callback
    def refresh_if_stale(self) -> None:
        """The panel was opened: read the site again when the last read is not recent, in the background."""
        at = dt_util.parse_datetime(self.online.get("at") or "")
        if (at and dt_util.utcnow() - at < CATALOG_STALE) or (self._reading and not self._reading.done()):
            return
        self._reading = self._start(self.async_refresh_catalog())

    def _see_uncut(self, cut: list[dict[str, Any]]) -> None:
        """Up to 1.5.0 the list stopped at 200 items: the older ones, back in it, were there at the last visit. They
        show under 7 and 30 days, not as news since that visit (nor in the badge and the notification). Once only."""
        if self._stored.get("news_uncut"):
            return
        self._stored["news_uncut"] = True
        keys = self._stored.get("news_keys")
        if isinstance(keys, list) and cut:
            oldest = min(i["date"] for i in cut)
            self._stored["news_keys"] = sorted({*keys, *(news_key(i) for i in self.news_items if i["date"] <= oldest)})

    async def async_scan(self, notify: bool = True) -> None:
        self.home = scan(self.hass)
        self._disk_domains = await self.hass.async_add_executor_job(
            mp.custom_component_domains, self.hass.config.config_dir
        )
        self.scanned_at = dt_util.utcnow()
        self._compute()
        if notify:
            self.changed()

    def _compute(self) -> None:
        if self.home is None:
            return
        self.fits = {p["slug"]: match(self.home, p.get("rule")) for p in self.catalog["projects"]}
        # Kept: the state is sent at each step of an installation
        self._found = found_by_area(self.home, self.fits.values())
        market = mp.installed_versions(self.hass)
        resources = mp.resource_slugs(self.hass)
        loaded = set(self.home.integrations)
        installed: dict[str, dict[str, Any]] = {}
        for p in self.catalog["projects"]:
            slug = p["slug"]
            domain = (p.get("rule") or {}).get("domain")
            info = market.get(slug)
            on_disk = bool(domain and domain in self._disk_domains)
            if info is None and slug not in resources and not (domain and (domain in loaded or on_disk)):
                continue
            version = (info or {}).get("version")
            latest = (info or {}).get("available") or p.get("version")
            installed[slug] = {
                "version": version,
                "latest": latest,
                "update": newer(latest, version),
                "restart_needed": bool(domain and on_disk and domain not in loaded and p["kind"] == "integration"),
            }
        self.installed = installed

    # ── What the panel shows ──
    def status(self, slug: str) -> str:
        if slug in self.installed:
            return "installed"
        if slug in self.hidden:
            return "hidden"
        fit = self.fits.get(slug)
        if not fit or not fit.fits:
            return "other"
        project = next((p for p in self.catalog["projects"] if p["slug"] == slug), None)
        replaces = (project or {}).get("rule", {}).get("replaces") or []
        return "optional" if replaces else "recommended"

    def recommended(self) -> list[str]:
        return [p["slug"] for p in self.catalog["projects"] if self.status(p["slug"]) == "recommended"]

    def _seen(self) -> datetime:
        seen = self._stored.get("news_seen")
        parsed = dt_util.parse_datetime(seen) if isinstance(seen, str) else None
        return parsed or (dt_util.utcnow() - timedelta(days=NEWS_DEFAULT_DAYS))

    def news(self, since: datetime | None = None) -> dict[str, Any]:
        """The site's news: new projects not installed, and the feature releases of the installed ones (with whether
        the installed version is older). Without `since`, what was not seen yet: an item counts as seen once What's
        new showed it, whatever its date (a release of the day of the last visit, a project added to the site after
        its repository was created). Before the first visit, the last NEWS_DEFAULT_DAYS days."""
        seen_keys = None if since else self._stored.get("news_keys")
        seen = set(seen_keys) if isinstance(seen_keys, list) else None
        day = (since or self._seen()).date().isoformat()
        fit_only = self.option(CONF_NEWS_FIT_ONLY, DEFAULT_NEWS_FIT_ONLY)
        slugs = {p["slug"] for p in self.catalog["projects"]}
        projects: list[str] = []
        dates: dict[str, str] = {}
        releases: list[dict[str, Any]] = []
        badge: set[str] = set()
        unfit = Fit(False, [], [], [])
        for item in self.news_items:
            slug = item["slug"]
            key = news_key(item)
            if slug not in slugs or (key in seen if seen is not None else item["date"] < day):
                continue
            if item["kind"] == "new" and slug not in self.installed and slug not in projects:
                projects.append(slug)
                dates[slug] = item["date"]
                if not fit_only or self.fits.get(slug, unfit).fits:
                    badge.add(key)
            elif item["kind"] == "release" and slug in self.installed:
                installed = self.installed[slug].get("version")
                release = {**item, "update": newer(item.get("version"), installed)}
                releases.append(release)
                if release["update"]:
                    badge.add(key)
        return {
            "since": self._seen().isoformat() if since is None else since.isoformat(),
            "projects": projects,
            "dates": dates,
            "releases": releases,
            "features": sorted({r["slug"] for r in releases}),
            "count": len({k.split("@")[0].removeprefix("new:") for k in badge}),
            "keys": sorted(badge),
        }

    def state(self, with_catalog: bool = True) -> dict[str, Any]:
        """Everything the panel draws. Without the catalogue (about 130 kB) for the updates of a subscription that
        already sent it: install progress and rescans then cost a few kilobytes."""
        statuses = {p["slug"]: self.status(p["slug"]) for p in self.catalog["projects"]}
        out = {
            "catalog_rev": self.catalog_rev,
            "online": self.online,
            "scanned_at": self.scanned_at.isoformat() if self.scanned_at else None,
            "summary": self.home.summary() if self.home else {},
            "areas": self._areas(),
            "floors": self.home.floors if self.home else [],
            "fits": {slug: fit.as_dict() for slug, fit in self.fits.items()},
            "status": statuses,
            "installed": self.installed,
            "news": self.news(),
            "marketplace": mp.available(self.hass),
            "job": self.job.as_dict() if self.job else None,
            "options": {
                CONF_BADGE: self.option(CONF_BADGE, DEFAULT_BADGE),
                CONF_NEWS_FIT_ONLY: self.option(CONF_NEWS_FIT_ONLY, DEFAULT_NEWS_FIT_ONLY),
                CONF_NOTIFY: self.option(CONF_NOTIFY, []),
                CONF_HIDE_HEADER: self.option(CONF_HIDE_HEADER, "never"),
                CONF_PHONE_HEADER: self.option(CONF_PHONE_HEADER, "normal"),
                CONF_HOUSE_STYLE: self.option(CONF_HOUSE_STYLE, HOUSE_STYLES[0]),
                CONF_ROOM_TYPES: self.option(CONF_ROOM_TYPES, {}),
                CONF_ROOM_LEVELS: self.option(CONF_ROOM_LEVELS, {}),
                CONF_ROOM_ORDER: self.option(CONF_ROOM_ORDER, []),
                CONF_ROOM_HIDDEN: self.option(CONF_ROOM_HIDDEN, []),
            },
        }
        if with_catalog:
            out["catalog"] = self.catalog
        return out

    def _areas(self) -> list[dict[str, Any]]:
        """The areas with their floor and what was found in each."""
        if not self.home:
            return []
        return [{**area, "found": self._found.get(area["id"], [])} for area in self.home.areas.values()]

    def top(self, n: int = 5) -> list[dict[str, Any]]:
        """The first recommended projects, for the cards and the sensor's attributes."""
        out = []
        for slug in self.recommended()[:n]:
            p = next(x for x in self.catalog["projects"] if x["slug"] == slug)
            out.append(
                {
                    "slug": slug,
                    "title": p["title"],
                    "kind": p["kind"],
                    "icon": p["icon"],
                    "accent": p["accent"],
                    "image": p.get("image"),
                    "reasons": self.fits[slug].reasons,
                }
            )
        return out

    def installing(self) -> list[str]:
        job = self.job
        if not job or not job.running:
            return []
        return [s for s in job.slugs if s not in job.done and s not in job.failed]

    def job_steps(self) -> dict[str, Any] | None:
        """The installation under way, project by project, for the cards."""
        job = self.job
        if not job or not job.running:
            return None
        projects = {p["slug"]: p for p in self.catalog["projects"]}
        steps = []
        for slug in job.slugs:
            p = projects.get(slug, {})
            state = "waiting"
            if slug in job.done:
                state = "done"
            elif slug in job.failed:
                state = "failed"
            elif slug == job.current:
                state = "installing"
            steps.append(
                {
                    "slug": slug,
                    "title": p.get("title", slug),
                    "icon": p.get("icon"),
                    "accent": p.get("accent"),
                    "state": state,
                }
            )
        return {"done": len(job.done) + len(job.failed), "steps": steps}

    # ── Actions ──
    def set_hidden(self, slug: str, hidden: bool) -> None:
        current = self.hidden
        if hidden:
            current.add(slug)
        else:
            current.discard(slug)
        self._stored["hidden"] = sorted(current)
        self._save()
        self.changed()

    def news_seen(self) -> None:
        """What's new was shown: everything the site lists now is seen (kept to the items still listed)."""
        self._stored["news_seen"] = dt_util.utcnow().isoformat()
        self._stored["news_keys"] = sorted({news_key(i) for i in self.news_items})
        self._save()
        self.changed()

    def dashboard_plan(self, slugs: list[str], mode: str) -> dict[str, Any]:
        if self.home is None:
            return {"views": []}
        order, hidden = self.option(CONF_ROOM_ORDER, []), self.option(CONF_ROOM_HIDDEN, [])
        return plan(self.home, self.catalog, self.fits, slugs, mode, order, hidden)

    def install(self, slugs: list[str], on_done: Callable[[], None] | None = None) -> mp.InstallJob:
        """Start installing these projects (raises when a job runs or the Marketplace can't install)."""
        if self.job and self.job.running:
            raise mp.MarketplaceError("install_running")
        mp.manager(self.hass)
        kinds = {p["slug"]: p["kind"] for p in self.catalog["projects"]}
        wanted = [s for s in dict.fromkeys(slugs) if s in kinds]
        job = mp.InstallJob(slugs=wanted)
        self.job = job

        async def run() -> None:
            await mp.async_install(self.hass, job, kinds, self.changed)
            # A theme is read by the frontend at its next reload of the themes: done now, no restart needed
            if any(kinds.get(s) == "theme" for s in job.done) and self.hass.services.has_service(
                "frontend", "reload_themes"
            ):
                await self.hass.services.async_call("frontend", "reload_themes", {}, blocking=True)
            if job.done:
                self.hass.bus.async_fire(EVENT_INSTALLED, {"projects": job.done, "restart_needed": job.restart_needed})
            await self.async_scan()
            if on_done:
                on_done()

        self._start(run())
        self.changed()
        return job

    async def _async_notify_news(self) -> None:
        """Tell the chosen phones about news not told yet, once a week at most (never the same item twice)."""
        targets = [t for t in self.option(CONF_NOTIFY, []) or [] if isinstance(t, str)]
        if not targets:
            return
        news = self.news()
        told = set(self._stored.get("notified_keys") or [])
        fresh = [k for k in news["keys"] if k not in told]
        if not fresh:
            return
        last = dt_util.parse_datetime(self._stored.get("notified") or "")
        if last and dt_util.utcnow() - last < NOTIFY_EVERY:
            return
        titles = {p["slug"]: p["title"] for p in self.catalog["projects"]}
        slugs = list(dict.fromkeys(k.split("@")[0].removeprefix("new:") for k in fresh))
        message = ", ".join(titles[s] for s in slugs[:6] if s in titles)
        for target in targets:
            service = target.removeprefix("notify.")
            if not self.hass.services.has_service("notify", service):
                continue
            try:
                await self.hass.services.async_call(
                    "notify",
                    service,
                    {"title": "Starter", "message": message, "data": {"url": "/starter?tab=news"}},
                    blocking=False,
                )
            except Exception as err:  # noqa: BLE001 - a phone that can't be reached must not stop the refresh
                _LOGGER.warning("News notification to %s failed: %s", target, err)
        listed = {news_key(i) for i in self.news_items}
        self._stored["notified"] = dt_util.utcnow().isoformat()
        self._stored["notified_keys"] = sorted((told | set(fresh)) & listed)
        self._save()
