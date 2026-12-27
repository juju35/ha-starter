"""Starter set up with a mocked catalogue: scan, fits, sensors, websocket commands, installs and the dashboard."""

from __future__ import annotations

import json
from datetime import timedelta
from pathlib import Path
from typing import Any, ClassVar
from unittest.mock import MagicMock, patch

import pytest
from homeassistant.components import frontend
from homeassistant.config_entries import ConfigEntryState
from homeassistant.core import HomeAssistant
from homeassistant.data_entry_flow import FlowResultType
from homeassistant.helpers import area_registry as ar
from homeassistant.helpers import device_registry as dr
from homeassistant.helpers import entity_registry as er
from homeassistant.helpers import floor_registry as fr
from homeassistant.helpers.dispatcher import async_dispatcher_connect
from homeassistant.util import dt as dt_util
from pytest_homeassistant_custom_component.common import MockConfigEntry

from custom_components.starter.config_flow import clean_options
from custom_components.starter.const import DOMAIN, PANEL_URL_PATH
from custom_components.starter.diagnostics import async_get_config_entry_diagnostics
from custom_components.starter.marketplace import InstallJob, async_install


async def _home(hass: HomeAssistant) -> None:
    """A living room with two lights and a door, a vacuum, a Tapo camera."""
    area = ar.async_get(hass).async_create("Living room")
    source = MockConfigEntry(domain="demo_source", title="Demo")
    source.add_to_hass(hass)
    devices = dr.async_get(hass)
    cam = devices.async_get_or_create(
        config_entry_id=source.entry_id, identifiers={("demo_source", "cam")}, manufacturer="TP-Link", model="C200"
    )
    lamp = devices.async_get_or_create(
        config_entry_id=source.entry_id, identifiers={("demo_source", "lamp")}, manufacturer="Signify", model="Hue Go"
    )
    devices.async_update_device(lamp.id, area_id=area.id)
    entities = er.async_get(hass)
    for eid, dev in (("light.lamp", lamp.id), ("camera.cam", cam.id)):
        domain, obj = eid.split(".")
        entry = entities.async_get_or_create(domain, "demo_source", obj, device_id=dev, suggested_object_id=obj)
        assert entry.entity_id == eid
    hass.states.async_set("light.lamp", "on", {"friendly_name": "Lamp"})
    hass.states.async_set("light.ceiling", "off", {"friendly_name": "Ceiling"})
    hass.states.async_set("binary_sensor.front_door", "off", {"device_class": "door"})
    hass.states.async_set("vacuum.robot", "docked", {"friendly_name": "Robot"})
    hass.states.async_set("camera.cam", "idle")
    hass.states.async_set("sensor.edf_tempo_couleur", "bleu")


async def _setup(hass: HomeAssistant, **options: Any) -> MockConfigEntry:
    await _home(hass)
    entry = MockConfigEntry(domain=DOMAIN, title="Starter", data={}, options=options)
    entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()
    await entry.runtime_data.async_refresh_catalog()
    await hass.async_block_till_done()
    return entry


async def test_config_flow_one_entry(hass: HomeAssistant) -> None:
    result = await hass.config_entries.flow.async_init(DOMAIN, context={"source": "user"})
    assert result["type"] is FlowResultType.FORM
    result = await hass.config_entries.flow.async_configure(result["flow_id"], {})
    assert result["type"] is FlowResultType.CREATE_ENTRY
    await hass.async_block_till_done()
    again = await hass.config_entries.flow.async_init(DOMAIN, context={"source": "user"})
    assert again["type"] is FlowResultType.ABORT


async def test_fits_and_statuses(hass: HomeAssistant) -> None:
    entry = await _setup(hass)
    m = entry.runtime_data
    assert m.online["ok"] is True
    assert len(m.catalog["projects"]) == 6
    assert m.fits["ha-light-card"].fits
    assert m.fits["ha-light-card"].areas  # the lamp is in the living room
    assert m.fits["ha-vacuum-card"].fits
    assert m.fits["ha-room-card"].fits  # two lights and a door
    assert not m.fits["ha-pool-card"].fits
    assert "TP-Link C200" in m.fits["ha-tapo"].reasons
    assert m.status("ha-tapo") == "optional"  # it replaces an integration
    assert m.status("ha-pool-card") == "other"
    # Not Tempo: its sensor is there, but it is for France and the country of Home Assistant is not set
    assert set(m.recommended()) == {"ha-light-card", "ha-vacuum-card", "ha-room-card"}
    assert m.fits["ha-tempo-card"].country_mismatch


