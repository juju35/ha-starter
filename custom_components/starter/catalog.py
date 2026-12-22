"""The catalogue of ha-* projects and their news, published by the showcase site.

The site builds two files at every deployment from its own data:
- `starter/catalog.json`: every project (title, kind, icon, tagline, card types, screenshot, latest version) and the
  detection rule of each project that has one (src/data/starter-rules.yaml of the site);
- `starter/news.json`: what its home page shows as What's new — new projects, and the versions that bring features
  or breaking changes (fix-only versions left out), each with its date and its features.
Starter reads them every 12 hours and keeps the last copies read in its store, so a restart without network still
has them. A new project, a new rule or a new release needs no release of Starter.

The files come from the network and are shown in the panel: every field is checked and capped here, an entry that
does not have the expected shape is dropped.
"""

from __future__ import annotations

import asyncio
import re
from typing import Any

import aiohttp
from homeassistant.core import HomeAssistant
from homeassistant.helpers.aiohttp_client import async_get_clientsession

from .const import CATALOG_TIMEOUT, CATALOG_URL, NEWS_URL

KINDS = frozenset({"card", "integration", "theme"})
REQUIRED = {"slug": str, "title": str, "kind": str, "category": str}
SLUG = re.compile(r"^ha-[a-z0-9-]+$")
DOMAIN_RE = re.compile(r"^[a-z0-9_]+$")
TOKEN_RE = re.compile(r"^[a-z0-9_]+(:[a-z0-9_]+)?$")
CARD_RE = re.compile(r"^[a-z0-9-]+$")
SCOPES = frozenset({"home", "area", "entity", "device"})
# Length caps of the texts taken from the file.
MAX_TEXT = 600
MAX_FEATURES = 8
MAX_LIST = 40
MAX_PATTERN = 200


class CatalogError(Exception):
    """The catalogue could not be read or has no valid project."""


def _text(value: Any, cap: int = MAX_TEXT) -> str:
    return str(value)[:cap] if isinstance(value, str | int | float) and not isinstance(value, bool) else ""


def _strings(value: Any, pattern: re.Pattern[str] | None = None) -> list[str]:
    if not isinstance(value, list):
        return []
    out = [v for v in value if isinstance(v, str) and (pattern is None or pattern.match(v))]
    return out[:MAX_LIST]


def _patterns(value: Any) -> list[str]:
    out = []
    for p in _strings(value):
        if len(p) > MAX_PATTERN:
            continue
        try:
            re.compile(p)
        except re.error:
            continue
        out.append(p)
    return out


def clean_rule(value: Any) -> dict[str, Any] | None:
    """A detection rule, with only the fields Starter knows, each of the expected type."""
    if not isinstance(value, dict):
        return None
    rule: dict[str, Any] = {
        "entities": _strings(value.get("entities"), TOKEN_RE),
        "integrations": _strings(value.get("integrations"), DOMAIN_RE),
        "entity_ids": _patterns(value.get("entity_ids")),
        "manufacturers": _patterns(value.get("manufacturers")),
        "replaces": _strings(value.get("replaces"), DOMAIN_RE),
    }
    minimum = value.get("min", 1)
    rule["min"] = minimum if isinstance(minimum, int) and not isinstance(minimum, bool) and 1 <= minimum <= 50 else 1
    if isinstance(value.get("country"), str) and re.match(r"^[A-Z]{2}$", value["country"]):
        rule["country"] = value["country"]
    if isinstance(value.get("domain"), str) and DOMAIN_RE.match(value["domain"]):
        rule["domain"] = value["domain"]
    card = value.get("card")
    if isinstance(card, dict) and isinstance(card.get("type"), str) and CARD_RE.match(card["type"]):
        scope = card.get("scope", "home")
        key = card.get("key")
        if scope in SCOPES and (scope == "home" or (isinstance(key, str) and DOMAIN_RE.match(key))):
            rule["card"] = {"type": card["type"], "scope": scope, **({"key": key} if scope != "home" else {})}
    if not any(rule[k] for k in ("entities", "integrations", "entity_ids", "manufacturers")):
        return None
    return rule


