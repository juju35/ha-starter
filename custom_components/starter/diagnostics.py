"""Diagnostics of Starter: the scan's counts, what fits and what is installed (no entity names, no areas)."""

from __future__ import annotations

from typing import Any

from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant

from .const import CONF_ROOM_HIDDEN, CONF_ROOM_LEVELS, CONF_ROOM_ORDER, CONF_ROOM_TYPES
from .manager import StarterManager


async def async_get_config_entry_diagnostics(hass: HomeAssistant, entry: ConfigEntry) -> dict[str, Any]:
    manager: StarterManager = entry.runtime_data
    # What was chosen for the rooms, without their areas: an area id is made from its name
    rooms: dict[str, Any] = {
        **{key: sorted((entry.options.get(key) or {}).values()) for key in (CONF_ROOM_TYPES, CONF_ROOM_LEVELS)},
        **{key: len(entry.options.get(key) or []) for key in (CONF_ROOM_ORDER, CONF_ROOM_HIDDEN)},
    }
    return {
        "options": {**entry.options, **rooms},
        "online": manager.online,
        "projects": len(manager.catalog["projects"]),
        "summary": manager.home.summary() if manager.home else {},
        "integrations": sorted(manager.home.integrations) if manager.home else [],
        # Hits counted only: their names are the user's own devices
        "fits": {slug: fit.as_dict()["hits"] for slug, fit in manager.fits.items() if fit.fits},
        "status": {p["slug"]: manager.status(p["slug"]) for p in manager.catalog["projects"]},
        "installed": manager.installed,
        "job": manager.job.as_dict() if manager.job else None,
    }