async def test_country(hass: HomeAssistant) -> None:
    hass.config.country = "DE"
    entry = await _setup(hass)
    fit = entry.runtime_data.fits["ha-tempo-card"]
    assert not fit.fits
    assert fit.country_mismatch
    hass.config.country = "FR"
    await entry.runtime_data.async_scan()
    assert entry.runtime_data.fits["ha-tempo-card"].fits


async def test_sensors_and_panel(hass: HomeAssistant) -> None:
    hass.config.country = "DE"
    await _setup(hass)
    panel = hass.data[frontend.DATA_PANELS][PANEL_URL_PATH]
    manifest = json.loads((Path(__file__).parents[1] / "custom_components/starter/manifest.json").read_text())
    assert panel.config["version"] == manifest["version"], "as window.Starter.version, compared by the panel"
    states = {s.entity_id: s for s in hass.states.async_all("sensor") if s.entity_id.startswith("sensor.starter")}
    rec = next(s for s in states.values() if "summary" in s.attributes)
    assert rec.state == "3"
    assert {p["slug"] for p in rec.attributes["projects"]} == {"ha-light-card", "ha-vacuum-card", "ha-room-card"}
    news = next(s for s in states.values() if "since" in s.attributes)
    # New projects of the site that fit the home (the pool card does not), not installed
    assert news.state == "1"
    assert news.attributes["badge"] is True


async def test_hide_and_news_seen_are_stored(hass: HomeAssistant, hass_ws_client) -> None:
    entry = await _setup(hass)
    client = await hass_ws_client(hass)
    await client.send_json_auto_id({"type": "starter/hide", "slug": "ha-vacuum-card", "hidden": True})
    assert (await client.receive_json())["success"]
    assert entry.runtime_data.status("ha-vacuum-card") == "hidden"
    await client.send_json_auto_id({"type": "starter/news/seen"})
    assert (await client.receive_json())["success"]
    assert entry.runtime_data.news()["projects"] == []
    # What survives a restart: unload, set up again, the stored state is read back
    assert await hass.config_entries.async_reload(entry.entry_id)
    await hass.async_block_till_done()
    entry = hass.config_entries.async_get_entry(entry.entry_id)
    assert entry.runtime_data.status("ha-vacuum-card") == "hidden"
    assert entry.runtime_data.catalog["projects"], "the last catalogue read is kept"


async def test_offline_keeps_last_catalogue(hass: HomeAssistant, online) -> None:
    entry = await _setup(hass)
    online.clear_requests()
    from custom_components.starter.const import CATALOG_URL

    online.get(CATALOG_URL, status=500)
    await entry.runtime_data.async_refresh_catalog()
    assert entry.runtime_data.online["ok"] is False
    assert len(entry.runtime_data.catalog["projects"]) == 6


async def test_state_and_plan(hass: HomeAssistant, hass_ws_client) -> None:
    await _setup(hass)
    client = await hass_ws_client(hass)
    await client.send_json_auto_id({"type": "starter/state"})
    state = (await client.receive_json())["result"]
    assert state["status"]["ha-light-card"] == "recommended"
    assert state["summary"]["areas"] == 1
    assert state["marketplace"] is False
    await client.send_json_auto_id(
        {"type": "starter/dashboard/plan", "slugs": ["ha-light-card", "ha-room-card", "ha-vacuum-card"], "mode": "both"}
    )
    plan = (await client.receive_json())["result"]
    titles = [v["title"] for v in plan["views"]]
    assert titles[0] == "Living room"
    room = plan["views"][0]["cards"]
    assert {"type": "custom:light-card", "entity": "light.lamp", "_starter": "ha-light-card"} in room
    assert any(c["type"] == "custom:room-card" and c.get("area") for c in room)
    # The ceiling light has no area: in the Home control theme view
    home = next(v for v in plan["views"] if v["kind"] == "theme" and v["title"] == "Home control")
    assert {"type": "custom:light-card", "entity": "light.ceiling", "_starter": "ha-light-card"} in home["cards"]


