# Changelog

## 1.12.0 - 2027-01-01

### Features
- **`animations: false`**: stops everything that moves in one card, its animations and its transitions, and keeps its states and its buttons. In YAML and in the visual editor, for the full card and the mini card. Nothing changes without it, and the reduced motion setting of the system still stops them everywhere.

## 1.11.2 - 2026-12-30

### Fixes
- **Panel**: opened before any dashboard, on a page that has already loaded more than 250 files, the texts it shares with the card are shown in your language instead of staying in English

### Performance
- The JavaScript files of the release are minified: they are about a quarter smaller, so dashboards download and read them faster.

## 1.11.1 - 2026-12-30

### Performance
- The panel opens faster the first time after an update, away from home above all: Home Assistant now sends the files of the integration compressed, 120 KB instead of 370 KB

## 1.11.0 - 2026-12-29

### Features
- **Analysis**: a new picture for a room that is a kitchen, a dining room and a living room in one, with its fridge, its oven and its hob, a table and a sofa. A room named *Open space*, *Pièce de vie*, *Wohnküche* or *Kitchen and living* gets it by itself; for the others, it is in the choice of illustrations.

## 1.10.2 - 2026-12-29

### Fixes
- **Analysis**: the apartment building loses the floors of its neighbours as soon as the bottom of the house would be out of the screen, measured on the page and again when the window changes. It went by a fixed height of window, so it stayed whole on screens where it did not fit.

## 1.10.1 - 2026-12-29

### Fixes
- The **Starter** device shows the installed version: it had stayed at 1.0.1.

## 1.10.0 - 2026-12-29

### Features
- **Analysis**: the apartment building fits the screen: on a computer too low for the whole of it, it is drawn without the floors of its neighbours. The rooms keep their size, and the floors are back in a taller window.

## 1.9.2 - 2026-12-28

### Fixes
- **Your rooms**: a room moved up by its handle no longer stops at the first room it passes, and **Escape** puts it back where it was.

## 1.9.1 - 2026-12-27

### Fixes
- **Your rooms**: the car of the garage is a new, more detailed green one.
- **Analysis**: so is the one beside the house of the header.
- When a value changes, the card is updated in place instead of being written again: hover, focus, scroll and animations are kept.

## 1.9.0 - 2026-12-27

### Features
- **Your rooms**: a room can now be **Outdoors** too, beside **House** and **Basement**. A garden, a pool, a terrace or a house front is there by itself. Only the places such a room can have are offered: a living room stays in the house, a garden outside, a garage goes anywhere; a choice made before that is not one of them is ignored. A cellar on no floor is in the basement.

### Fixes
- **Your rooms**: the car of the garage is drawn anew, with real proportions, wheel arches and its cable plugged in the nose.
- **Your rooms**: a room dragged quickly over several others stops where it is put down, not one place further on; it follows the pointer when the page scrolls, and Escape puts it back.

## 1.8.0 - 2026-12-26

### Features
- **Your rooms**: arrange them in the settings as they are at home. Each room goes in the house or in the basement, takes its place on its floor by dragging it or with its arrows, or is left out.
- The Analysis, *By room* and the Starter dashboard follow this order, without the rooms left out; a project found only in one of these is shown for the whole home.

### Fixes
- **Panel**: every tab starts from its top and as it was at first, the browser's back button included, instead of staying where you left it; the projects in your box are kept.
- **Your rooms**: the garage no longer shows a piece of the pillar beside it.

## 1.7.1 - 2026-12-26

### Fixes
- **Analysis**: a click on a project now says what it did. A bar under the house names the project put in your box or taken out of it, counts the selection and installs it from there, with the progress and the errors.
- **Analysis**: a room shows its first projects and « +N », which opens all of them; the others, installed ones first, could not be reached from the house.
- **Your rooms**: the bedroom has a drawing of its own, a double bed between two lamps; the single bed with its teddy bear is the child's room.
- **Your rooms**: the cellar has its own drawing, with its wine rack and its barrels; the servers are now a 29th kind of room, *Servers and network*. The attic shows its telescope and its trunk, and the living room, the kitchen, the office, the garden and the balcony are no longer cut at the edges.
- **What's new**: with nothing new since your last visit, the page shows the last 7 days under a cat asleep on the empty mailbox; with nothing there either, two recommended projects to discover.
- **Panel**: a page left open during an update no longer stays blank when the panel is opened again.

## 1.7.0 - 2026-12-26

### Features
- **Analysis**: your home cut open. Your areas are on their floors, each one drawn for what it is, with the devices found in it and the projects that fit hung on its wall, to tick there; the terrace, the garden and the pool are outside on the grass, the servers and the network in the basement.
- **Your house**: the red-roofed juju35 house, a country house, a modern one, an apartment, a chalet, a seaside house or a mobile home, chosen in the settings, by day and by night.
- **Your rooms**: 28 illustrations, guessed from the name (in the 22 languages) and the icon of each area; the settings show the guess and let you change it.
- **Recommendations**: a filing cabinet with a drawer per category and a card per project, its screenshot in full; by room, the projects hang on the wall of the room; what you select goes in a box, the installation shows the rocket and its steps.
- **What's new**: the projects that just arrived in large, the updates day by day with their screenshot.
- **Dashboard**: the preview on a wall tablet, hung in the room of the view.
- **Cards**: the rocket on its launch pad stands out of the header; it lifts off while projects install, with their progress and their steps, and each project shows its screenshot.
- The screenshots follow the dark theme when a project has a dark one.
- The illustrations load as they come into view: the browser only keeps the ones your home uses, until they change.
- The recommendations sensor has the steps of the installation (`job`) and the screenshot of each project as attributes.