def _clean_project(item: Any) -> dict[str, Any] | None:
    if not isinstance(item, dict) or any(not isinstance(item.get(k), t) for k, t in REQUIRED.items()):
        return None
    if not SLUG.match(item["slug"]) or item["kind"] not in KINDS:
        return None
    accent = item.get("accent")
    image = item.get("image")
    icon = item.get("icon")
    project: dict[str, Any] = {
        "slug": item["slug"],
        "title": _text(item["title"], 80),
        "kind": item["kind"],
        "panel": bool(item.get("panel")),
        "with_card": bool(item.get("with_card")),
        "category": _text(item["category"], 40),
        "icon": icon if isinstance(icon, str) and re.match(r"^mdi:[a-z0-9-]+$", icon) else "mdi:puzzle",
        "accent": accent if isinstance(accent, str) and re.match(r"^#[0-9a-fA-F]{6}$", accent) else "#03a9f4",
        "tagline": _text(item.get("tagline")),
        "keywords": _text(item.get("keywords"), 1500),
        "card_types": _strings(item.get("card_types"), CARD_RE),
        "homeassistant": _text(item.get("homeassistant"), 20),
        "image": image
        if isinstance(image, str) and image.startswith("https://raw.githubusercontent.com/juju35/")
        else None,
        "version": _text(item.get("version"), 40) or None,
    }
    rule = clean_rule(item.get("rule"))
    if rule:
        # A card a project doesn't have is not put on the dashboard
        if "card" in rule and rule["card"]["type"] not in project["card_types"]:
            del rule["card"]
        project["rule"] = rule
    return project


def clean(data: Any) -> dict[str, Any]:
    """The catalogue, checked field by field."""
    if not isinstance(data, dict) or not isinstance(data.get("projects"), list):
        raise CatalogError("no projects list")
    projects = [p for p in (_clean_project(item) for item in data["projects"]) if p]
    if not projects:
        raise CatalogError("no valid project")
    categories = [
        {
            "id": _text(c.get("id"), 40),
            "label": _text(c.get("label"), 80) or _text(c.get("id"), 40),
            "icon": c["icon"] if isinstance(c.get("icon"), str) and c["icon"].startswith("mdi:") else "mdi:shape",
        }
        for c in data.get("categories") or []
        if isinstance(c, dict) and isinstance(c.get("id"), str)
    ]
    return {"categories": categories, "projects": projects, "generated": _text(data.get("generated"), 30) or None}


DATE_RE = re.compile(r"^\d{4}-\d{2}-\d{2}")
# One cap per kind: with a single one, a few busy days of releases pushed the new projects out of the list
MAX_NEWS = {"new": 1000, "release": 1500}


def clean_news(data: Any) -> list[dict[str, Any]]:
    """The site's What's new: new projects and feature releases, newest first."""
    if not isinstance(data, dict) or not isinstance(data.get("items"), list):
        raise CatalogError("no news list")
    items = []
    kept = dict.fromkeys(MAX_NEWS, 0)
    # Newest first before the caps, whatever order the file comes in
    listed = [i for i in data["items"] if isinstance(i, dict)]
    listed.sort(key=lambda i: str(i.get("date") or ""), reverse=True)
    for item in listed:
        if not isinstance(item.get("slug"), str) or not SLUG.match(item["slug"]):
            continue
        kind = item.get("kind")
        date = item.get("date")
        if kind not in MAX_NEWS or not isinstance(date, str) or not DATE_RE.match(date):
            continue
        if kept[kind] >= MAX_NEWS[kind]:
            continue
        kept[kind] += 1
        items.append(
            {
                "slug": item["slug"],
                "kind": kind,
                "date": date[:10],
                "version": _text(item.get("version"), 40) or None,
                "major": bool(item.get("major")),
                "features": [_text(f, 200) for f in item.get("features") or [] if isinstance(f, str)][:MAX_FEATURES],
            }
        )
    return sorted(items, key=lambda i: i["date"], reverse=True)


async def _get_json(hass: HomeAssistant, url: str) -> Any:
    session = async_get_clientsession(hass)
    try:
        async with asyncio.timeout(CATALOG_TIMEOUT):
            async with session.get(url, headers={"Accept": "application/json"}) as res:
                res.raise_for_status()
                return await res.json(content_type=None)
    except (TimeoutError, aiohttp.ClientError, ValueError) as err:
        raise CatalogError(str(err) or type(err).__name__) from err


async def async_fetch(hass: HomeAssistant) -> dict[str, Any]:
    """The site's catalogue; raises CatalogError when it can't be read."""
    return clean(await _get_json(hass, CATALOG_URL))


async def async_fetch_news(hass: HomeAssistant) -> list[dict[str, Any]]:
    """The site's What's new; raises CatalogError when it can't be read."""
    return clean_news(await _get_json(hass, NEWS_URL))