async def test_install_without_marketplace_is_refused(hass: HomeAssistant, hass_ws_client) -> None:
    await _setup(hass)
    client = await hass_ws_client(hass)
    await client.send_json_auto_id({"type": "starter/install", "slugs": ["ha-light-card"]})
    res = await client.receive_json()
    assert not res["success"]
    assert res["error"]["code"] == "marketplace_not_loaded"


async def test_commands_are_for_administrators(
    hass: HomeAssistant, hass_ws_client, hass_read_only_access_token
) -> None:
    await _setup(hass)
    client = await hass_ws_client(hass, hass_read_only_access_token)
    await client.send_json_auto_id({"type": "starter/state"})
    res = await client.receive_json()
    assert not res["success"]
    assert res["error"]["code"] == "unauthorized"


async def test_install_job_retries_and_goes_on(hass: HomeAssistant) -> None:
    """Mirrors the Marketplace of Home Assistant 2026.11: `async_install_repository`, validation errors returned."""
    calls: list[str] = []
    signalled: list[str] = []

    class Data:
        installed = False

    class Repo:
        def __init__(self, name: str) -> None:
            self.name = name
            self.tries = 0
            self.data = Data()

        async def async_install_repository(self, *, ref: str | None = None) -> None:
            calls.append(self.name)
            self.tries += 1
            if self.name.endswith("bad") or (self.name.endswith("flaky") and self.tries == 1):
                raise RuntimeError("GitHub 500")
            self.data.installed = True

    repos: dict[str, Repo] = {}

    class Manager:
        class repositories:  # noqa: N801 - mirrors the Marketplace's attribute
            list_installed: ClassVar[list[Any]] = []

            @staticmethod
            def get_by_full_name(name: str) -> Repo | None:
                return repos.get(name)

        @staticmethod
        async def async_register_repository(repository_full_name: str, category: str) -> list[str] | None:
            if repository_full_name.endswith("invalid"):
                return ["Repository is archived."]
            repos[repository_full_name] = Repo(repository_full_name)
            return None

    entry = MagicMock(runtime_data=Manager())
    loaded = MagicMock(return_value=[entry])

    async def no_wait(_s: float) -> None:
        return None

    async_dispatcher_connect(hass, "marketplace_repository_installed", lambda repo: signalled.append(repo.name))
    job = InstallJob(slugs=["ha-flaky", "ha-bad", "ha-int", "ha-invalid"])
    with patch.object(hass.config_entries, "async_loaded_entries", loaded):
        await async_install(hass, job, {"ha-int": "integration"}, lambda: None, sleep=no_wait)
    await hass.async_block_till_done()
    assert job.done == ["ha-flaky", "ha-int"]
    assert "ha-bad" in job.failed
    assert "archived" in job.failed["ha-invalid"], "a refused repository says why, without retries"
    assert job.restart_needed
    assert not job.running
    assert calls.count("juju35/ha-flaky") == 2
    assert sorted(signalled) == ["juju35/ha-flaky", "juju35/ha-int"], "a first install adds the Marketplace's entities"


async def test_diagnostics_have_no_names(hass: HomeAssistant) -> None:
    entry = await _setup(hass)
    diag = await async_get_config_entry_diagnostics(hass, entry)
    assert diag["fits"]["ha-light-card"] == 2
    assert "Lamp" not in str(diag)


async def test_unload_removes_the_panel(hass: HomeAssistant) -> None:
    entry = await _setup(hass)
    assert await hass.config_entries.async_unload(entry.entry_id)
    assert entry.state is ConfigEntryState.NOT_LOADED
    assert PANEL_URL_PATH not in hass.data.get(frontend.DATA_PANELS, {})


@pytest.mark.parametrize("mode", ["rooms", "themes"])
async def test_plan_modes(hass: HomeAssistant, mode: str) -> None:
    entry = await _setup(hass)
    plan = entry.runtime_data.dashboard_plan(["ha-light-card", "ha-room-card"], mode)
    kinds = {v["kind"] for v in plan["views"]}
    if mode == "rooms":
        # Cards without an area still have a home: a theme view
        assert "room" in kinds
    else:
        assert kinds == {"theme"}


async def test_saving_options_keeps_an_installation_going(hass: HomeAssistant) -> None:
    entry = await _setup(hass)
    m = entry.runtime_data
    m.job = InstallJob(slugs=["ha-light-card"])
    hass.config_entries.async_update_entry(entry, options={**entry.options, "badge": False})
    await hass.async_block_till_done()
    assert entry.runtime_data is m, "no reload"
    assert m.job.running
    assert m.installing() == ["ha-light-card"]
    badge = next(s for s in hass.states.async_all("sensor") if "since" in s.attributes)
    assert badge.attributes["badge"] is False


