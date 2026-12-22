"""The site's catalogue and news are checked field by field."""

from __future__ import annotations

from custom_components.starter import catalog as cat

from .fixtures import catalog, news


def test_invalid_projects_are_dropped() -> None:
    data = cat.clean(catalog())
    slugs = [p["slug"] for p in data["projects"]]
    assert "not-a-slug" not in slugs
    assert "ha-bad" not in slugs
    assert len(slugs) == 6
    assert data["categories"][0]["id"] == "home"


def test_rules_keep_known_fields_only() -> None:
    raw = catalog()
    raw["projects"][0]["rule"] |= {"evil": True, "entity_ids": ["(unclosed", "^light\\..*$"], "min": True}
    raw["projects"][1]["rule"]["card"] = {"type": "not-its-card", "scope": "home"}
    data = cat.clean(raw)
    light = data["projects"][0]["rule"]
    assert "evil" not in light
    assert light["entity_ids"] == ["^light\\..*$"]
    assert light["min"] == 1
    assert "card" not in data["projects"][1]["rule"], "a card the project doesn't have"


def test_texts_and_links_are_checked() -> None:
    raw = catalog()
    raw["projects"][0] |= {"image": "https://evil.example/x.png", "accent": "red", "icon": "javascript:x"}
    p = cat.clean(raw)["projects"][0]
    assert p["image"] is None
    assert p["accent"] == "#03a9f4"
    assert p["icon"] == "mdi:puzzle"


def test_news_items() -> None:
    items = cat.clean_news(news())
    assert [i["kind"] for i in items] == ["release", "new", "new", "new"]
    assert items[0]["features"] == ["Garlands"]


def test_rule_matching_nothing_is_dropped() -> None:
    assert cat.clean_rule({"min": 2}) is None
    assert cat.clean_rule({"entities": ["Light!"]}) is None


def test_releases_do_not_push_new_projects_out() -> None:
    items = [{"slug": "ha-a", "kind": "release", "date": "2026-12-22", "version": f"1.{i}.0"} for i in range(2000)]
    items += [{"slug": f"ha-p{i}", "kind": "new", "date": "2026-12-01"} for i in range(180)]
    out = cat.clean_news({"items": items})
    assert sum(i["kind"] == "new" for i in out) == 180
    assert sum(i["kind"] == "release" for i in out) == cat.MAX_NEWS["release"]


def test_news_are_sorted_before_the_cap() -> None:
    items = [{"slug": f"ha-p{i}", "kind": "new", "date": f"2026-01-{i % 28 + 1:02d}"} for i in range(1100)]
    items.append({"slug": "ha-newest", "kind": "new", "date": "2026-12-20"})
    out = cat.clean_news({"items": items})
    assert len(out) == cat.MAX_NEWS["new"]
    assert out[0]["slug"] == "ha-newest"