## 1.6.2 - 2026-12-26

### Fixes
- **Cards**: a card drawn again no longer leaves the page shorter for an instant, which could move the scroll position of the dashboard.

## 1.6.1 - 2026-12-24

### Fixes
- **Panel**: the illustrated header follows a switch between the light and dark modes at once, without reloading the page.

## 1.6.0 - 2026-12-22

### Features
- Each tab of the panel has its own illustrated header: the home cut open under a magnifier (Analysis), the rocket on its launch pad (Recommendations), parcels coming down to the mailbox (What's new), a crane placing cards on a big screen (Dashboard), the workshop (Settings), by day and by night.
- The scenes follow what happens: a scan sweeps the home, the rocket lifts off and the projects are ticked while an installation runs, the sky is empty with nothing new, the screen is full once the dashboard is created, the gears turn while a setting is not saved.
- The line under the title says what the open tab holds: areas, devices and integrations, new projects and features, views and cards, catalogue and version.
- The status pill says when a scan runs and when a setting is not saved yet; on a phone or a tablet it is a dot, as in the folded bar, so the scene shows.

### Fixes
- The screenshots of Recommendations, What's new and the dashboard preview no longer blink when a project is ticked, a filter changes or an installation moves on: the ones already loaded stay in place, and a part of the panel that did not change is not drawn again.
- A screenshot that cannot be loaded stays hidden, instead of showing and going at every change.

## 1.5.1 - 2026-12-22

### Fixes
- What's new lists every new project of the period again: the list stopped at the 200 latest items, so a few busy days of releases hid the projects added before them, and older releases of the projects you have. They show under 7 and 30 days, without counting as unseen.
- Opening the panel, or a new scan, reads the site again when the last read is over 10 minutes old: a project published during the day no longer waits for the 12-hour read. What's new adds it to the list on screen.

## 1.5.0 - 2026-12-22

### Features
- Add **Header on phones** to Settings: Tall gives phones a 118 px header, with the scene under the title and the buttons.
- Draw the header, the tabs and the folded bar up to the edges of the screen on phones with a status bar, a camera or a status capsule, their content staying clear of it.

## 1.4.0 - 2026-12-22

### Features
- Add detail to the welcome scene in the illustrated header.

## 1.3.3 - 2026-12-21

### Fixes
- On a narrow screen, the status pill of the panel's top bar no longer covers the title: the pill and the subtitle shorten with an ellipsis, the title stays whole

## 1.3.2 - 2026-12-21

### Fixes
- The panel's top bar shows Home Assistant's menu button on a narrow screen (or with the sidebar hidden), as the other panels do, so the sidebar can be opened from Starter

## 1.3.1 - 2026-12-20

### Fixes
- Select all / Unselect all is one link in the header of the selection (Recommendations and What's new), instead of two large buttons: it unticks everything once all the projects on screen are ticked
- Keep all / Leave all out of the dashboard preview is one link too, that switches the same way

## 1.3.0 - 2026-12-20

### Features
- Select all and Unselect all in the selection of Recommendations and What's new: select all ticks the projects on screen that fit the home (filter and search included), never the installed or hidden ones
- A box with three states on each group of Recommendations (by category and by room) and on the new projects: ticks the whole group, or unticks it once full
- Keep all and Leave all out on each view of the dashboard preview

## 1.2.1 - 2026-12-20

### Fixes
- Installing from Starter works with the Marketplace of Home Assistant 2026.11: every project failed, Starter called a Marketplace method that does not exist (#8)
- A first install adds the project's update entity, as the Marketplace's own Install button does
- A repository the Marketplace refuses says why, instead of « not found »

## 1.2.0 - 2026-12-20

### Features
- An info button on every project tile of Recommendations and What's new opens the project's page on the showcase site
- New projects in What's new show their screenshot, like the recommendation tiles

### Fixes
- The fit chip of new projects keeps its icon aligned (only device names are cut)
- The screenshots keep their height while they load, so the page no longer jumps when a tile is ticked
- A screenshot that no longer exists is left out instead of shown broken
- A manufacturer is only dropped from a device name when the model starts with it as a whole word

## 1.1.0 - 2026-12-20

### Features
- Each recommendation tile shows the project's screenshot, so the card can be seen before it is chosen

### Fixes
- Long device names no longer overflow the recommendation tiles: they are cut with an ellipsis, the full name on hover
- Area chips are visible again on the tiles (their background matched the tile's)
- A device whose model already names its manufacturer is no longer labelled twice (« Météo-France mobile API »)

## 1.0.1 - 2026-12-20

### Maintenance
- README laid out like the other ha-* projects: card table, features per tab and card, entities, how it works, development, translations

## 1.0.0 - 2026-12-20

### Features
- First release: analysis of the home (areas, devices, integrations, entities) and recommendations of the ha-* projects that fit it, each with its reasons
- Starter panel: Analysis, Recommendations (by category or by room, filters, search across every project, selection and one-click installation through the Marketplace), What's new, Dashboard and Settings tabs
- Starter dashboard: one view per room, one per theme or both, previewed with each project's screenshots before it is created
- Catalogue and news read from the showcase site at start and every 12 hours, kept for a restart without network
- `custom:starter-card` and `custom:starter-mini-card`, Projects to install, News and Updates with new features sensors, a count of news on the sidebar entry, weekly notifications of the news
- `starter.scan` and `starter.refresh_catalog` actions, `starter_installed` and `starter_news` events
- English, French, German, Spanish, Serbian (Cyrillic and Latin), Italian, Dutch, Portuguese, Polish, Romanian, Danish, Swedish, Bulgarian, Russian, Ukrainian, Hungarian, Slovak, Czech, Slovenian, Latvian and Greek