async def test_news_seen_by_item_not_by_day(hass: HomeAssistant) -> None:
    from custom_components.starter.catalog import clean_news

    entry = await _setup(hass)
    m = entry.runtime_data
    m.news_seen()
    assert m.news()["count"] == 0
    # Later the same day, the site lists a new project dated before the visit (its repository is older)
    m.news_items = clean_news({"items": [*m.news_items, {"slug": "ha-room-card", "kind": "new", "date": "2026-01-01"}]})
    m.installed.pop("ha-room-card", None)
    assert "ha-room-card" in m.news()["projects"]
    assert m.news()["dates"]["ha-room-card"] == "2026-01-01"
    m.news_seen()
    assert m.news()["projects"] == []


async def test_opening_the_panel_reads_the_site_when_stale(hass: HomeAssistant, hass_ws_client, online) -> None:
    entry = await _setup(hass)
    m = entry.runtime_data
    client = await hass_ws_client(hass)
    read = len(online.mock_calls)
    await client.send_json_auto_id({"type": "starter/subscribe"})
    assert (await client.receive_json())["success"]
    await hass.async_block_till_done(wait_background_tasks=True)
    assert len(online.mock_calls) == read, "just read: not read again"
    m.online["at"] = (dt_util.utcnow() - timedelta(hours=1)).isoformat()
    await client.send_json_auto_id({"type": "starter/scan"})
    while (await client.receive_json())["type"] != "result":
        pass
    await hass.async_block_till_done(wait_background_tasks=True)
    assert len(online.mock_calls) == read + 2, "catalogue and news read again"


async def test_news_back_in_the_list_are_not_news(hass: HomeAssistant) -> None:
    entry = await _setup(hass)
    m = entry.runtime_data
    m.news_seen()
    # As 1.5.0 left it: a list cut before the older new projects
    pool = next(i for i in m.news_items if i["slug"] == "ha-pool-card")
    full, m.news_items = m.news_items, [pool]
    m._stored["news_keys"] = ["new:ha-pool-card"]
    m._stored.pop("news_uncut")
    cut, m.news_items = m.news_items, full
    m._see_uncut(cut)
    assert "ha-vacuum-card" not in m.news()["projects"]
    assert "ha-vacuum-card" in m.news(dt_util.utcnow() - timedelta(days=7))["projects"]


async def test_news_notified_once(hass: HomeAssistant) -> None:
    calls: list[Any] = []

    async def record(call):
        calls.append(call.data)

    hass.services.async_register("notify", "phone", record)
    entry = await _setup(hass, notify=["notify.phone"])
    await hass.async_block_till_done()
    m = entry.runtime_data
    assert len(calls) == 1
    # A week later, nothing new: nothing sent again, even if What's new was never opened
    m._stored["notified"] = "2020-01-01T00:00:00+00:00"
    await m._async_notify_news()
    await hass.async_block_till_done()
    assert len(calls) == 1


async def test_subscription_sends_the_catalogue_once(hass: HomeAssistant, hass_ws_client) -> None:
    entry = await _setup(hass)
    client = await hass_ws_client(hass)
    await client.send_json_auto_id({"type": "starter/subscribe"})
    assert (await client.receive_json())["success"]
    first = (await client.receive_json())["event"]
    assert first["catalog"]["projects"]
    entry.runtime_data.changed()
    second = (await client.receive_json())["event"]
    assert "catalog" not in second
    assert second["catalog_rev"] == first["catalog_rev"]


def test_phone_header_option() -> None:
    assert clean_options({})["phone_header"] == "normal"
    assert clean_options({"phone_header": "tall"})["phone_header"] == "tall"
    assert clean_options({"phone_header": "huge"})["phone_header"] == "normal"


