# Starter — notes for agents

Home Assistant custom integration that looks at the home (areas, devices, integrations, entities), recommends the
ha-* projects that fit it, installs them through the Marketplace and builds a starter dashboard from their cards.
A panel (`frontend/starter-panel.js`) and two cards (`frontend/starter-card.js`: `starter-card`,
`starter-mini-card`) are served by the integration.

## Where the data comes from
- The **catalogue** (projects, categories, detection rules, card templates) and the **news** (new projects and
  feature releases of the last 90 days) are published by the showcase site at every deployment:
  `https://juju35.github.io/homeassistant-projects/starter/catalog.json` and `…/starter/news.json`. Nothing is
  shipped here: a new project or rule reaches users without a Starter release. Fetched at start and every 12 h,
  kept in the store so it works offline after the first run.
- `catalog.py` validates both files strictly (unknown fields dropped, images only from the owner's raw GitHub).

## Layout
```
custom_components/starter/
├── __init__.py      # setup, static path, card resource, sidebar badge, websocket commands (admin only), panel
├── manager.py       # StarterManager: store, refresh, scan debounce, statuses, news, install job, notifications
├── scanner.py       # scan(hass) → Home; match(home, rule) → Fit (reasons shown on the tiles)
├── marketplace.py   # the Marketplace manager: installed versions, register + download, restart needed
├── dashboard.py     # plan(): one view per room and/or per theme, cards from the rules' templates
├── sensor.py        # recommended / news / updates sensors (attributes read by the cards and the badge)
├── config_flow.py   # one entry, one click; options: badge, news fit only, phones to notify, house style, kinds of room
└── diagnostics.py   # counts and project ids only, no names
```

## Rules
- Admin only: every websocket command and the panel require an administrator.
- Never touch an existing dashboard: Starter creates `starter-dashboard` (or `-2`, `-3`…).
- Installing an integration asks for one restart at the end; cards work right away.

## Tests
`node scripts/build-frontend.mjs` first, then `pytest`, `node --test test/*.test.mjs`, `python scripts/screenshots.py`.
