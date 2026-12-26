"""Config flow of Starter: one entry, nothing to fill in; the options are in the panel's Settings tab."""

from __future__ import annotations

from typing import Any

import voluptuous as vol
from homeassistant.config_entries import ConfigEntry, ConfigFlow, ConfigFlowResult, OptionsFlow
from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers import selector

from .const import (
    CONF_BADGE,
    CONF_HIDE_HEADER,
    CONF_HOUSE_STYLE,
    CONF_NEWS_FIT_ONLY,
    CONF_NOTIFY,
    CONF_PHONE_HEADER,
    CONF_ROOM_HIDDEN,
    CONF_ROOM_LEVELS,
    CONF_ROOM_ORDER,
    CONF_ROOM_TYPES,
    DEFAULT_BADGE,
    DEFAULT_NEWS_FIT_ONLY,
    DOMAIN,
    HIDE_HEADER_CHOICES,
    HOUSE_STYLES,
    NAME,
    PHONE_HEADERS,
    ROOM_LEVELS,
    ROOM_TYPES,
)


def notify_choices(hass: HomeAssistant, current: list[str]) -> list[str]:
    """The notify services of the mobile app (phones), plus the ones already chosen."""
    services = hass.services.async_services().get("notify", {})
    phones = sorted(f"notify.{name}" for name in services if name.startswith("mobile_app_"))
    return sorted({*phones, *current})


def clean_options(options: dict[str, Any]) -> dict[str, Any]:
    """Options with their types checked, unknown keys dropped."""
    out: dict[str, Any] = {
        CONF_BADGE: bool(options.get(CONF_BADGE, DEFAULT_BADGE)),
        CONF_NEWS_FIT_ONLY: bool(options.get(CONF_NEWS_FIT_ONLY, DEFAULT_NEWS_FIT_ONLY)),
        CONF_NOTIFY: [s for s in options.get(CONF_NOTIFY, []) or [] if isinstance(s, str) and s.startswith("notify.")],
    }
    hide = options.get(CONF_HIDE_HEADER, "never")
    out[CONF_HIDE_HEADER] = hide if hide in HIDE_HEADER_CHOICES else "never"
    phone = options.get(CONF_PHONE_HEADER, "normal")
    out[CONF_PHONE_HEADER] = phone if phone in PHONE_HEADERS else "normal"
    style = options.get(CONF_HOUSE_STYLE)
    out[CONF_HOUSE_STYLE] = style if style in HOUSE_STYLES else HOUSE_STYLES[0]
    for key, choices in ((CONF_ROOM_TYPES, ROOM_TYPES), (CONF_ROOM_LEVELS, ROOM_LEVELS)):
        rooms = options.get(key)
        out[key] = {
            str(area): value for area, value in (rooms.items() if isinstance(rooms, dict) else ()) if value in choices
        }
    for key in (CONF_ROOM_ORDER, CONF_ROOM_HIDDEN):
        areas = options.get(key)
        out[key] = list(dict.fromkeys(a for a in (areas if isinstance(areas, list) else ()) if isinstance(a, str)))
    return out


class StarterConfigFlow(ConfigFlow, domain=DOMAIN):
    """One click: Starter needs nothing to start."""

    VERSION = 1

    async def async_step_user(self, user_input: dict[str, Any] | None = None) -> ConfigFlowResult:
        if self._async_current_entries():
            return self.async_abort(reason="single_instance_allowed")
        if user_input is not None:
            return self.async_create_entry(title=NAME, data={}, options=clean_options({}))
        return self.async_show_form(step_id="user")

    @staticmethod
    @callback
    def async_get_options_flow(config_entry: ConfigEntry) -> OptionsFlow:
        return StarterOptionsFlow()


class StarterOptionsFlow(OptionsFlow):
    """The same options as the panel's Settings tab."""

    async def async_step_init(self, user_input: dict[str, Any] | None = None) -> ConfigFlowResult:
        options = clean_options(dict(self.config_entry.options))
        if user_input is not None:
            return self.async_create_entry(data=clean_options({**options, **user_input}))
        schema = vol.Schema(
            {
                vol.Optional(CONF_BADGE, default=options[CONF_BADGE]): bool,
                vol.Optional(CONF_NEWS_FIT_ONLY, default=options[CONF_NEWS_FIT_ONLY]): bool,
                vol.Optional(CONF_NOTIFY, default=options[CONF_NOTIFY]): selector.SelectSelector(
                    selector.SelectSelectorConfig(
                        options=notify_choices(self.hass, options[CONF_NOTIFY]), multiple=True, custom_value=True
                    )
                ),
                vol.Optional(CONF_HIDE_HEADER, default=options[CONF_HIDE_HEADER]): selector.SelectSelector(
                    selector.SelectSelectorConfig(options=list(HIDE_HEADER_CHOICES), translation_key=CONF_HIDE_HEADER)
                ),
                vol.Optional(CONF_PHONE_HEADER, default=options[CONF_PHONE_HEADER]): selector.SelectSelector(
                    selector.SelectSelectorConfig(options=list(PHONE_HEADERS), translation_key=CONF_PHONE_HEADER)
                ),
                vol.Optional(CONF_HOUSE_STYLE, default=options[CONF_HOUSE_STYLE]): selector.SelectSelector(
                    selector.SelectSelectorConfig(options=list(HOUSE_STYLES), translation_key=CONF_HOUSE_STYLE)
                ),
            }
        )
        return self.async_show_form(step_id="init", data_schema=schema)