def test_house_and_rooms_options() -> None:
    options = clean_options({})
    assert options["house_style"] == "juju35"
    assert options["room_types"] == {}
    options = clean_options({"house_style": "castle", "room_types": {"a": "gym", "b": "spaceship"}})
    assert options["house_style"] == "juju35"
    assert options["room_types"] == {"a": "gym"}
    assert clean_options({"house_style": "cabin", "room_types": None})["house_style"] == "cabin"
    assert (options["room_levels"], options["room_order"], options["room_hidden"]) == ({}, [], [])
    options = clean_options(
        {
            "room_levels": {"a": "basement", "b": "moon", "c": "outside"},
            "room_order": ["b", "a", "b", 3],
            "room_hidden": "a",
        }
    )
    assert (options["room_levels"], options["room_order"], options["room_hidden"]) == (
        {"a": "basement", "c": "outside"},
        ["b", "a"],
        [],
    )


async def test_floors_steps_and_settings(hass: HomeAssistant, hass_ws_client) -> None:
    floor = fr.async_get(hass).async_create("Upstairs", level=1)
    fr.async_get(hass).async_create("Ground floor", level=0)
    entry = await _setup(hass)
    m = entry.runtime_data
    areas = ar.async_get(hass)
    area = areas.async_get_area_by_name("Living room")
    areas.async_update(area.id, floor_id=floor.floor_id)
    await m.async_scan()
    state = m.state()
    assert [f["name"] for f in state["floors"]] == ["Upstairs", "Ground floor"], "from the top down"
    living = next(a for a in state["areas"] if a["id"] == area.id)
    assert living["floor"] == floor.floor_id
    assert living["found"], "what makes projects fit in this area"

    m.job = InstallJob(slugs=["ha-light-card", "ha-camera", "ha-tapo"], done=["ha-light-card"], current="ha-tapo")
    m.job.failed["ha-camera"] = "no"
    job = m.job_steps()
    assert job["done"] == 2
    assert [s["state"] for s in job["steps"]] == ["done", "failed", "installing"]
    m.job.running = False
    assert m.job_steps() is None

    client = await hass_ws_client(hass)
    options = {"house_style": "chalet", "room_types": {area.id: "home_cinema"}}
    await client.send_json_auto_id({"type": "starter/settings/update", "options": options})
    assert (await client.receive_json())["success"]
    assert m.state()["options"]["house_style"] == "chalet"
    assert m.state()["options"]["room_types"] == {area.id: "home_cinema"}
    await client.send_json_auto_id({"type": "starter/settings/update", "options": {"house_style": "castle"}})
    assert not (await client.receive_json())["success"]
    assert area.id not in str(await async_get_config_entry_diagnostics(hass, entry)), "no name of a room"


async def test_steps_of_an_installation_stay_out_of_the_history(hass: HomeAssistant) -> None:
    entry = await _setup(hass)
    entry.runtime_data.job = InstallJob(slugs=[f"ha-project-{i}" for i in range(200)])
    entry.runtime_data.changed()
    await hass.async_block_till_done()
    state = next(s for s in hass.states.async_all("sensor") if "summary" in s.attributes)
    assert len(state.attributes["job"]["steps"]) == 200
    assert {"job", "installing"} <= state.state_info["unrecorded_attributes"]


async def test_dashboard_follows_the_rooms(hass: HomeAssistant) -> None:
    entry = await _setup(hass)
    m = entry.runtime_data
    attic = ar.async_get(hass).async_create("Attic")
    entities = er.async_get(hass)
    beam = entities.async_get_or_create("light", "demo_source", "beam", suggested_object_id="beam").entity_id
    entities.async_update_entity(beam, area_id=attic.id)
    hass.states.async_set(beam, "on", {"friendly_name": "Beam"})
    await m.async_scan()
    slugs = ["ha-light-card", "ha-room-card"]

    def rooms(mode: str = "rooms") -> list[str]:
        return [v["title"] for v in m.dashboard_plan(slugs, mode)["views"] if v["kind"] == "room"]

    def choose(**options: list[str]) -> None:
        hass.config_entries.async_update_entry(entry, options={**entry.options, **options})

    assert rooms() == ["Attic", "Living room"], "by name until they are arranged"
    living = ar.async_get(hass).async_get_area_by_name("Living room")
    choose(room_order=[living.id, attic.id])
    assert rooms() == ["Living room", "Attic"]
    choose(room_hidden=[attic.id])
    assert rooms("both") == ["Living room"]
    for mode in ("rooms", "themes", "both"):
        assert beam not in str(m.dashboard_plan(slugs, mode)), "no card of the room left out"
    assert living.id not in str(await async_get_config_entry_diagnostics(hass, entry))
