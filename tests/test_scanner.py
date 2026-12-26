"""Rules count devices, not the entities of one device."""

from __future__ import annotations

from custom_components.starter.scanner import Device, Home, Item, found_by_area, match


def _home(cameras: int, entities: int) -> Home:
    devices = {f"d{c}": Device(f"d{c}", f"Cam {c}", "TP-Link", "C200", None, {"tapo_control"}) for c in range(cameras)}
    items = [
        Item(f"switch.cam{c}_{e}", "switch", None, "tapo_control", "x", None, f"d{c}")
        for c in range(cameras)
        for e in range(entities)
    ]
    return Home({}, devices, items, {"tapo_control": "Tapo"}, "FR")


def test_one_device_with_many_entities_is_one() -> None:
    fit = match(_home(1, 6), {"integrations": ["tapo_control"], "min": 2})
    assert not fit.fits
    assert fit.reasons == ["TP-Link C200"]
    assert fit.as_dict()["hits"] == 1


def test_two_devices_reach_the_minimum() -> None:
    fit = match(_home(2, 6), {"integrations": ["tapo_control"], "min": 2})
    assert fit.fits
    assert fit.reasons == ["TP-Link C200 ×2"]


def test_entities_without_device_count_one_each() -> None:
    home = Home({}, {}, [Item(f"light.l{i}", "light", None, None, f"L{i}", None, None) for i in range(3)], {}, None)
    assert match(home, {"entities": ["light"], "min": 3}).fits


def test_country_rule_needs_the_country() -> None:
    home = Home({}, {}, [Item("sensor.tempo", "sensor", None, None, "Tempo", None, None)], {}, None)
    fit = match(home, {"entity_ids": ["tempo"], "country": "FR"})
    assert not fit.fits
    assert fit.country_mismatch


def test_device_label_drops_repeated_manufacturer() -> None:
    """A model that already starts with the manufacturer is not doubled."""
    from custom_components.starter.scanner import _device_label

    assert _device_label("Météo-France", "Météo-France mobile API") == "Météo-France mobile API"
    assert _device_label("TP-Link", "C200") == "TP-Link C200"
    assert _device_label(None, "C200") == "C200"
    assert _device_label("TP", "TPC200") == "TP TPC200", "a prefix that is not a whole word is kept"
    assert _device_label("Aqara", "aqara") == "aqara"


def test_found_by_area_names_the_devices_of_each_area() -> None:
    home = Home(
        {"living": {"id": "living", "name": "Living"}, "hall": {"id": "hall", "name": "Hall"}},
        {"d": Device("d", "Cam", "TP-Link", "C200", "living", {"tapo_control"})},
        [
            Item("camera.cam", "camera", None, "tapo_control", "Cam", "living", "d"),
            Item("light.hall", "light", None, None, "Hall lamp", "hall", None),
        ],
        {"tapo_control": "Tapo"},
        None,
    )
    fits = [match(home, {"integrations": ["tapo_control"]}), match(home, {"entities": ["light"]})]
    fits.append(match(home, {"entities": ["light"], "min": 5}))
    found = found_by_area(home, fits)
    assert found["living"] == ["TP-Link C200"]
    assert list(found) == ["living", "hall"]
