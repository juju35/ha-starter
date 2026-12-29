"""Constants of the Starter integration."""

from __future__ import annotations

from datetime import timedelta
from typing import Final

DOMAIN: Final = "starter"
VERSION: Final = "1.11.0"
NAME: Final = "Starter"
OWNER: Final = "juju35"

# Frontend files, served from the integration (frontend/), built from src/ by scripts/build-frontend.mjs.
FRONTEND_URL: Final = "/starter_frontend"
CARD_FILENAME: Final = "starter-card.js"
PANEL_FILENAME: Final = "starter-panel.js"
BADGE_FILENAME: Final = "starter-badge.js"
PANEL_URL_PATH: Final = "starter"
PANEL_ICON: Final = "mdi:rocket-launch-outline"
PANEL_ELEMENT: Final = "starter-panel"

# The catalogue and the news the showcase site publishes at every build, read again every CATALOG_INTERVAL.
CATALOG_URL: Final = "https://juju35.github.io/homeassistant-projects/starter/catalog.json"
NEWS_URL: Final = "https://juju35.github.io/homeassistant-projects/starter/news.json"
CATALOG_INTERVAL: Final = timedelta(hours=12)
# Opening the panel reads them again when the last read is older than this.
CATALOG_STALE: Final = timedelta(minutes=10)
CATALOG_TIMEOUT: Final = 20
# A scan follows the registries: devices or entities added, moved or removed are counted again after this delay.
RESCAN_DELAY: Final = 10.0

STORAGE_VERSION: Final = 1
STORAGE_KEY: Final = f"{DOMAIN}.state"

# Options (Settings tab of the panel, or the integration's Configure dialog).
CONF_BADGE: Final = "badge"
CONF_NEWS_FIT_ONLY: Final = "news_fit_only"
CONF_NOTIFY: Final = "notify"
CONF_HIDE_HEADER: Final = "hide_header"
DEFAULT_BADGE: Final = True
DEFAULT_NEWS_FIT_ONLY: Final = True
HIDE_HEADER_CHOICES: Final = ("never", "everyone")
# The header on phones: "normal" (90 px) or "tall" (118 px, the scene under the title).
CONF_PHONE_HEADER: Final = "phone_header"
PHONE_HEADERS: Final = ("normal", "tall")
# The house of the Analysis tab, and what each area looks like in it when the panel guesses wrong (area id → drawing).
CONF_HOUSE_STYLE: Final = "house_style"
HOUSE_STYLES: Final = ("juju35", "country", "modern", "apartment", "chalet", "coastal", "cabin")
CONF_ROOM_TYPES: Final = "room_types"
# How the areas are arranged: in the house, the basement or outside (area id → level), their order, those left out.
CONF_ROOM_LEVELS: Final = "room_levels"
ROOM_LEVELS: Final = ("house", "basement", "outside")
CONF_ROOM_ORDER: Final = "room_order"
CONF_ROOM_HIDDEN: Final = "room_hidden"
ROOM_TYPES: Final = (
    "living_room",
    "living_dining_room",
    "open_plan",
    "kitchen",
    "dining_room",
    "office",
    "bedroom",
    "nursery",
    "kids_room",
    "teen_room",
    "guest_room",
    "bathroom",
    "toilet",
    "laundry",
    "entryway",
    "hallway",
    "game_room",
    "home_cinema",
    "gym",
    "garage",
    "workshop",
    "server_room",
    "cellar",
    "attic",
    "terrace",
    "facade",
    "garden",
    "pool",
    "loggia",
    "veranda",
)

# Events and dispatcher signal.
SIGNAL_UPDATE: Final = f"{DOMAIN}_update"
EVENT_INSTALLED: Final = f"{DOMAIN}_installed"
EVENT_NEWS: Final = f"{DOMAIN}_news"

SERVICE_SCAN: Final = "scan"
SERVICE_REFRESH_CATALOG: Final = "refresh_catalog"

# The Marketplace (Home Assistant 2026.11), whose manager installs the projects.
MARKETPLACE_DOMAIN: Final = "marketplace"
# Waits before downloading a project again when GitHub fails to serve it (one per retry).
INSTALL_RETRY_DELAYS: Final = (20, 60)

# Days a project stays "new" in What's new when no visit was recorded yet.
NEWS_DEFAULT_DAYS: Final = 30

ISSUES_URL: Final = "https://github.com/juju35/ha-starter/issues"
SITE_URL: Final = "https://juju35.github.io/homeassistant-projects"
