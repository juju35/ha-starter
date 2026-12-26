"""What the home holds, read from Home Assistant's registries, and which projects fit it.

A scan reads the areas, devices, entities and loaded integrations once (no I/O: registries and states are in
memory), then each project's rule is matched against it. A rule lists integration domains, entity domains (with an
optional device class), entity id patterns and device manufacturers; a project fits when its hits reach the rule's
minimum and the country matches. Hidden, disabled and configuration / diagnostic entities are left out, as the cards
leave them out.
"""

from __future__ import annotations

import re
from collections.abc import Iterable
from dataclasses import dataclass, field
from typing import Any

from homeassistant.config_entries import ConfigEntryState
from homeassistant.const import ATTR_DEVICE_CLASS, ATTR_FRIENDLY_NAME
from homeassistant.core import HomeAssistant, split_entity_id
from homeassistant.helpers import area_registry as ar
from homeassistant.helpers import device_registry as dr
from homeassistant.helpers import entity_registry as er
from homeassistant.helpers import floor_registry as fr

# Domains that never make a project fit on their own: they exist in every installation.
IGNORED_DOMAINS = frozenset(
    {"update", "event", "button", "number", "select", "text", "image", "tts", "stt", "wake_word"}
)
# Reasons shown under a tile: that many names, then "+N".
REASON_NAMES = 3


@dataclass(slots=True)
class Item:
    """An entity of the home, as a rule sees it."""

    entity_id: str
    domain: str
    device_class: str | None
    platform: str | None
    name: str
    area_id: str | None
    device_id: str | None


@dataclass(slots=True)
class Device:
    """A device of the home, as a rule sees it."""

    device_id: str
    name: str
    manufacturer: str
    model: str
    area_id: str | None
    domains: set[str] = field(default_factory=set)


@dataclass(slots=True)
class Home:
    """One scan of the home."""

    areas: dict[str, dict[str, Any]]
    devices: dict[str, Device]
    items: list[Item]
    integrations: dict[str, str]  # loaded integration domain → title of its first entry
    country: str | None
    floors: list[dict[str, Any]] = field(default_factory=list)  # from the top of the house down

    def summary(self) -> dict[str, int]:
        return {
            "areas": len(self.areas),
            "devices": len(self.devices),
            "entities": len(self.items),
            "integrations": len(self.integrations),
        }


def scan(hass: HomeAssistant) -> Home:
    """Read the home from the registries and the state machine (event loop, no I/O)."""
    areas_reg = ar.async_get(hass)
    devices_reg = dr.async_get(hass)
    entities_reg = er.async_get(hass)

    areas = {
        a.id: {"id": a.id, "name": a.name, "icon": a.icon, "floor": a.floor_id} for a in areas_reg.async_list_areas()
    }
    # The house is drawn from the top down; a floor without a level counts as the ground one
    floors = [
        {"id": f.floor_id, "name": f.name, "level": f.level}
        for f in sorted(fr.async_get(hass).async_list_floors(), key=lambda f: -(f.level or 0))
    ]

    integrations: dict[str, str] = {}
    devices: dict[str, Device] = {}
    for entry in hass.config_entries.async_entries():
        if entry.disabled_by is not None:
            continue
        # The integrations found are the loaded ones; the devices of an entry that failed to load still count
        if entry.state is ConfigEntryState.LOADED:
            integrations.setdefault(entry.domain, entry.title)
        for device in dr.async_entries_for_config_entry(devices_reg, entry.entry_id):
            if device.disabled_by is not None:
                continue
            dev = devices.get(device.id)
            if dev is None:
                dev = Device(
                    device_id=device.id,
                    name=device.name_by_user or device.name or device.model or entry.title,
                    manufacturer=device.manufacturer or "",
                    model=device.model or "",
                    area_id=device.area_id,
                )
                devices[device.id] = dev
            dev.domains.add(entry.domain)

    items: list[Item] = []
    for state in hass.states.async_all():
        domain = split_entity_id(state.entity_id)[0]
        if domain in IGNORED_DOMAINS:
            continue
        entry = entities_reg.async_get(state.entity_id)
        if entry is not None and (entry.hidden_by or entry.disabled_by or entry.entity_category):
            continue
        device = devices.get(entry.device_id) if entry and entry.device_id else None
        area_id = (entry.area_id if entry else None) or (device.area_id if device else None)
        device_class = ((entry.device_class or entry.original_device_class) if entry else None) or state.attributes.get(
            ATTR_DEVICE_CLASS
        )
        items.append(
            Item(
                entity_id=state.entity_id,
                domain=domain,
                device_class=str(device_class) if device_class else None,
                platform=entry.platform if entry else None,
                name=str(state.attributes.get(ATTR_FRIENDLY_NAME) or state.entity_id),
                area_id=area_id,
                device_id=entry.device_id if entry else None,
            )
        )
    return Home(
        areas=areas,
        devices=devices,
        items=items,
        integrations=integrations,
        country=hass.config.country,
        floors=floors,
    )


