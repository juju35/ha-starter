"""Starter: looks at the home, recommends the ha-* cards and integrations that fit, installs them with the
Marketplace and builds a starter dashboard. A sidebar panel (administrators) and two Lovelace cards."""

from __future__ import annotations

import hashlib
import logging
from datetime import timedelta
from pathlib import Path
from typing import Any

import voluptuous as vol
from homeassistant.components import frontend, panel_custom, websocket_api
from homeassistant.components.frontend import add_extra_js_url
from homeassistant.components.http import StaticPathConfig
from homeassistant.config_entries import ConfigEntry, ConfigEntryState
from homeassistant.const import EVENT_HOMEASSISTANT_STARTED, Platform
from homeassistant.core import Event, HomeAssistant, ServiceCall, callback
from homeassistant.exceptions import HomeAssistantError, ServiceValidationError
from homeassistant.helpers import config_validation as cv
from homeassistant.helpers.dispatcher import async_dispatcher_connect
from homeassistant.helpers.service import async_register_admin_service
from homeassistant.helpers.typing import ConfigType
from homeassistant.loader import async_get_integration
from homeassistant.util import dt as dt_util

from .config_flow import clean_options, notify_choices
from .const import (
    BADGE_FILENAME,
    CARD_FILENAME,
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
    DOMAIN,
    FRONTEND_URL,
    HIDE_HEADER_CHOICES,
    HOUSE_STYLES,
    NAME,
    PANEL_ELEMENT,
    PANEL_FILENAME,
    PANEL_ICON,
    PANEL_URL_PATH,
    PHONE_HEADERS,
    ROOM_LEVELS,
    ROOM_TYPES,
    SERVICE_REFRESH_CATALOG,
    SERVICE_SCAN,
    SIGNAL_UPDATE,
)
from .dashboard import MODES
from .manager import StarterManager
from .marketplace import MarketplaceError

_LOGGER = logging.getLogger(__name__)

PLATFORMS = [Platform.SENSOR]
FRONTEND_DIR = Path(__file__).parent / "frontend"
CONFIG_SCHEMA = cv.config_entry_only_config_schema(DOMAIN)
SLUG_LIST = vol.All([vol.All(str, vol.Match(r"^ha-[a-z0-9-]+$"))], vol.Length(max=200))

type StarterConfigEntry = ConfigEntry[StarterManager]


async def async_setup(hass: HomeAssistant, config: ConfigType) -> bool:
    """Serve the cards, the panel and the sidebar badge; register the services and websocket commands once."""
    await hass.http.async_register_static_paths([StaticPathConfig(FRONTEND_URL, str(FRONTEND_DIR), True)])
    await _async_register_card(hass)
    _base, badge_url = await _file_url(hass, BADGE_FILENAME)
    add_extra_js_url(hass, badge_url)

    for command in (
        ws_state,
        ws_subscribe,
        ws_scan,
        ws_refresh,
        ws_hide,
        ws_install,
        ws_restart,
        ws_news,
        ws_news_seen,
        ws_settings,
        ws_update_settings,
        ws_dashboard_plan,
    ):
        websocket_api.async_register_command(hass, command)

    async def scan(_call: ServiceCall) -> None:
        await _manager(hass).async_scan()

    async def refresh(_call: ServiceCall) -> None:
        manager = _manager(hass)
        await manager.async_refresh_catalog()
        if manager.online.get("ok") is False:
            raise HomeAssistantError(
                translation_domain=DOMAIN,
                translation_key="catalog_failed",
                translation_placeholders={"error": str(manager.online.get("error") or "?")},
            )

    async_register_admin_service(hass, DOMAIN, SERVICE_SCAN, scan)
    async_register_admin_service(hass, DOMAIN, SERVICE_REFRESH_CATALOG, refresh)
    return True


