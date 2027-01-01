# ha-starter

<!-- ha-marketplace:exclude-start -->
[![Marketplace](https://img.shields.io/badge/Marketplace-Custom-41BDF5.svg)](https://www.home-assistant.io/integrations/marketplace/)
[![HACS Validation](https://github.com/juju35/ha-starter/actions/workflows/hacs.yml/badge.svg)](https://github.com/juju35/ha-starter/actions/workflows/hacs.yml)
[![Validate](https://github.com/juju35/ha-starter/actions/workflows/validate.yml/badge.svg)](https://github.com/juju35/ha-starter/actions/workflows/validate.yml)
[![Lint](https://github.com/juju35/ha-starter/actions/workflows/lint.yml/badge.svg)](https://github.com/juju35/ha-starter/actions/workflows/lint.yml)
[![Release](https://img.shields.io/github/v/release/juju35/ha-starter)](https://github.com/juju35/ha-starter/releases/latest)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://github.com/juju35/ha-starter/blob/main/LICENSE)
[![Buy Me a Coffee](https://img.shields.io/badge/Buy%20Me%20a%20Coffee-FFDD00?logo=buymeacoffee&logoColor=black)](https://buymeacoffee.com/julienstep9)
<!-- ha-marketplace:exclude-end -->

<p align="center"><img src="https://raw.githubusercontent.com/juju35/ha-starter/main/custom_components/starter/brand/icon.png" alt="Starter" width="120"></p>

<p align="center">💛 <b>Free and open source.</b> Support my work with a coffee or a <a href="https://github.com/juju35/ha-starter">star on GitHub ⭐</a><br>
<a href="https://buymeacoffee.com/julienstep9"><img src="https://cdn.buymeacoffee.com/buttons/v2/default-yellow.png" alt="Buy Me a Coffee" height="36"></a></p>

Home Assistant integration that **looks at your home and tells you which ha-\* cards and integrations fit it**: it reads your rooms, devices and integrations, explains every recommendation (*TP-Link C200 ×2*, *Living room*), installs your selection through the Marketplace and builds a starter dashboard from the cards you picked. A sidebar panel and two cards are included.

[![Open your Home Assistant instance and open a repository inside the Marketplace.](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=juju35&repository=ha-starter&category=integration)

| Card | What it shows |
|---|---|
| `custom:starter-card` | The counts (recommended, installed, new) and the first projects to install, each with its reasons and an *Install* button |
| `custom:starter-mini-card` | The illustrated header alone, with the number of projects to install; opens the full card in place |

<p><img src="https://raw.githubusercontent.com/juju35/ha-starter/main/screenshots/panel-recommend.png" alt="Starter panel, recommendations" width="560"> <img src="https://raw.githubusercontent.com/juju35/ha-starter/main/screenshots/card.png" alt="starter-card" width="300"></p>

## Features

### Analysis

- **Your home cut open**: your areas on their floors, each one drawn for what it is (30 kinds of room, from the nursery to the workshop), with the devices found in it and the projects that fit hung on its wall — tick them there; terrace, garden and pool are outside, on the grass, servers and network in the basement
- **Seven houses to choose from**: the red-roofed juju35 house, country, modern, apartment, chalet, seaside or mobile home, by day and by night with the theme
- **The illustration of a room is yours to correct**: guessed from its name and its icon, changed in the settings
- Areas, devices, integrations and entities, read from the Home Assistant registries and scanned again a few seconds after they change (new device, new room)
- What fits by theme, in the drawers of a filing cabinet, and when the catalogue was last read

### Recommendations

- **The reasons of each project**: what made it fit (devices and their count, integrations, rooms), whether it is installed, optional or not for this home; hide one with *Not for me*, it comes back from the *Hidden* filter
- **By category**, a drawer and its cards for each, **or by room**, filters (to install, installed, optional, hidden) and a **search across every project** of the catalogue, recommended or not, French words included
- **One-click installation** of the selection through the Marketplace, with its progress; installing an integration asks for **one restart at the end**, cards and themes work right away
- **Updates with new features**: an installed project whose new version brings features shows *Update*

### What's new

- New projects and the features of recent releases, since your last visit, 7 or 30 days, only those that fit your home if you like
- A count on the sidebar entry and an optional weekly notification to the phones of your choice, never twice for the same news

### Dashboard

- One view per room, one per theme or both, built from the cards of what you selected
- **Preview it with each project's screenshots**, untick a card, then create it — your existing dashboards are never touched

### Cards

- `custom:starter-card`: the counts and the first projects to install, with an *Install* button each (administrators)
- `custom:starter-mini-card`: a compact header that opens the full card
- An illustrated header: the rocket on its launch pad, lifting off while projects install, with their progress step by step
- In the panel, an illustrated header of its own for each tab

### Integration

- **The catalogue lives on the showcase site**: projects, detection rules and news are read from it at start, every 12 hours and when you open the panel, so a new project reaches you without a Starter update; the last catalogue is kept for a restart without network
- **Projects to install**, **News** and **Updates with new features** sensors, `starter_installed` and `starter_news` events, `starter.scan` and `starter.refresh_catalog` actions
- Administrators only: the panel, its commands and the actions
- Diagnostics download with counts and project ids only: no name of a room, device or person
- English, French, German, Spanish, Serbian (Cyrillic and Latin), Italian, Dutch, Portuguese, Polish, Romanian, Danish, Swedish, Bulgarian, Russian, Ukrainian, Hungarian, Slovak, Czech, Slovenian, Latvian and Greek

## Supported integrations

| Integration | What Starter uses it for |
|---|---|
| <img src="https://brands.home-assistant.io/homeassistant/icon.png" alt="" width="16"> [Marketplace](https://www.home-assistant.io/integrations/marketplace/) (Home Assistant 2026.11) | Installs the projects you select. Without it, Starter still analyses and recommends, with a link to each project |

Detection reads every integration of your home through the registries: there is nothing to configure for it.

## Prerequisites

- Home Assistant 2024.12 or later (2026.11 or later for the one-click installation)
- An administrator account

<!-- ha-marketplace:exclude-start -->
## Installation

### Via the Marketplace (recommended)

Click the button below to add the repository directly:

[![Add to the Marketplace](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=juju35&repository=ha-starter&category=integration)

Then click **Install** and restart Home Assistant.

Or manually:

1. Open **Settings → Marketplace → Add from link** (top right; this needs a GitHub account connected)
2. Add `https://github.com/juju35/ha-starter` — Type: **Integration**
3. Open **Starter** and click **Install**
4. Restart Home Assistant

The card is **part of the integration**: at startup it is added to the dashboard resources (`/starter_frontend/starter-card.js`, module). The cards Starter installs for you go to `/local/community/`, like any card of the Marketplace. After an install or an update, restart Home Assistant and refresh the browser (clear the companion app cache if needed).

### Manual

Copy `custom_components/starter/` to `/config/custom_components/starter/`, then restart Home Assistant.
<!-- ha-marketplace:exclude-end -->

## Configuration

### Integration

[![Add integration](https://my.home-assistant.io/badges/config_flow_start.svg)](https://my.home-assistant.io/redirect/config_flow_start/?domain=starter)

**Settings → Devices & services → Add integration → Starter**: there is nothing to fill in. The **Starter** entry appears in the sidebar and the first analysis runs right away.

| Option | Default | Description |
|---|---|---|
| Count on the sidebar item | On | The number of news on the Starter entry of the sidebar |
| Only projects that fit my home | On | What's new and its count keep the projects that fit your home |
| Phones told about the news | none | Notify actions that get the news, once a week at most |
| Hide the panel's top bar | Never | *Never* or *For everyone*: the tabs alone at the top |
| Header on phones | Normal | *Normal* or *Tall*: 118 px, with the scene under the title and the button |
| House style | juju35 house | The house of the Analysis tab: *juju35 house*, *Country house*, *Modern house*, *Apartment*, *Chalet*, *Seaside house* or *Mobile home*. On a computer, the apartment building is drawn without the floors of its neighbours when the whole of it does not fit in the height of the window |
| Your rooms | Automatic | The illustration of each area, among 30 kinds of room; *Automatic* guesses it from the name and the icon of the area (panel only) |
| Where each room is | Home Assistant's floors | *House*, *Basement* or *Outdoors* for each area: a room in the basement is drawn under the lawn, one outdoors on the grass. Only the places such a room can have are offered: a living room stays in the house, a garden outdoors, a garage goes anywhere. A pool is outdoors and a cellar on no floor in the basement until you choose (panel only) |
| Order of the rooms | Home Assistant's | Drag the rooms, or use their arrows, within their floor: the Analysis, *By room* and the Starter dashboard follow it (panel only) |
| Rooms left out | none | Areas that are not in the house, in *By room* or on the Starter dashboard; the projects found only there stay recommended, for the whole home (panel only) |

The same options are in the panel's **Settings** tab.

### Panel

| Tab | Content |
|---|---|
| Analysis | Your home cut open: what Starter found (areas, devices, entities, integrations), each area on its floor with its devices and its projects, the outdoors, the servers and the network, then what fits by theme and when the catalogue was read |
| Recommendations | The projects by category or by room, their reasons, the filters and the search; the box your selection goes in, with its counts, the restart note and *Install*, then the installation's progress |
| What's new | New projects and new features of the projects you have, since your last visit, 7 or 30 days |
| Dashboard | The views of the Starter dashboard (per room, per theme or both) on a wall tablet, with each card drawn from its project's screenshots; untick a card, then *Create the Starter dashboard* |
| Settings | The options above, for administrators |

On a phone, the selection becomes a bar at the bottom of the screen, with its count and the *Install* button.

### Card

```yaml
type: custom:starter-card
```

| Option | Default | Description |
|---|---|---|
| `title` | Starter | Card title |
| `max_items` | `3` | Projects shown (1 to 10) |
| `illustration` | `true` | Illustrated header: hills, a cottage and the rocket on its launch pad; the rocket lifts off while projects install and is in flight once everything is installed |
| `animations` | `true` | The animations and the transitions: `false` stops everything that moves in this card, as the reduced motion setting of the system does for all of them |
| `illustration_theme` | `auto` | `auto` (follows the Home Assistant theme), `day` or `night` |
| `language` | Auto | Force language: `en`, `fr`, `de`, `es`, `sr`, `sr-Latn`, `it`, `nl`, `pt`, `pl`, `ro`, `da`, `sv`, `bg`, `ru`, `uk`, `hu`, `sk`, `cs`, `sl`, `lv` or `el` (auto-detects from HA settings) |

Every option is set in the visual editor. *Install* is shown to administrators only.

### Mini card

```yaml
type: custom:starter-mini-card
```

The header alone, with the number of projects to install; the button at the top right opens the full card in place. It takes the same options as `custom:starter-card` (both: set in the same visual editor).

### Entities

| Entity | Description |
|---|---|
| `sensor.starter_projects_to_install` | Number of recommended projects not installed; the first ones (`projects`, with their reasons), `installed`, `hidden`, the `summary` of the analysis, `scanned_at` the projects being installed (`installing`) and the steps of the installation (`job`) as attributes |
| `sensor.starter_news` | Number of news not seen yet; new `projects`, projects with new `features`, `since` (the last visit) and `badge` (the sidebar count is on) as attributes |
| `sensor.starter_updates_with_new_features` | Number of installed projects whose newer version brings features; their `projects` as attribute |

### Actions

`starter.scan` analyses the home again now; `starter.refresh_catalog` reads the catalogue and the news from the site now. Both are reserved to administrators.

### Events

| Event | When | Data |
|---|---|---|
| `starter_installed` | An installation ends | `projects`, `restart_needed` |
| `starter_news` | New projects appear in the catalogue | `projects` |

```yaml
triggers:
  - trigger: event
    event_type: starter_installed
conditions:
  - condition: template
    value_template: "{{ trigger.event.data.restart_needed }}"
actions:
  - action: persistent_notification.create
    data:
      message: "Starter installed {{ trigger.event.data.projects | join(', ') }}: restart Home Assistant to finish."
```

### Diagnostics

**Settings → Devices & services → Starter → ⋮ → Download diagnostics** gives the options, the counts of the analysis and the ids of the projects that fit. No name of a room, device or person is included.

## Screenshots

### Panel

Recommendations by room:

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-starter/main/screenshots/panel-room.png" alt="recommendations by room" width="480"> | <img src="https://raw.githubusercontent.com/juju35/ha-starter/main/screenshots/panel-room-dark.png" alt="recommendations by room, dark" width="480"> |

Search across every project, recommended or not:

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-starter/main/screenshots/panel-search.png" alt="search" width="480"> | <img src="https://raw.githubusercontent.com/juju35/ha-starter/main/screenshots/panel-search-dark.png" alt="search, dark" width="480"> |

The selection while it installs (dark):

<img src="https://raw.githubusercontent.com/juju35/ha-starter/main/screenshots/panel-recommend-dark.png" alt="recommendations, dark" width="900">

What's new:

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-starter/main/screenshots/panel-news.png" alt="what's new" width="480"> | <img src="https://raw.githubusercontent.com/juju35/ha-starter/main/screenshots/panel-news-dark.png" alt="what's new, dark" width="480"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-starter/main/screenshots/panel-news-quiet.png" alt="nothing new: the last 7 days" width="480"> | <img src="https://raw.githubusercontent.com/juju35/ha-starter/main/screenshots/panel-news-quiet-dark.png" alt="nothing new: the last 7 days, dark" width="480"> |

The Starter dashboard, previewed before it is created:

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-starter/main/screenshots/panel-dashboard.png" alt="dashboard preview" width="480"> | <img src="https://raw.githubusercontent.com/juju35/ha-starter/main/screenshots/panel-dashboard-dark.png" alt="dashboard preview, dark" width="480"> |

Analysis and Settings:

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-starter/main/screenshots/panel-analysis.png" alt="analysis" width="480"> | <img src="https://raw.githubusercontent.com/juju35/ha-starter/main/screenshots/panel-analysis-dark.png" alt="analysis, dark" width="480"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-starter/main/screenshots/panel-settings.png" alt="settings" width="480"> | <img src="https://raw.githubusercontent.com/juju35/ha-starter/main/screenshots/panel-settings-dark.png" alt="settings, dark" width="480"> |

The other houses of the Analysis tab:

| House | Light | Dark |
|---|---|---|
| Country house | <img src="https://raw.githubusercontent.com/juju35/ha-starter/main/screenshots/house-country.png" alt="country house" width="320"> | <img src="https://raw.githubusercontent.com/juju35/ha-starter/main/screenshots/house-country-dark.png" alt="country house, dark" width="320"> |
| Modern house | <img src="https://raw.githubusercontent.com/juju35/ha-starter/main/screenshots/house-modern.png" alt="modern house" width="320"> | <img src="https://raw.githubusercontent.com/juju35/ha-starter/main/screenshots/house-modern-dark.png" alt="modern house, dark" width="320"> |
| Apartment | <img src="https://raw.githubusercontent.com/juju35/ha-starter/main/screenshots/house-apartment.png" alt="apartment" width="320"> | <img src="https://raw.githubusercontent.com/juju35/ha-starter/main/screenshots/house-apartment-dark.png" alt="apartment, dark" width="320"> |
| Chalet | <img src="https://raw.githubusercontent.com/juju35/ha-starter/main/screenshots/house-chalet.png" alt="chalet" width="320"> | <img src="https://raw.githubusercontent.com/juju35/ha-starter/main/screenshots/house-chalet-dark.png" alt="chalet, dark" width="320"> |
| Seaside house | <img src="https://raw.githubusercontent.com/juju35/ha-starter/main/screenshots/house-coastal.png" alt="seaside house" width="320"> | <img src="https://raw.githubusercontent.com/juju35/ha-starter/main/screenshots/house-coastal-dark.png" alt="seaside house, dark" width="320"> |
| Mobile home | <img src="https://raw.githubusercontent.com/juju35/ha-starter/main/screenshots/house-cabin.png" alt="mobile home" width="320"> | <img src="https://raw.githubusercontent.com/juju35/ha-starter/main/screenshots/house-cabin-dark.png" alt="mobile home, dark" width="320"> |

On a phone:

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-starter/main/screenshots/panel-phone.png" alt="phone" width="260"> | <img src="https://raw.githubusercontent.com/juju35/ha-starter/main/screenshots/panel-phone-dark.png" alt="phone, dark" width="260"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-starter/main/screenshots/phone-tall.png" alt="On a phone, tall header" width="260"> | <img src="https://raw.githubusercontent.com/juju35/ha-starter/main/screenshots/phone-tall-dark.png" alt="On a phone, tall header, dark" width="260"> |

The sidebar entry with the count of news:

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-starter/main/screenshots/sidebar.png" alt="sidebar" width="256"> | <img src="https://raw.githubusercontent.com/juju35/ha-starter/main/screenshots/sidebar-dark.png" alt="sidebar, dark" width="256"> |

### Cards

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-starter/main/screenshots/card.png" alt="starter-card" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-starter/main/screenshots/card-dark.png" alt="starter-card, dark" width="400"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-starter/main/screenshots/mini-card.png" alt="starter-mini-card" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-starter/main/screenshots/mini-card-dark.png" alt="starter-mini-card, dark" width="400"> |

### Animations

The rocket of the cards stands on its launch pad. While projects install, it lifts off and each one is ticked; once everything is installed, it is in flight. The animation stops when the system asks for reduced motion.

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-starter/main/screenshots/card-installing.gif" alt="installing" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-starter/main/screenshots/card-installing-dark.gif" alt="installing, dark" width="400"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-starter/main/screenshots/mini-card-installing.gif" alt="mini card, installing" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-starter/main/screenshots/mini-card-installing-dark.gif" alt="mini card, installing, dark" width="400"> |

Each tab of the panel has its own scene, by day and by night with the theme, that follows what happens there:

| Tab | Light | Dark |
|---|---|---|
| **Analysis**: the magnifier sweeps the home while a scan runs | <img src="https://raw.githubusercontent.com/juju35/ha-starter/main/screenshots/header-analysis.gif" alt="header of Analysis, scanning" width="440"> | <img src="https://raw.githubusercontent.com/juju35/ha-starter/main/screenshots/header-analysis-dark.gif" alt="header of Analysis, scanning, dark" width="440"> |
| **Recommendations**: the rocket lifts off while projects install, each one is ticked in the constellation; it has flown to them once everything is installed | <img src="https://raw.githubusercontent.com/juju35/ha-starter/main/screenshots/header-recommend.gif" alt="header of Recommendations, installing" width="440"> | <img src="https://raw.githubusercontent.com/juju35/ha-starter/main/screenshots/header-recommend-dark.gif" alt="header of Recommendations, installing, dark" width="440"> |
| **What's new**: parcels come down to the mailbox; with nothing new the sky is empty and the flag is down | <img src="https://raw.githubusercontent.com/juju35/ha-starter/main/screenshots/header-news.gif" alt="header of What's new" width="440"> | <img src="https://raw.githubusercontent.com/juju35/ha-starter/main/screenshots/header-news-dark.gif" alt="header of What's new, dark" width="440"> |
| **Dashboard**: a crane places the cards on a big screen, full once the dashboard is created | <img src="https://raw.githubusercontent.com/juju35/ha-starter/main/screenshots/header-dashboard.gif" alt="header of Dashboard" width="440"> | <img src="https://raw.githubusercontent.com/juju35/ha-starter/main/screenshots/header-dashboard-dark.gif" alt="header of Dashboard, dark" width="440"> |
| **Settings**: the gears of the workshop turn while a setting is not saved | <img src="https://raw.githubusercontent.com/juju35/ha-starter/main/screenshots/header-settings.gif" alt="header of Settings, not saved" width="440"> | <img src="https://raw.githubusercontent.com/juju35/ha-starter/main/screenshots/header-settings-dark.gif" alt="header of Settings, not saved, dark" width="440"> |

## How it works

1. At start, then a few seconds after the areas, devices or entities change, Starter reads the registries: rooms, devices (with their manufacturer and model), loaded integrations and visible entities
2. At start, every 12 hours and when the panel is opened (10 minutes after the last read at least), it reads the catalogue (`starter/catalog.json`) and the news (`starter/news.json`) of the showcase site; the last ones read are kept for a restart without network
3. Each project's rule is matched against the home: integrations, entity domains and device classes, entity ids, manufacturers, a minimum (counted in devices, an entity without a device counting for one) and a country. What it found becomes the reasons shown on the tile
4. A project already installed (through the Marketplace, as a dashboard resource or as a custom integration) is marked installed; one that replaces an integration you have is optional; one you hid stays hidden
5. *Install* asks the Marketplace to add and download each project, one after the other; one failing does not stop the others
6. *Create the Starter dashboard* builds a new dashboard from the rules' card templates: per room for the cards of an area, entity or device, per theme for the others

To debug:

```yaml
logger:
  logs:
    custom_components.starter: debug
```

## Development

```bash
npm install --no-save --no-package-lock acorn@8.19.0 && node scripts/build-frontend.mjs   # assembles the panel and the cards (not committed)
pip install -r requirements_test.txt && pytest
node --test test/*.test.mjs
```

The panel and the cards are ES modules in `src/starter-panel/` and `src/starter-card/` (translations one file per language in `src/starter-card/i18n/`), assembled into `custom_components/starter/frontend/` by `scripts/build-frontend.mjs`. The catalogue and the news are not in this repository: they are published by the [showcase site](https://juju35.github.io/homeassistant-projects/).

The screenshots are rendered by `python scripts/screenshots.py` (Playwright, mock data, light and dark); the **Screenshots** workflow commits them to pull requests.

### Releasing

1. Bump the version in `custom_components/starter/manifest.json` and in `STARTER_CARD_VERSION` (`src/starter-card/card-picker.js`), and add a `## <version>` section at the top of [CHANGELOG.md](https://github.com/juju35/ha-starter/blob/main/CHANGELOG.md)
2. Merge to `main`, then run the **Release** workflow by hand (`gh workflow run release.yml`): it creates the tag and the release with the changelog as notes (other bumps: `gh workflow run release.yml`)

## Translations

The integration, its panel and its cards follow the language of Home Assistant:

| Language | Code |
|---|---|
| Français | `fr` |
| English | `en` |
| Deutsch | `de` |
| Español | `es` |
| Српски | `sr` |
| Srpski (latinica) | `sr-Latn` |
| Italiano | `it` |
| Nederlands | `nl` |
| Português (Portugal) | `pt` |
| Polski | `pl` |
| Română | `ro` |
| Dansk | `da` |
| Svenska | `sv` |
| Български | `bg` |
| Русский | `ru` |
| Українська | `uk` |
| Magyar | `hu` |
| Slovenčina | `sk` |
| Čeština | `cs` |
| Slovenščina | `sl` |
| Latviešu | `lv` |
| Ελληνικά | `el` |

Contributions for additional languages are welcome!

## License

[MIT](https://github.com/juju35/ha-starter/blob/main/LICENSE)

## Support

If you find this project useful, you can support its development:

<a href="https://buymeacoffee.com/julienstep9"><img src="https://cdn.buymeacoffee.com/buttons/v2/default-yellow.png" alt="Buy Me a Coffee" height="50"></a>