@dataclass(slots=True)
class Fit:
    """How a project fits the home."""

    fits: bool
    hits: list[dict[str, Any]]
    reasons: list[str]
    areas: list[str]
    country_mismatch: bool = False

    def as_dict(self) -> dict[str, Any]:
        return {
            "fits": self.fits,
            "hits": len(_units(self.hits)),
            "reasons": self.reasons,
            "areas": self.areas,
            "country_mismatch": self.country_mismatch,
        }


def _entity_tokens(rule: dict[str, Any]) -> list[tuple[str, str | None]]:
    out = []
    for token in rule.get("entities") or []:
        domain, _, device_class = str(token).partition(":")
        out.append((domain, device_class or None))
    return out


def match(home: Home, rule: dict[str, Any] | None) -> Fit:
    """The hits of a rule in the home: entities, devices and integrations, each counted once."""
    if not rule:
        return Fit(False, [], [], [])
    tokens = _entity_tokens(rule)
    integrations = set(rule.get("integrations") or [])
    patterns = [re.compile(p) for p in rule.get("entity_ids") or []]
    makers = [re.compile(p, re.IGNORECASE) for p in rule.get("manufacturers") or []]

    hits: dict[str, dict[str, Any]] = {}
    for item in home.items:
        ok = any(item.domain == d and (dc is None or item.device_class == dc) for d, dc in tokens)
        ok = ok or (item.platform in integrations) or any(p.search(item.entity_id) for p in patterns)
        if ok:
            hits[item.entity_id] = {
                "kind": "entity",
                "id": item.entity_id,
                "name": item.name,
                "area_id": item.area_id,
                "device_id": item.device_id,
            }
    for device in home.devices.values():
        by_maker = makers and any(m.search(device.manufacturer) for m in makers)
        # A device already counted through one of its entities is not counted twice
        counted = any(h.get("device_id") == device.device_id for h in hits.values())
        if (by_maker or (device.domains & integrations)) and not counted:
            hits[f"device:{device.device_id}"] = {
                "kind": "device",
                "id": device.device_id,
                "name": device.name,
                "area_id": device.area_id,
                "device_id": device.device_id,
            }
    for domain in integrations & set(home.integrations):
        if not any(h["kind"] == "device" or h.get("device_id") for h in hits.values()):
            hits[f"integration:{domain}"] = {
                "kind": "integration",
                "id": domain,
                "name": home.integrations[domain],
                "area_id": None,
                "device_id": None,
            }

    found = list(hits.values())
    country = rule.get("country")
    # A country rule needs the home's country: without one in the settings, the project is not recommended
    mismatch = bool(country) and (not home.country or home.country.upper() != str(country).upper())
    fits = len(_units(found)) >= int(rule.get("min", 1)) and not mismatch
    return Fit(fits, found, reasons(home, found), sorted({h["area_id"] for h in found if h["area_id"]}), mismatch)


def _units(hits: list[dict[str, Any]]) -> set[str]:
    """What a rule counts: one per device (its entities together), one per entity without a device."""
    return {h.get("device_id") or h["id"] for h in hits}


def _device_label(manufacturer: str | None, model: str | None) -> str:
    """« Manufacturer Model », or the model alone when it already names the manufacturer."""
    if manufacturer and model:
        lower, brand = model.casefold(), manufacturer.casefold()
        if lower == brand or lower.startswith(f"{brand} "):
            return model
    return " ".join(x for x in (manufacturer, model) if x)


def reasons(home: Home, hits: list[dict[str, Any]]) -> list[str]:
    """Short labels of what was found: device names first (a model counted once, « × n »), then the rest."""
    units: dict[str, set[str]] = {}
    for hit in hits:
        device = home.devices.get(hit.get("device_id") or "")
        label = hit["name"] if device is None else _device_label(device.manufacturer, device.model) or device.name
        # A camera with six entities is one camera: « ×n » counts devices
        units.setdefault(label, set()).add(hit.get("device_id") or hit["id"])
    labels = {label: len(ids) for label, ids in units.items()}
    ordered = sorted(labels.items(), key=lambda kv: (-kv[1], kv[0]))
    out = [f"{label} ×{n}" if n > 1 else label for label, n in ordered[:REASON_NAMES]]
    if len(ordered) > REASON_NAMES:
        out.append(f"+{len(ordered) - REASON_NAMES}")
    return out


def found_by_area(home: Home, fits: Iterable[Fit]) -> dict[str, list[str]]:
    """What was found in each area, among what makes a project fit: devices, or entities where there is no device."""
    hits: dict[str, dict[str, dict[str, Any]]] = {}
    for fit in fits:
        if not fit.fits:
            continue
        for hit in fit.hits:
            if hit["area_id"]:
                hits.setdefault(hit["area_id"], {})[hit["id"]] = hit
    out = {}
    for area, found in hits.items():
        devices = [h for h in found.values() if h.get("device_id")]
        out[area] = reasons(home, devices or list(found.values()))
    return out