async def _file_url(hass: HomeAssistant, filename: str) -> tuple[str, str]:
    """Base URL of a frontend file, and the same URL versioned with the file's hash for the browser cache."""
    path = FRONTEND_DIR / filename
    digest = await hass.async_add_executor_job(
        lambda: hashlib.md5(path.read_bytes(), usedforsecurity=False).hexdigest()[:8]
    )
    base_url = f"{FRONTEND_URL}/{filename}"
    return base_url, f"{base_url}?v={digest}"


def _lovelace_resources(lovelace: Any) -> tuple[Any, str]:
    """Lovelace resources and their mode: hass.data["lovelace"] is a dict before 2025.2, then a dataclass."""
    if isinstance(lovelace, dict):
        return lovelace.get("resources"), lovelace.get("resource_mode", lovelace.get("mode", "storage"))
    return getattr(lovelace, "resources", None), getattr(
        lovelace, "resource_mode", getattr(lovelace, "mode", "storage")
    )


async def _async_register_card(hass: HomeAssistant) -> None:
    """Add the cards to the dashboard resources (YAML mode: loaded on every page instead)."""
    base_url, url = await _file_url(hass, CARD_FILENAME)

    async def register(_event: Event | None = None) -> None:
        resources, mode = _lovelace_resources(hass.data.get("lovelace"))
        if resources is None or mode != "storage":
            add_extra_js_url(hass, url)
            return
        try:
            if not resources.loaded:
                await resources.async_load()
                resources.loaded = True
            existing = [item for item in resources.async_items() if item.get("url", "").split("?")[0] == base_url]
            if not existing:
                await resources.async_create_item({"res_type": "module", "url": url})
            elif existing[0].get("url") != url:
                await resources.async_update_item(existing[0]["id"], {"res_type": "module", "url": url})
            for duplicate in existing[1:]:
                await resources.async_delete_item(duplicate["id"])
        except Exception as err:  # noqa: BLE001
            _LOGGER.warning(
                "Could not add the Starter cards to dashboard resources (%s). Add %s manually "
                "in Settings > Dashboards > Resources (JavaScript module)",
                err,
                url,
            )
            add_extra_js_url(hass, url)

    if hass.is_running:
        await register()
    else:
        hass.bus.async_listen_once(EVENT_HOMEASSISTANT_STARTED, register)


async def _async_register_panel(hass: HomeAssistant) -> None:
    if PANEL_URL_PATH in hass.data.get(frontend.DATA_PANELS, {}):
        return
    _base, url = await _file_url(hass, PANEL_FILENAME)
    # The panel reuses the card file's helpers and translations: it imports the same versioned URL.
    _base, card_url = await _file_url(hass, CARD_FILENAME)
    await panel_custom.async_register_panel(
        hass,
        frontend_url_path=PANEL_URL_PATH,
        webcomponent_name=PANEL_ELEMENT,
        sidebar_title=NAME,
        sidebar_icon=PANEL_ICON,
        module_url=url,
        # Installing projects and creating dashboards: administrators only
        require_admin=True,
        # The version tells a page opened before an update that its helpers are the ones of the previous version
        config={"card_url": card_url, "version": str((await async_get_integration(hass, DOMAIN)).version or "")},
    )


async def async_setup_entry(hass: HomeAssistant, entry: StarterConfigEntry) -> bool:
    manager = StarterManager(hass, entry)
    await manager.async_setup()
    entry.runtime_data = manager
    await hass.config_entries.async_forward_entry_setups(entry, PLATFORMS)
    entry.async_on_unload(entry.add_update_listener(_async_options_updated))
    await _async_register_panel(hass)
    return True


async def async_unload_entry(hass: HomeAssistant, entry: StarterConfigEntry) -> bool:
    unloaded = await hass.config_entries.async_unload_platforms(entry, PLATFORMS)
    if unloaded:
        await entry.runtime_data.async_unload()
        if not any(e for e in _loaded_entries(hass) if e.entry_id != entry.entry_id):
            frontend.async_remove_panel(hass, PANEL_URL_PATH)
    return unloaded


