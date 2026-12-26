"""Sensors of Starter: projects to install, news and updates, for the cards, automations and the sidebar badge."""

from __future__ import annotations

from collections.abc import Callable
from dataclasses import dataclass
from typing import Any

from homeassistant.components.sensor import SensorEntity, SensorEntityDescription, SensorStateClass
from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers.device_registry import DeviceEntryType, DeviceInfo
from homeassistant.helpers.dispatcher import async_dispatcher_connect
from homeassistant.helpers.entity_platform import AddEntitiesCallback

from .const import CONF_BADGE, DEFAULT_BADGE, DOMAIN, NAME, SIGNAL_UPDATE, SITE_URL, VERSION
from .manager import StarterManager


@dataclass(frozen=True, kw_only=True)
class StarterSensorDescription(SensorEntityDescription):
    value: Callable[[StarterManager], int]
    attributes: Callable[[StarterManager], dict[str, Any]]


def _recommended_attrs(m: StarterManager) -> dict[str, Any]:
    return {
        "projects": m.top(5),
        "installed": len(m.installed),
        "hidden": len(m.hidden),
        "summary": m.home.summary() if m.home else {},
        "scanned_at": m.scanned_at.isoformat() if m.scanned_at else None,
        # Projects of the installation under way still to install: the cards keep their buttons busy until then
        "installing": m.installing(),
        "job": m.job_steps(),
    }


def _news_attrs(m: StarterManager) -> dict[str, Any]:
    news = m.news()
    return {
        "projects": news["projects"],
        "features": news["features"],
        "since": news["since"],
        # Read by the sidebar badge (frontend/starter-badge.js)
        "badge": bool(m.option(CONF_BADGE, DEFAULT_BADGE)),
    }


SENSORS = (
    StarterSensorDescription(
        key="recommended",
        translation_key="recommended",
        state_class=SensorStateClass.MEASUREMENT,
        value=lambda m: len(m.recommended()),
        attributes=_recommended_attrs,
    ),
    StarterSensorDescription(
        key="news",
        translation_key="news",
        state_class=SensorStateClass.MEASUREMENT,
        value=lambda m: m.news()["count"],
        attributes=_news_attrs,
    ),
    StarterSensorDescription(
        key="updates",
        translation_key="updates",
        state_class=SensorStateClass.MEASUREMENT,
        value=lambda m: sum(1 for i in m.installed.values() if i["update"]),
        attributes=lambda m: {"projects": sorted(s for s, i in m.installed.items() if i["update"])},
    ),
)


async def async_setup_entry(hass: HomeAssistant, entry: ConfigEntry, async_add_entities: AddEntitiesCallback) -> None:
    manager: StarterManager = entry.runtime_data
    async_add_entities(StarterSensor(manager, entry, d) for d in SENSORS)


class StarterSensor(SensorEntity):
    """A count of Starter, updated whenever the manager changes."""

    _attr_has_entity_name = True
    _attr_should_poll = False
    # Steps of an installation: of use while it runs, too many for the history (16 kB of attributes at most)
    _unrecorded_attributes = frozenset({"installing", "job"})
    entity_description: StarterSensorDescription

    def __init__(self, manager: StarterManager, entry: ConfigEntry, description: StarterSensorDescription) -> None:
        self._manager = manager
        self.entity_description = description
        self._attr_unique_id = f"{entry.entry_id}_{description.key}"
        self._attr_device_info = DeviceInfo(
            identifiers={(DOMAIN, entry.entry_id)},
            name=NAME,
            manufacturer="juju35",
            model="Starter",
            sw_version=VERSION,
            entry_type=DeviceEntryType.SERVICE,
            configuration_url=SITE_URL,
        )

    @property
    def native_value(self) -> int:
        return self.entity_description.value(self._manager)

    @property
    def extra_state_attributes(self) -> dict[str, Any]:
        return self.entity_description.attributes(self._manager)

    async def async_added_to_hass(self) -> None:
        self.async_on_remove(async_dispatcher_connect(self.hass, SIGNAL_UPDATE, self._update))

    @callback
    def _update(self) -> None:
        self.async_write_ha_state()
