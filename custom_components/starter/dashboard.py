"""The starter dashboard: views by room and by theme, made of the cards of the chosen projects.

Each rule with a `card` says how its card is placed: `home` (one card, in its theme view), `area` (one card per area
where the project found something, in that room's view), `entity` / `device` (one card per entity or device found,
in its room's view, or in the theme view when it has no area). The panel shows this plan with the cards'
screenshots, lets the user leave cards out, then creates a new dashboard with it: existing dashboards are never
changed.
"""

from __future__ import annotations

import re
from collections.abc import Collection, Sequence
from typing import Any

from .scanner import Fit, Home

MODES = ("rooms", "themes", "both")
# Cards per view at most: a view of 40 lights is a list nobody reads.
MAX_CARDS = 24


def _slug(text: str) -> str:
    return re.sub(r"[^a-z0-9]+", "-", text.lower()).strip("-") or "view"


def _card(rule_card: dict[str, Any], value: str | None) -> dict[str, Any]:
    card: dict[str, Any] = {"type": f"custom:{rule_card['type']}"}
    if rule_card.get("key") and value:
        card[rule_card["key"]] = value
    return card


def cards_of(
    slug: str, rule: dict[str, Any], fit: Fit, hidden: Collection[str] = ()
) -> list[tuple[str | None, dict[str, Any]]]:
    """(area id or None, card config) for each card a project puts on the dashboard, `hidden` areas left out."""
    rule_card = rule.get("card")
    if not rule_card or not fit.fits:
        return []
    scope = rule_card.get("scope", "home")
    out: list[tuple[str | None, dict[str, Any]]] = []
    if scope == "home":
        out.append((None, _card(rule_card, None)))
    elif scope == "area":
        areas = [area for area in fit.areas if area not in hidden]
        out.extend((area, _card(rule_card, area)) for area in areas)
        if not areas:
            out.append((None, _card({**rule_card, "key": None}, None)))
    elif scope == "entity":
        seen = set()
        for hit in fit.hits:
            if hit["kind"] == "entity" and hit["id"] not in seen:
                seen.add(hit["id"])
                out.append((hit["area_id"], _card(rule_card, hit["id"])))
    elif scope == "device":
        seen = set()
        for hit in fit.hits:
            device = hit.get("device_id")
            if device and device not in seen:
                seen.add(device)
                out.append((hit["area_id"], _card(rule_card, device)))
    out = [(area, card) for area, card in out if area not in hidden]
    for _area, card in out:
        card["_starter"] = slug
    return out


def plan(
    home: Home,
    catalog: dict[str, Any],
    fits: dict[str, Fit],
    slugs: list[str],
    mode: str = "both",
    order: Sequence[str] = (),
    hidden: Collection[str] = (),
) -> dict[str, Any]:
    """The views of the starter dashboard for these projects. Each card carries `_starter` (its project), which the
    panel uses for the preview and removes before saving. The rooms follow `order` (area ids), then their names."""
    projects = {p["slug"]: p for p in catalog["projects"]}
    categories = {c["id"]: c for c in catalog.get("categories", [])}
    rooms: dict[str, list[dict[str, Any]]] = {}
    themes: dict[str, list[dict[str, Any]]] = {}
    for slug in slugs:
        project = projects.get(slug)
        if not project or not project.get("rule") or slug not in fits:
            continue
        for area, card in cards_of(slug, project["rule"], fits[slug], hidden):
            if area and area in home.areas and mode in ("rooms", "both"):
                rooms.setdefault(area, []).append(card)
            elif mode in ("themes", "both") or not area:
                themes.setdefault(project["category"], []).append(card)
    views = []
    rank = {area: i for i, area in enumerate(order)}
    for area_id, cards in sorted(
        rooms.items(), key=lambda kv: (rank.get(kv[0], len(rank)), home.areas[kv[0]]["name"].lower())
    ):
        area = home.areas[area_id]
        views.append(
            {
                "title": area["name"],
                "path": _slug(area["name"]),
                "icon": area.get("icon") or "mdi:door",
                "kind": "room",
                "cards": cards[:MAX_CARDS],
            }
        )
    ids = [c["id"] for c in catalog.get("categories", [])]
    for cat_id, cards in sorted(themes.items(), key=lambda kv: ids.index(kv[0]) if kv[0] in ids else 99):
        cat = categories.get(cat_id, {"label": cat_id, "icon": "mdi:shape"})
        views.append(
            {
                "title": cat.get("label", cat_id),
                "path": _slug(f"theme-{cat_id}"),
                "icon": cat.get("icon") or "mdi:shape",
                "kind": "theme",
                "cards": cards[:MAX_CARDS],
            }
        )
    paths: set[str] = set()
    for view in views:
        base, n = view["path"], 2
        while view["path"] in paths:
            view["path"] = f"{base}-{n}"
            n += 1
        paths.add(view["path"])
    return {"views": views}
