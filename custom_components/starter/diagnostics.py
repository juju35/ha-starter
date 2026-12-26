"""Diagnostics of Starter: the scan's counts, what fits and what is installed (no entity names, no areas)."""

from __future__ import annotations

from typing import Any

from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant

from .const import CONF_ROOM_TYPES
from .manager import StarterManager


async def async_get_config_entry_diagnostics(hass: HomeAssistant, entry: ConfigEntry) -> dict[str, Any]:
    manager: StarterManager = entry.runtime_data
    return {
        # The kinds of room chosen, without their areas: an area id is made from its name
        "options": {**entry.options, CONF_ROOM_TYPES: sorted((entry.options.get(CONF_ROOM_TYPES) or {}).values())},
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
