"""A site catalogue and news, as starter/catalog.json and starter/news.json carry them."""

from __future__ import annotations

from datetime import timedelta
from typing import Any

from homeassistant.util import dt as dt_util


def catalog() -> dict[str, Any]:
    return {
        "version": 1,
        "generated": "2026-12-20T10:00:00Z",
        "categories": [
            {"id": "home", "label": "Home control", "icon": "mdi:home-lightbulb-outline"},
            {"id": "appliances", "label": "Appliances", "icon": "mdi:washing-machine"},
            {"id": "security", "label": "Security", "icon": "mdi:shield-home"},
            {"id": "energy", "label": "Energy", "icon": "mdi:lightning-bolt"},
        ],
        "projects": [
            {
                "slug": "ha-light-card",
                "title": "Light Card",
                "kind": "card",
                "category": "home",
                "icon": "mdi:floor-lamp",
                "accent": "#f59f00",
                "tagline": "Your lights drawn as their fixture.",
                "keywords": "lumière",
                "card_types": ["light-card", "light-mini-card"],
                "image": "https://raw.githubusercontent.com/juju35/ha-light-card/main/screenshots/lc-floor.png",
                "version": "1.4.0",
                "rule": {"entities": ["light"], "card": {"type": "light-card", "scope": "entity", "key": "entity"}},
            },
            {
                "slug": "ha-vacuum-card",
                "title": "Vacuum Card",
                "kind": "card",
                "category": "appliances",
                "icon": "mdi:robot-vacuum",
                "accent": "#ea0029",
                "tagline": "Robot vacuums.",
                "card_types": ["vacuum-card"],
                "rule": {"entities": ["vacuum"], "card": {"type": "vacuum-card", "scope": "home"}},
            },
            {
                "slug": "ha-room-card",
                "title": "Room Cards",
                "kind": "card",
                "category": "home",
                "icon": "mdi:floor-plan",
                "accent": "#5b6cf0",
                "tagline": "Rooms.",
                "card_types": ["room-card"],
                "rule": {
                    "entities": ["light", "binary_sensor:door"],
                    "min": 2,
                    "card": {"type": "room-card", "scope": "area", "key": "area"},
                },
            },
            {
                "slug": "ha-tempo-card",
                "title": "Tempo Card",
                "kind": "card",
                "category": "energy",
                "icon": "mdi:calendar-blank-multiple",
                "accent": "#1e88e5",
                "tagline": "EDF Tempo.",
                "card_types": ["tempo-card"],
                "rule": {
                    "entity_ids": [r"^sensor\..*tempo.*$"],
                    "country": "FR",
                    "card": {"type": "tempo-card", "scope": "home"},
                },
            },
            {
                "slug": "ha-tapo",
                "title": "Tapo Cameras",
                "kind": "integration",
                "category": "security",
                "icon": "mdi:webcam",
                "accent": "#ed5f68",
                "tagline": "Tapo, local.",
                "rule": {"manufacturers": ["^TP-?Link"], "replaces": ["tapo_control"], "domain": "tapo_cameras"},
            },
            {
                "slug": "ha-pool-card",
                "title": "Pool Card",
                "kind": "card",
                "category": "home",
                "icon": "mdi:pool",
                "accent": "#0288d1",
                "tagline": "Pools.",
                "card_types": ["pool-card"],
            },
            # Not valid: dropped
            {"slug": "not-a-slug", "title": "X", "kind": "card", "category": "home"},
            {"slug": "ha-bad", "title": "X", "kind": "plugin", "category": "home"},
        ],
    }


def news() -> dict[str, Any]:
    today = dt_util.utcnow().date()
    return {
        "version": 1,
        "items": [
            {"slug": "ha-pool-card", "kind": "new", "date": (today - timedelta(days=2)).isoformat()},
            {"slug": "ha-vacuum-card", "kind": "new", "date": (today - timedelta(days=3)).isoformat()},
            {
                "slug": "ha-light-card",
                "kind": "release",
                "date": (today - timedelta(days=1)).isoformat(),
                "version": "1.4.0",
                "features": ["Garlands"],
            },
            {"slug": "ha-old", "kind": "new", "date": "2020-01-01"},
            {"slug": "ha-light-card", "kind": "bogus", "date": "2026-01-01"},
        ],
    }
