"""Installing ha-* projects with Home Assistant's Marketplace, and knowing which ones are installed.

The Marketplace (Home Assistant 2026.11) keeps its manager in the `runtime_data` of its single config entry. Only
these parts of it are used, each checked before use so a future Home Assistant fails with a clear message rather
than a crash:

- `repositories.list_installed`, `repositories.get_by_full_name`: what is installed, and a project's repository;
- `async_register_repository(repository_full_name=…, category=…)`: adds a project that is not in its list yet, as
  « Add from link » does;
- `repository.async_download_repository()`: what its Install button does;
- `repository.data.installed_version`, `repository.display_available_version`: versions shown in the panel.

Without the Marketplace (an older Home Assistant, the Marketplace disabled), nothing is installed: the panel shows
« Add from link » buttons instead.
"""

from __future__ import annotations

import asyncio
import logging
from collections.abc import Callable
from dataclasses import dataclass, field
from pathlib import Path
from typing import Any

from homeassistant.core import HomeAssistant
from homeassistant.exceptions import HomeAssistantError

from .const import DOMAIN, INSTALL_RETRY_DELAYS, ISSUES_URL, MARKETPLACE_DOMAIN, OWNER

_LOGGER = logging.getLogger(__name__)

REQUIRED = (
    "repositories.list_installed",
    "repositories.get_by_full_name",
    "async_register_repository",
)


class MarketplaceError(HomeAssistantError):
    """The Marketplace can't install: not loaded, disabled, or its internals changed."""

    def __init__(self, key: str, placeholders: dict[str, str] | None = None) -> None:
        super().__init__(translation_domain=DOMAIN, translation_key=key, translation_placeholders=placeholders)
        self.key = key


def category(kind: str) -> str:
    """The Marketplace category of a project kind."""
    return {"integration": "integration", "theme": "theme"}.get(kind, "plugin")


def full_name(slug: str) -> str:
    return f"{OWNER}/{slug}"


def manager(hass: HomeAssistant) -> Any:
    """The Marketplace manager, checked to be usable; raises MarketplaceError."""
    entries = hass.config_entries.async_loaded_entries(MARKETPLACE_DOMAIN)
    found = getattr(entries[0], "runtime_data", None) if entries else None
    if found is None:
        raise MarketplaceError("marketplace_not_loaded")
    for path in REQUIRED:
        obj = found
        for attr in path.split("."):
            if not hasattr(obj, attr):
                raise MarketplaceError("marketplace_not_supported", {"path": path, "issues": ISSUES_URL})
            obj = getattr(obj, attr)
    system = getattr(found, "system", None)
    if getattr(system, "disabled", False):
        raise MarketplaceError("marketplace_disabled", {"reason": str(getattr(system, "disabled_reason", "") or "?")})
    return found


def available(hass: HomeAssistant) -> bool:
    try:
        manager(hass)
    except MarketplaceError:
        return False
    return True


def installed_versions(hass: HomeAssistant) -> dict[str, dict[str, str | None]]:
    """The ha-* projects the Marketplace installed: slug → installed and available versions."""
    try:
        market = manager(hass)
    except MarketplaceError:
        return {}
    out: dict[str, dict[str, str | None]] = {}
    for repo in market.repositories.list_installed:
        data = getattr(repo, "data", None)
        name = str(getattr(data, "full_name", "") or "")
        owner, _, slug = name.partition("/")
        if owner.lower() != OWNER or not slug.startswith("ha-"):
            continue
        out[slug] = {
            "version": _str(getattr(data, "installed_version", None)),
            "available": _str(getattr(repo, "display_available_version", None)),
        }
    return out


def _str(value: Any) -> str | None:
    return str(value).lstrip("v") if value else None


def resource_slugs(hass: HomeAssistant) -> set[str]:
    """ha-* cards loaded as dashboard resources (installed by hand or by an older HACS)."""
    lovelace = hass.data.get("lovelace")
    resources = lovelace.get("resources") if isinstance(lovelace, dict) else getattr(lovelace, "resources", None)
    out: set[str] = set()
    try:
        items = resources.async_items() if resources is not None and getattr(resources, "loaded", True) else []
    except Exception:  # noqa: BLE001 - resources not loaded yet: nothing known
        items = []
    for item in items or []:
        url = str(item.get("url", ""))
        for marker in ("/hacsfiles/", "/community/"):
            if marker in url:
                slug = url.split(marker, 1)[1].split("/", 1)[0]
                if slug.startswith("ha-"):
                    out.add(slug)
    return out


def custom_component_domains(config_dir: str) -> set[str]:
    """Custom integrations on disk (blocking: run in the executor)."""
    path = Path(config_dir) / "custom_components"
    if not path.is_dir():
        return set()
    return {p.name for p in path.iterdir() if (p / "manifest.json").is_file()}


@dataclass
class InstallJob:
    """Projects being installed, one after the other, and how it goes."""

    slugs: list[str]
    done: list[str] = field(default_factory=list)
    failed: dict[str, str] = field(default_factory=dict)
    current: str | None = None
    running: bool = True
    restart_needed: bool = False

    def as_dict(self) -> dict[str, Any]:
        return {
            "slugs": self.slugs,
            "done": self.done,
            "failed": self.failed,
            "current": self.current,
            "running": self.running,
            "restart_needed": self.restart_needed,
        }


async def async_install(
    hass: HomeAssistant,
    job: InstallJob,
    kinds: dict[str, str],
    on_progress: Callable[[], None],
    sleep: Callable[[float], Any] = asyncio.sleep,
) -> None:
    """Install every project of the job; one failing does not stop the others."""
    try:
        for slug in job.slugs:
            job.current = slug
            on_progress()
            error = None
            for delay in (*INSTALL_RETRY_DELAYS, None):
                try:
                    await _install_one(hass, slug, kinds.get(slug, "card"))
                    error = None
                    break
                except MarketplaceError as err:
                    error = str(err) or err.key
                    break
                except Exception as err:  # noqa: BLE001 - reported per project, the next one goes on
                    error = str(err) or type(err).__name__
                    if delay is None:
                        break
                    _LOGGER.info("Could not install %s (%s), trying again in %s s", slug, error, delay)
                    await sleep(delay)
            if error is None:
                job.done.append(slug)
                if kinds.get(slug) == "integration":
                    job.restart_needed = True
            else:
                _LOGGER.warning("Could not install %s: %s", slug, error)
                job.failed[slug] = error
            on_progress()
    finally:
        job.current = None
        job.running = False
        on_progress()


async def _install_one(hass: HomeAssistant, slug: str, kind: str) -> None:
    market = manager(hass)
    name = full_name(slug)
    repo = market.repositories.get_by_full_name(name)
    if repo is None:
        await market.async_register_repository(repository_full_name=name, category=category(kind))
        repo = market.repositories.get_by_full_name(name)
    if repo is None:
        raise MarketplaceError("marketplace_not_found", {"repository": name})
    download = getattr(repo, "async_download_repository", None)
    if download is None:
        raise MarketplaceError("marketplace_not_supported", {"path": "async_download_repository", "issues": ISSUES_URL})
    await download()