async def _async_options_updated(_hass: HomeAssistant, entry: StarterConfigEntry) -> None:
    """Options are read when used: no reload, so an installation under way goes on."""
    entry.runtime_data.changed()


def _loaded_entries(hass: HomeAssistant) -> list[StarterConfigEntry]:
    return [e for e in hass.config_entries.async_entries(DOMAIN) if e.state is ConfigEntryState.LOADED]


def _manager(hass: HomeAssistant) -> StarterManager:
    entries = _loaded_entries(hass)
    if not entries:
        raise ServiceValidationError(translation_domain=DOMAIN, translation_key="not_loaded")
    return entries[0].runtime_data


def _ws_manager(connection: websocket_api.ActiveConnection, msg: dict[str, Any], hass: HomeAssistant):
    try:
        return _manager(hass)
    except ServiceValidationError:
        connection.send_error(msg["id"], "not_loaded", "Starter is not set up")
        return None


# Every command is for administrators: the panel is theirs (require_admin), and the cards read the sensors.
@websocket_api.require_admin
@websocket_api.websocket_command({vol.Required("type"): "starter/state"})
@callback
def ws_state(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    """Everything the panel draws."""
    if manager := _ws_manager(connection, msg, hass):
        connection.send_result(msg["id"], manager.state())


@websocket_api.require_admin
@websocket_api.websocket_command({vol.Required("type"): "starter/subscribe"})
@callback
def ws_subscribe(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    """The panel's state now, then again at every change (scan, catalogue, install progress)."""
    manager = _ws_manager(connection, msg, hass)
    if manager is None:
        return

    sent_rev: list[int | None] = [None]  # catalogue revision this connection has: sent again only when it changes

    @callback
    def send() -> None:
        current = _loaded_entries(hass)
        if not current:
            return
        m = current[0].runtime_data
        state = m.state(with_catalog=sent_rev[0] != m.catalog_rev)
        sent_rev[0] = m.catalog_rev
        connection.send_message(websocket_api.event_message(msg["id"], state))

    connection.subscriptions[msg["id"]] = async_dispatcher_connect(hass, SIGNAL_UPDATE, send)
    connection.send_result(msg["id"])
    send()
    # What the site published since the last read comes with the next message
    manager.refresh_if_stale()


@websocket_api.require_admin
@websocket_api.websocket_command({vol.Required("type"): "starter/scan"})
@websocket_api.async_response
async def ws_scan(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    if manager := _ws_manager(connection, msg, hass):
        await manager.async_scan()
        manager.refresh_if_stale()
        connection.send_result(msg["id"])


@websocket_api.require_admin
@websocket_api.websocket_command({vol.Required("type"): "starter/catalog/refresh"})
@websocket_api.async_response
async def ws_refresh(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    if manager := _ws_manager(connection, msg, hass):
        await manager.async_refresh_catalog()
        connection.send_result(msg["id"], manager.online)


@websocket_api.require_admin
@websocket_api.websocket_command(
    {
        vol.Required("type"): "starter/hide",
        vol.Required("slug"): vol.Match(r"^ha-[a-z0-9-]+$"),
        vol.Required("hidden"): bool,
    }
)
@callback
def ws_hide(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    """« Not for me »: a project hidden from the recommendations (or shown again)."""
    if manager := _ws_manager(connection, msg, hass):
        manager.set_hidden(msg["slug"], msg["hidden"])
        connection.send_result(msg["id"])


@websocket_api.require_admin
@websocket_api.websocket_command({vol.Required("type"): "starter/install", vol.Required("slugs"): SLUG_LIST})
@callback
def ws_install(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    """Install projects with the Marketplace, one after the other; progress comes with starter/subscribe."""
    manager = _ws_manager(connection, msg, hass)
    if manager is None:
        return
    try:
        job = manager.install(msg["slugs"])
    except MarketplaceError as err:
        connection.send_error(msg["id"], err.key, str(err) or err.key)
        return
    connection.send_result(msg["id"], job.as_dict())


@websocket_api.require_admin
@websocket_api.websocket_command({vol.Required("type"): "starter/restart"})
@websocket_api.async_response
async def ws_restart(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    """Restart Home Assistant once the integrations are installed (the user asked for it in the panel)."""
    connection.send_result(msg["id"])
    await hass.services.async_call("homeassistant", "restart", {}, blocking=False, context=connection.context(msg))


@websocket_api.require_admin
@websocket_api.websocket_command(
    {vol.Required("type"): "starter/news", vol.Optional("days"): vol.All(int, vol.Range(min=1, max=90))}
)
@callback
def ws_news(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    """What's new since the last visit, or over the last `days` days."""
    if manager := _ws_manager(connection, msg, hass):
        since = dt_util.utcnow() - timedelta(days=msg["days"]) if "days" in msg else None
        connection.send_result(msg["id"], manager.news(since))


@websocket_api.require_admin
@websocket_api.websocket_command({vol.Required("type"): "starter/news/seen"})
@callback
def ws_news_seen(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    """What's new was opened: its news are seen, the sidebar badge goes."""
    if manager := _ws_manager(connection, msg, hass):
        manager.news_seen()
        connection.send_result(msg["id"])


@websocket_api.require_admin
@websocket_api.websocket_command({vol.Required("type"): "starter/settings"})
@callback
def ws_settings(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    entries = _loaded_entries(hass)
    if not entries:
        connection.send_error(msg["id"], "not_loaded", "Starter is not set up")
        return
    options = clean_options(dict(entries[0].options))
    connection.send_result(
        msg["id"], {"options": options, "notify_services": notify_choices(hass, options[CONF_NOTIFY])}
    )


@websocket_api.require_admin
@websocket_api.websocket_command(
    {
        vol.Required("type"): "starter/settings/update",
        vol.Required("options"): vol.Schema(
            {
                vol.Optional(CONF_BADGE): bool,
                vol.Optional(CONF_NEWS_FIT_ONLY): bool,
                vol.Optional(CONF_NOTIFY): [str],
                vol.Optional(CONF_HIDE_HEADER): vol.In(HIDE_HEADER_CHOICES),
                vol.Optional(CONF_PHONE_HEADER): vol.In(PHONE_HEADERS),
                vol.Optional(CONF_HOUSE_STYLE): vol.In(HOUSE_STYLES),
                vol.Optional(CONF_ROOM_TYPES): {str: vol.In(ROOM_TYPES)},
                vol.Optional(CONF_ROOM_LEVELS): {str: vol.In(ROOM_LEVELS)},
                vol.Optional(CONF_ROOM_ORDER): [str],
                vol.Optional(CONF_ROOM_HIDDEN): [str],
            }
        ),
    }
)
@callback
def ws_update_settings(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    """Save the options from the panel; the panel, the cards and the sensors follow without a reload."""
    entries = _loaded_entries(hass)
    if not entries:
        connection.send_error(msg["id"], "not_loaded", "Starter is not set up")
        return
    entry = entries[0]
    options = clean_options({**entry.options, **msg["options"]})
    hass.config_entries.async_update_entry(entry, options=options)
    connection.send_result(msg["id"], {"options": options})


@websocket_api.require_admin
@websocket_api.websocket_command(
    {
        vol.Required("type"): "starter/dashboard/plan",
        vol.Required("slugs"): SLUG_LIST,
        vol.Optional("mode", default="both"): vol.In(MODES),
    }
)
@callback
def ws_dashboard_plan(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    """The views of the starter dashboard for these projects (the panel previews it, then creates it)."""
    if manager := _ws_manager(connection, msg, hass):
        connection.send_result(msg["id"], manager.dashboard_plan(msg["slugs"], msg["mode"]))
