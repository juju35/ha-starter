"""Render the Starter cards and panel with mock data and save the README screenshots.

Usage: python scripts/screenshots.py  (needs `pip install playwright pillow` and `playwright install chromium`;
CHROMIUM_PATH=/path/to/chrome to use another browser)
A screenshot is rewritten only when its decoded pixels change, so a re-render never commits identical images.
The clock is frozen on Sunday 20 December 2026 in Paris. The home, its devices and the catalogue are made up; the
projects show their real captures, kept small in scripts/cards/ (no network during a render).
"""

import json
import os
import shutil
import subprocess
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
FRONTEND = ROOT / "custom_components/starter/frontend"
CARDS = ROOT / "scripts/cards"
# The card and panel files are assembled from their ES modules in src/ (build output, not committed).
subprocess.run(["node", "scripts/build-frontend.mjs"], cwd=ROOT, check=True)
CARD_JS = (FRONTEND / "starter-card.js").read_text()
PANEL_JS = (FRONTEND / "starter-panel.js").read_text()
NOW = "2026-12-20T15:00:00+01:00"
SCANNED = "2026-12-20T14:58:00+01:00"
WIDTH = 460
ROCKET = "M13.13 22.19L11.5 18.36C13.07 17.78 14.54 17 15.9 16.09L13.13 22.19M5.64 12.5L1.81 10.87L7.91 8.1C7 9.46 6.22 10.93 5.64 12.5M19.22 4C19.5 4 19.75 4 19.96 4.05C20.13 5.44 19.94 8.3 16.66 11.58C14.96 13.29 12.93 14.6 10.65 15.47L8.5 13.37C9.42 11.06 10.73 9.03 12.42 7.34C15.18 4.58 17.64 4 19.22 4M19.22 2C17.24 2 14.24 2.69 11 5.93C8.81 8.12 7.5 10.53 6.65 12.64C6.37 13.39 6.56 14.21 7.11 14.77L9.24 16.89C9.62 17.27 10.13 17.5 10.66 17.5C10.89 17.5 11.13 17.44 11.36 17.35C13.5 16.53 15.88 15.19 18.07 13C23.73 7.34 21.61 2.39 21.61 2.39S20.7 2 19.22 2M14.54 9.46C13.76 8.68 13.76 7.41 14.54 6.63S16.59 5.85 17.37 6.63C18.14 7.41 18.15 8.68 17.37 9.46C16.59 10.24 15.32 10.24 14.54 9.46M8.88 16.53L7.47 15.12L8.88 16.53M6.24 22L9.88 18.36C9.54 18.27 9.21 18.12 8.91 17.91L4.83 22H6.24M2 22H3.41L8.18 17.24L6.76 15.83L2 20.59V22M2 19.17L6.09 15.09C5.88 14.79 5.73 14.47 5.64 14.12L2 17.76V19.17Z"

THEMES = {
    "light": {
        "--primary-background-color": "#e8eaed",
        "--secondary-background-color": "#ececec",
        "--card-background-color": "#ffffff",
        "--primary-text-color": "#212121",
        "--secondary-text-color": "#727272",
        "--divider-color": "rgba(0,0,0,.12)",
    },
    "dark": {
        "--primary-background-color": "#111111",
        "--secondary-background-color": "#282828",
        "--card-background-color": "#1c1c1c",
        "--primary-text-color": "#e1e1e1",
        "--secondary-text-color": "#9b9b9b",
        "--divider-color": "rgba(225,225,225,.12)",
    },
}
COMMON = {
    "--primary-color": "#03a9f4",
    "--info-color": "#039be5",
    "--success-color": "#43a047",
    "--warning-color": "#ffa600",
    "--error-color": "#db4437",
    "--disabled-text-color": "#9e9e9e",
    "--text-primary-color": "#ffffff",
}

# Material Design Icons drawn by the <ha-icon> stub (@mdi/js).
ICONS = {
    "floor-lamp": "M15,2L17,9H7L9,2M11,10H13V20H16V22H8V20H11V10Z",
    "robot-vacuum": "M12,2C14.65,2 17.19,3.06 19.07,4.93L17.65,6.35C16.15,4.85 14.12,4 12,4C9.88,4 7.84,4.84 6.35,6.35L4.93,4.93C6.81,3.06 9.35,2 12,2M3.66,6.5L5.11,7.94C4.39,9.17 4,10.57 4,12A8,8 0 0,0 12,20A8,8 0 0,0 20,12C20,10.57 19.61,9.17 18.88,7.94L20.34,6.5C21.42,8.12 22,10.04 22,12A10,10 0 0,1 12,22A10,10 0 0,1 2,12C2,10.04 2.58,8.12 3.66,6.5M12,6A6,6 0 0,1 18,12C18,13.59 17.37,15.12 16.24,16.24L14.83,14.83C14.08,15.58 13.06,16 12,16C10.94,16 9.92,15.58 9.17,14.83L7.76,16.24C6.63,15.12 6,13.59 6,12A6,6 0 0,1 12,6M12,8A1,1 0 0,0 11,9A1,1 0 0,0 12,10A1,1 0 0,0 13,9A1,1 0 0,0 12,8Z",
    "cctv": "M6.03 12.03L8.03 15.5L5.5 18.68L2 12.62L6.03 12.03M17 18V15.29C17.88 14.9 18.5 14.03 18.5 13C18.5 12.43 18.3 11.9 17.97 11.5L19.94 10.35C20.95 9.76 21.3 8.47 20.71 7.46L19.33 5.06C18.74 4.05 17.45 3.7 16.44 4.28L8.31 9C7.36 9.53 7.03 10.75 7.58 11.71L9.08 14.31C9.63 15.26 10.86 15.59 11.81 15.04L13.69 13.96C13.94 14.55 14.41 15.03 15 15.29V18C15 19.1 15.9 20 17 20H22V18H17Z",
    "floor-plan": "M10,5V10H9V5H5V13H9V12H10V17H9V14H5V19H12V17H13V19H19V17H21V21H3V3H21V15H19V10H13V15H12V9H19V5H10Z",
    "webcam": "M12,2A7,7 0 0,1 19,9A7,7 0 0,1 12,16A7,7 0 0,1 5,9A7,7 0 0,1 12,2M12,4A5,5 0 0,0 7,9A5,5 0 0,0 12,14A5,5 0 0,0 17,9A5,5 0 0,0 12,4M12,6A3,3 0 0,1 15,9A3,3 0 0,1 12,12A3,3 0 0,1 9,9A3,3 0 0,1 12,6M6,22A2,2 0 0,1 4,20C4,19.62 4.1,19.27 4.29,18.97L6.11,15.81C7.69,17.17 9.75,18 12,18C14.25,18 16.31,17.17 17.89,15.81L19.71,18.97C19.9,19.27 20,19.62 20,20A2,2 0 0,1 18,22H6Z",
    "pool": "M2,15C3.67,14.25 5.33,13.5 7,13.17V5A3,3 0 0,1 10,2C11.31,2 12.42,2.83 12.83,4H10A1,1 0 0,0 9,5V6H14V5A3,3 0 0,1 17,2C18.31,2 19.42,2.83 19.83,4H17A1,1 0 0,0 16,5V14.94C18,14.62 20,13 22,13V15C19.78,15 17.56,17 15.33,17C13.11,17 10.89,15 8.67,15C6.44,15 4.22,16 2,17V15M14,8H9V10H14V8M14,12H9V13C10.67,13.16 12.33,14.31 14,14.79V12M2,19C4.22,18 6.44,17 8.67,17C10.89,17 13.11,19 15.33,19C17.56,19 19.78,17 22,17V19C19.78,19 17.56,21 15.33,21C13.11,21 10.89,19 8.67,19C6.44,19 4.22,20 2,21V19Z",
    "shield-home": "M11,13H13V16H16V11H18L12,6L6,11H8V16H11V13M12,1L21,5V11C21,16.55 17.16,21.74 12,23C6.84,21.74 3,16.55 3,11V5L12,1Z",
    "home-lightbulb-outline": "M5 20V12H2L12 3L22 12H19V20H5M12 5.69L7 10.19V18H17V10.19L12 5.69M11 17V16H13V17H11M11 15C10.72 15 10.5 14.78 10.5 14.5V13.6C9.6 13.08 9 12.11 9 11C9 9.34 10.34 8 12 8C13.66 8 15 9.34 15 11C15 12.11 14.4 13.08 13.5 13.6V14.5C13.5 14.78 13.28 15 13 15H11Z",
    "washing-machine": "M14.83,11.17C16.39,12.73 16.39,15.27 14.83,16.83C13.27,18.39 10.73,18.39 9.17,16.83L14.83,11.17M6,2H18A2,2 0 0,1 20,4V20A2,2 0 0,1 18,22H6A2,2 0 0,1 4,20V4A2,2 0 0,1 6,2M7,4A1,1 0 0,0 6,5A1,1 0 0,0 7,6A1,1 0 0,0 8,5A1,1 0 0,0 7,4M10,4A1,1 0 0,0 9,5A1,1 0 0,0 10,6A1,1 0 0,0 11,5A1,1 0 0,0 10,4M12,8A6,6 0 0,0 6,14A6,6 0 0,0 12,20A6,6 0 0,0 18,14A6,6 0 0,0 12,8Z",
    "magnify-scan": "M17 22V20H20V17H22V20.5C22 20.89 21.84 21.24 21.54 21.54C21.24 21.84 20.89 22 20.5 22H17M7 22H3.5C3.11 22 2.76 21.84 2.46 21.54C2.16 21.24 2 20.89 2 20.5V17H4V20H7V22M17 2H20.5C20.89 2 21.24 2.16 21.54 2.46C21.84 2.76 22 3.11 22 3.5V7H20V4H17V2M7 2V4H4V7H2V3.5C2 3.11 2.16 2.76 2.46 2.46C2.76 2.16 3.11 2 3.5 2H7M10.5 6C13 6 15 8 15 10.5C15 11.38 14.75 12.2 14.31 12.9L17.57 16.16L16.16 17.57L12.9 14.31C12.2 14.75 11.38 15 10.5 15C8 15 6 13 6 10.5C6 8 8 6 10.5 6M10.5 8C9.12 8 8 9.12 8 10.5C8 11.88 9.12 13 10.5 13C11.88 13 13 11.88 13 10.5C13 9.12 11.88 8 10.5 8Z",
    "star-four-points-outline": "M12,6.7L13.45,10.55L17.3,12L13.45,13.45L12,17.3L10.55,13.45L6.7,12L10.55,10.55L12,6.7M12,1L9,9L1,12L9,15L12,23L15,15L23,12L15,9L12,1Z",
    "star-four-points": "M12,1L9,9L1,12L9,15L12,23L15,15L23,12L15,9L12,1Z",
    "book-open-variant": "M12 21.5C10.65 20.65 8.2 20 6.5 20C4.85 20 3.15 20.3 1.75 21.05C1.65 21.1 1.6 21.1 1.5 21.1C1.25 21.1 1 20.85 1 20.6V6C1.6 5.55 2.25 5.25 3 5C4.11 4.65 5.33 4.5 6.5 4.5C8.45 4.5 10.55 4.9 12 6C13.45 4.9 15.55 4.5 17.5 4.5C18.67 4.5 19.89 4.65 21 5C21.75 5.25 22.4 5.55 23 6V20.6C23 20.85 22.75 21.1 22.5 21.1C22.4 21.1 22.35 21.1 22.25 21.05C20.85 20.3 19.15 20 17.5 20C15.8 20 13.35 20.65 12 21.5M12 8V19.5C13.35 18.65 15.8 18 17.5 18C18.7 18 19.9 18.15 21 18.5V7C19.9 6.65 18.7 6.5 17.5 6.5C15.8 6.5 13.35 7.15 12 8M13 11.5C14.11 10.82 15.6 10.5 17.5 10.5C18.41 10.5 19.26 10.59 20 10.78V9.23C19.13 9.08 18.29 9 17.5 9C15.73 9 14.23 9.28 13 9.84V11.5M17.5 11.67C15.79 11.67 14.29 11.93 13 12.46V14.15C14.11 13.5 15.6 13.16 17.5 13.16C18.54 13.16 19.38 13.24 20 13.4V11.9C19.13 11.74 18.29 11.67 17.5 11.67M20 14.57C19.13 14.41 18.29 14.33 17.5 14.33C15.67 14.33 14.17 14.6 13 15.13V16.82C14.11 16.16 15.6 15.83 17.5 15.83C18.54 15.83 19.38 15.91 20 16.07V14.57Z",
    "view-dashboard-outline": "M19,5V7H15V5H19M9,5V11H5V5H9M19,13V19H15V13H19M9,17V19H5V17H9M21,3H13V9H21V3M11,3H3V13H11V3M21,11H13V21H21V11M11,15H3V21H11V15Z",
    "download": "M5,20H19V18H5M19,9H15V3H9V9H5L12,16L19,9Z",
    "progress-download": "M13,2.03C17.73,2.5 21.5,6.25 21.95,11C22.5,16.5 18.5,21.38 13,21.93V19.93C16.64,19.5 19.5,16.61 19.96,12.97C20.5,8.58 17.39,4.59 13,4.05V2.05L13,2.03M11,2.06V4.06C9.57,4.26 8.22,4.84 7.1,5.74L5.67,4.26C7.19,3 9.05,2.25 11,2.06M4.26,5.67L5.69,7.1C4.8,8.23 4.24,9.58 4.05,11H2.05C2.25,9.04 3,7.19 4.26,5.67M2.06,13H4.06C4.24,14.42 4.81,15.77 5.69,16.9L4.27,18.33C3.03,16.81 2.26,14.96 2.06,13M7.1,18.37C8.23,19.25 9.58,19.82 11,20V22C9.04,21.79 7.18,21 5.67,19.74L7.1,18.37M12,16.5L7.5,12H11V8H13V12H16.5L12,16.5Z",
    "new-box": "M20,4C21.11,4 22,4.89 22,6V18C22,19.11 21.11,20 20,20H4C2.89,20 2,19.11 2,18V6C2,4.89 2.89,4 4,4H20M8.5,15V9H7.25V12.5L4.75,9H3.5V15H4.75V11.5L7.3,15H8.5M13.5,10.26V9H9.5V15H13.5V13.75H11V12.64H13.5V11.38H11V10.26H13.5M20.5,14V9H19.25V13.5H18.13V10H16.88V13.5H15.75V9H14.5V14A1,1 0 0,0 15.5,15H19.5A1,1 0 0,0 20.5,14Z",
    "bell-outline": "M10 21H14C14 22.1 13.1 23 12 23S10 22.1 10 21M21 19V20H3V19L5 17V11C5 7.9 7 5.2 10 4.3V4C10 2.9 10.9 2 12 2S14 2.9 14 4V4.3C17 5.2 19 7.9 19 11V17L21 19M17 11C17 8.2 14.8 6 12 6S7 8.2 7 11V18H17V11Z",
    "cellphone": "M17,19H7V5H17M17,1H7C5.89,1 5,1.89 5,3V21A2,2 0 0,0 7,23H17A2,2 0 0,0 19,21V3C19,1.89 18.1,1 17,1Z",
    "page-layout-header": "M6,2H18A2,2 0 0,1 20,4V20A2,2 0 0,1 18,22H6A2,2 0 0,1 4,20V4A2,2 0 0,1 6,2M6,4V8H18V4H6Z",
    "information-outline": "M11,9H13V7H11M12,20C7.59,20 4,16.41 4,12C4,7.59 7.59,4 12,4C16.41,4 20,7.59 20,12C20,16.41 16.41,20 12,20M12,2A10,10 0 0,0 2,12A10,10 0 0,0 12,22A10,10 0 0,0 22,12A10,10 0 0,0 12,2M11,17H13V11H11V17Z",
    "door": "M8,3C6.89,3 6,3.89 6,5V21H18V5C18,3.89 17.11,3 16,3H8M8,5H16V19H8V5M13,11V13H15V11H13Z",
    "home-outline": "M12 5.69L17 10.19V18H15V12H9V18H7V10.19L12 5.69M12 3L2 12H5V20H11V14H13V20H19V12H22",
    "sofa-outline": "M21 9V7C21 5.35 19.65 4 18 4H14C13.23 4 12.53 4.3 12 4.78C11.47 4.3 10.77 4 10 4H6C4.35 4 3 5.35 3 7V9C1.35 9 0 10.35 0 12V17C0 18.65 1.35 20 3 20V22H5V20H19V22H21V20C22.65 20 24 18.65 24 17V12C24 10.35 22.65 9 21 9M14 6H18C18.55 6 19 6.45 19 7V9.78C18.39 10.33 18 11.12 18 12V14H13V7C13 6.45 13.45 6 14 6M5 7C5 6.45 5.45 6 6 6H10C10.55 6 11 6.45 11 7V14H6V12C6 11.12 5.61 10.33 5 9.78V7M22 17C22 17.55 21.55 18 21 18H3C2.45 18 2 17.55 2 17V12C2 11.45 2.45 11 3 11S4 11.45 4 12V16H20V12C20 11.45 20.45 11 21 11S22 11.45 22 12V17Z",
    "stove": "M6,14H8L11,17H9L6,14M4,4H5V3A1,1 0 0,1 6,2H10A1,1 0 0,1 11,3V4H13V3A1,1 0 0,1 14,2H18A1,1 0 0,1 19,3V4H20A2,2 0 0,1 22,6V19A2,2 0 0,1 20,21V22H17V21H7V22H4V21A2,2 0 0,1 2,19V6A2,2 0 0,1 4,4M18,7A1,1 0 0,1 19,8A1,1 0 0,1 18,9A1,1 0 0,1 17,8A1,1 0 0,1 18,7M14,7A1,1 0 0,1 15,8A1,1 0 0,1 14,9A1,1 0 0,1 13,8A1,1 0 0,1 14,7M20,6H4V10H20V6M4,19H20V12H4V19M6,7A1,1 0 0,1 7,8A1,1 0 0,1 6,9A1,1 0 0,1 5,8A1,1 0 0,1 6,7M13,14H15L18,17H16L13,14Z",
    "cog": "M12,15.5A3.5,3.5 0 0,1 8.5,12A3.5,3.5 0 0,1 12,8.5A3.5,3.5 0 0,1 15.5,12A3.5,3.5 0 0,1 12,15.5M19.43,12.97C19.47,12.65 19.5,12.33 19.5,12C19.5,11.67 19.47,11.34 19.43,11L21.54,9.37C21.73,9.22 21.78,8.95 21.66,8.73L19.66,5.27C19.54,5.05 19.27,4.96 19.05,5.05L16.56,6.05C16.04,5.66 15.5,5.32 14.87,5.07L14.5,2.42C14.46,2.18 14.25,2 14,2H10C9.75,2 9.54,2.18 9.5,2.42L9.13,5.07C8.5,5.32 7.96,5.66 7.44,6.05L4.95,5.05C4.73,4.96 4.46,5.05 4.34,5.27L2.34,8.73C2.21,8.95 2.27,9.22 2.46,9.37L4.57,11C4.53,11.34 4.5,11.67 4.5,12C4.5,12.33 4.53,12.65 4.57,12.97L2.46,14.63C2.27,14.78 2.21,15.05 2.34,15.27L4.34,18.73C4.46,18.95 4.73,19.03 4.95,18.95L7.44,17.94C7.96,18.34 8.5,18.68 9.13,18.93L9.5,21.58C9.54,21.82 9.75,22 10,22H14C14.25,22 14.46,21.82 14.5,21.58L14.87,18.93C15.5,18.67 16.04,18.34 16.56,17.94L19.05,18.95C19.27,19.03 19.54,18.95 19.66,18.73L21.66,15.27C21.78,15.05 21.73,14.78 21.54,14.63L19.43,12.97Z",
    "lightning-bolt": "M11 15H6L13 1V9H18L11 23V15Z",
    "meter-electric": "M12 2C7.04 2 3 6.04 3 11C3 14.91 5.5 18.24 9 19.47V22H11V19.94C11.33 20 11.66 20 12 20S12.67 20 13 19.94V22H15V19.47C18.5 18.23 21 14.9 21 11C21 6.04 16.96 2 12 2M14.25 14L11.25 17L9.75 15.5L11 14.25L9.75 13L12.75 10L14.25 11.5L13 12.75L14.25 14M16 9H8V7H16V9Z",
    "calendar-blank-multiple": "M21 17V8H7V17H21M21 3C22.1 3 23 3.9 23 5V17C23 18.1 22.1 19 21 19H7C5.89 19 5 18.1 5 17V5C5 3.9 5.9 3 7 3H8V1H10V3H18V1H20V3H21M3 21H17V23H3C1.89 23 1 22.1 1 21V9H3V21Z",
    "radiator": "M7.95,3L6.53,5.19L7.95,7.4H7.94L5.95,10.5L4.22,9.6L5.64,7.39L4.22,5.19L6.22,2.09L7.95,3M13.95,2.89L12.53,5.1L13.95,7.3L13.94,7.31L11.95,10.4L10.22,9.5L11.64,7.3L10.22,5.1L12.22,2L13.95,2.89M20,2.89L18.56,5.1L20,7.3V7.31L18,10.4L16.25,9.5L17.67,7.3L16.25,5.1L18.25,2L20,2.89M2,22V14A2,2 0 0,1 4,12H20A2,2 0 0,1 22,14V22H20V20H4V22H2M6,14A1,1 0 0,0 5,15V17A1,1 0 0,0 6,18A1,1 0 0,0 7,17V15A1,1 0 0,0 6,14M10,14A1,1 0 0,0 9,15V17A1,1 0 0,0 10,18A1,1 0 0,0 11,17V15A1,1 0 0,0 10,14M14,14A1,1 0 0,0 13,15V17A1,1 0 0,0 14,18A1,1 0 0,0 15,17V15A1,1 0 0,0 14,14M18,14A1,1 0 0,0 17,15V17A1,1 0 0,0 18,18A1,1 0 0,0 19,17V15A1,1 0 0,0 18,14Z",
    "zigbee": "M4.06,6.15C3.97,6.17 3.88,6.22 3.8,6.28C2.66,7.9 2,9.87 2,12A10,10 0 0,0 12,22C15,22 17.68,20.68 19.5,18.6L17,18.85C14.25,19.15 11.45,19.19 8.66,18.96C7.95,18.94 7.24,18.76 6.59,18.45C5.73,18.06 5.15,17.23 5.07,16.29C5.06,16.13 5.12,16 5.23,15.87L7.42,13.6L15.03,5.7V5.6H10.84C8.57,5.64 6.31,5.82 4.06,6.15M20.17,17.5C20.26,17.47 20.35,17.44 20.43,17.39C21.42,15.83 22,14 22,12A10,10 0 0,0 12,2C9.22,2 6.7,3.13 4.89,4.97H5.17C8.28,4.57 11.43,4.47 14.56,4.65C15.5,4.64 16.45,4.82 17.33,5.17C18.25,5.53 18.89,6.38 19,7.37C19,7.53 18.93,7.7 18.82,7.82L9.71,17.19L9,17.95V18.06H13.14C15.5,18 17.84,17.81 20.17,17.5Z",
    "nas": "M4,5C2.89,5 2,5.89 2,7V17C2,18.11 2.89,19 4,19H20C21.11,19 22,18.11 22,17V7C22,5.89 21.11,5 20,5H4M4.5,7A1,1 0 0,1 5.5,8A1,1 0 0,1 4.5,9A1,1 0 0,1 3.5,8A1,1 0 0,1 4.5,7M7,7H20V17H7V7M8,8V16H11V8H8M12,8V16H15V8H12M16,8V16H19V8H16M9,9H10V10H9V9M13,9H14V10H13V9M17,9H18V10H17V9Z",
    "robot-mower": "M1 14V5H13C18.5 5 23 9.5 23 15V17H20.83C20.42 18.17 19.31 19 18 19C16.69 19 15.58 18.17 15.17 17H10C9.09 18.21 7.64 19 6 19C3.24 19 1 16.76 1 14M6 11C4.34 11 3 12.34 3 14C3 15.66 4.34 17 6 17C7.66 17 9 15.66 9 14C9 12.34 7.66 11 6 11M15 10V12H20.25C19.92 11.27 19.5 10.6 19 10H15Z",
    "garage-variant": "M22 9V20H20V11H4V20H2V9L12 5L22 9M19 12H5V14H19V12M19 18H5V20H19V18M19 15H5V17H19V15Z",
    "snowflake-thermometer": "M14.46 9.41L11 7.38V5.12L12.71 3.41L11.29 2L10 3.29L8.71 2L7.29 3.41L9 5.12V7.38L6.5 8.82L4.5 7.69L3.92 5.36L2 5.88L2.47 7.65L.7 8.12L1.22 10.05L3.55 9.43L5.55 10.56V13.45L3.55 14.58L1.22 13.96L.7 15.89L2.47 16.36L2 18.12L3.93 18.64L4.55 16.31L6.55 15.18L9 16.62V18.88L7.29 20.59L8.71 22L10 20.71L11.29 22L12.7 20.59L11 18.88V16.62L14.46 14.61M7.5 10.56L10 9.11L12.5 10.56V13.44L10 14.89L7.5 13.44M19 5C17.89 5 17 5.89 17 7V13.76C16.36 14.33 16 15.15 16 16C16 17.66 17.34 19 19 19S22 17.66 22 16C22 15.15 21.64 14.33 21 13.77V7C21 5.89 20.11 5 19 5M19 6C19.55 6 20 6.45 20 7V8H18V7C18 6.45 18.45 6 19 6",
    "calendar-sync": "M18,11V12.5C21.19,12.5 23.09,16.05 21.33,18.71L20.24,17.62C21.06,15.96 19.85,14 18,14V15.5L15.75,13.25L18,11M18,22V20.5C14.81,20.5 12.91,16.95 14.67,14.29L15.76,15.38C14.94,17.04 16.15,19 18,19V17.5L20.25,19.75L18,22M19,3H18V1H16V3H8V1H6V3H5A2,2 0 0,0 3,5V19A2,2 0 0,0 5,21H14C13.36,20.45 12.86,19.77 12.5,19H5V8H19V10.59C19.71,10.7 20.39,10.94 21,11.31V5A2,2 0 0,0 19,3Z",
    "weather-partly-cloudy": "M12.74,5.47C15.1,6.5 16.35,9.03 15.92,11.46C17.19,12.56 18,14.19 18,16V16.17C18.31,16.06 18.65,16 19,16A3,3 0 0,1 22,19A3,3 0 0,1 19,22H6A4,4 0 0,1 2,18A4,4 0 0,1 6,14H6.27C5,12.45 4.6,10.24 5.5,8.26C6.72,5.5 9.97,4.24 12.74,5.47M11.93,7.3C10.16,6.5 8.09,7.31 7.31,9.07C6.85,10.09 6.93,11.22 7.41,12.13C8.5,10.83 10.16,10 12,10C12.7,10 13.38,10.12 14,10.34C13.94,9.06 13.18,7.86 11.93,7.3M13.55,3.64C13,3.4 12.45,3.23 11.88,3.12L14.37,1.82L15.27,4.71C14.76,4.29 14.19,3.93 13.55,3.64M6.09,4.44C5.6,4.79 5.17,5.19 4.8,5.63L4.91,2.82L7.87,3.5C7.25,3.71 6.65,4.03 6.09,4.44M18,9.71C17.91,9.12 17.78,8.55 17.59,8L19.97,9.5L17.92,11.73C18.03,11.08 18.05,10.4 18,9.71M3.04,11.3C3.11,11.9 3.24,12.47 3.43,13L1.06,11.5L3.1,9.28C3,9.93 2.97,10.61 3.04,11.3M19,18H16V16A4,4 0 0,0 12,12A4,4 0 0,0 8,16H6A2,2 0 0,0 4,18A2,2 0 0,0 6,20H19A1,1 0 0,0 20,19A1,1 0 0,0 19,18Z",
    "puzzle": "M20.5,11H19V7C19,5.89 18.1,5 17,5H13V3.5A2.5,2.5 0 0,0 10.5,1A2.5,2.5 0 0,0 8,3.5V5H4A2,2 0 0,0 2,7V10.8H3.5C5,10.8 6.2,12 6.2,13.5C6.2,15 5,16.2 3.5,16.2H2V20A2,2 0 0,0 4,22H7.8V20.5C7.8,19 9,17.8 10.5,17.8C12,17.8 13.2,19 13.2,20.5V22H17A2,2 0 0,0 19,20V16H20.5A2.5,2.5 0 0,0 23,13.5A2.5,2.5 0 0,0 20.5,11Z",
    "menu": "M3,6H21V8H3V6M3,11H21V13H3V11M3,16H21V18H3V16Z",
    "shape": "M11,13.5V21.5H3V13.5H11M12,2L17.5,11H6.5L12,2M17.5,13C20,13 22,15 22,17.5C22,20 20,22 17.5,22C15,22 13,20 13,17.5C13,15 15,13 17.5,13Z",
}

# Generic Material icons for the other rows of the mock Home Assistant sidebar.
SIDEBAR_ICONS = {
    "home": "M10,20V14H14V20H19V12H22L12,3L2,12H5V20H10Z",
    "cog": "M12,15.5A3.5,3.5 0 0,1 8.5,12A3.5,3.5 0 0,1 12,8.5A3.5,3.5 0 0,1 15.5,12A3.5,3.5 0 0,1 12,15.5M19.43,12.98C19.47,12.66 19.5,12.33 19.5,12C19.5,11.67 19.47,11.34 19.43,11L21.54,9.37C21.73,9.22 21.78,8.95 21.66,8.73L19.66,5.27C19.54,5.05 19.27,4.96 19.05,5.05L16.56,6.05C16.04,5.66 15.5,5.32 14.87,5.07L14.5,2.42C14.46,2.18 14.25,2 14,2H10C9.75,2 9.54,2.18 9.5,2.42L9.13,5.07C8.5,5.32 7.96,5.66 7.44,6.05L4.95,5.05C4.73,4.96 4.46,5.05 4.34,5.27L2.34,8.73C2.21,8.95 2.27,9.22 2.46,9.37L4.57,11C4.53,11.34 4.5,11.67 4.5,12C4.5,12.33 4.53,12.66 4.57,12.98L2.46,14.63C2.27,14.78 2.21,15.05 2.34,15.27L4.34,18.73C4.46,18.95 4.73,19.03 4.95,18.95L7.44,17.94C7.96,18.34 8.5,18.68 9.13,18.93L9.5,21.58C9.54,21.82 9.75,22 10,22H14C14.25,22 14.46,21.82 14.5,21.58L14.87,18.93C15.5,18.67 16.04,18.34 16.56,17.94L19.05,18.95C19.27,19.03 19.54,18.95 19.66,18.73L21.66,15.27C21.78,15.05 21.73,14.78 21.54,14.63L19.43,12.98Z",
    "bell": "M21,19V20H3V19L5,17V11C5,7.9 7.03,5.17 10,4.29C10,4.19 10,4.1 10,4A2,2 0 0,1 12,2A2,2 0 0,1 14,4C14,4.1 14,4.19 14,4.29C16.97,5.17 19,7.9 19,11V17L21,19M14,21A2,2 0 0,1 12,23A2,2 0 0,1 10,21H14Z",
}


def _sidebar_row(icon, label, *, active=False, badge=None, badge_color="var(--primary-color)"):
    text = "var(--primary-color)" if active else "var(--secondary-text-color)"
    bg = "background:rgba(3,169,244,.12);" if active else ""
    weight = "font-weight:500;" if active else ""
    badge_html = (
        f'<span style="min-width:18px;height:18px;box-sizing:border-box;padding:0 5px;display:inline-flex;'
        f"align-items:center;justify-content:center;border-radius:9px;font-size:11px;font-weight:500;line-height:1;"
        f'color:#fff;background:{badge_color};">{badge}</span>'
        if badge is not None
        else ""
    )
    return (
        f'<div style="display:flex;align-items:center;height:48px;color:{text};{bg}'
        f'border-left:3px solid {"var(--primary-color)" if active else "transparent"};">'
        f'<svg viewBox="0 0 24 24" style="width:24px;height:24px;margin:0 12px 0 9px;fill:currentColor;flex:none;">'
        f'<path d="{icon}"/></svg>'
        f'<span style="flex:1;font-size:14px;{weight}">{label}</span>'
        f"{badge_html}"
        '<span style="width:12px;flex:none;"></span></div>'
    )


def sidebar_html(count):
    """A faithful mock of the Home Assistant sidebar: the Starter entry shows its panda icon and the badge, at the end
    of the row like the Notifications count below it."""
    rows = [
        _sidebar_row(SIDEBAR_ICONS["home"], "Overview"),
        _sidebar_row(ICONS["calendar-sync"], "Calendar"),
        _sidebar_row(ROCKET, "Starter", active=True, badge=count),
        _sidebar_row(SIDEBAR_ICONS["cog"], "Settings"),
        _sidebar_row(SIDEBAR_ICONS["bell"], "Notifications", badge=3, badge_color="#ff9800"),
    ]
    return (
        '<div style="width:255px;background:var(--card-background-color);'
        'border-right:1px solid var(--divider-color);padding:8px 0;">' + "".join(rows) + "</div>"
    )


HA_ELEMENTS = """
const ICONS = %s;
customElements.define("ha-card", class extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" }).innerHTML =
      "<style>:host{display:block;background:var(--card-background-color);border-radius:12px;" +
      "border:1px solid var(--divider-color);color:var(--primary-text-color);overflow:hidden}</style><slot></slot>";
  }
});
customElements.define("ha-icon", class extends HTMLElement {
  static get observedAttributes() { return ["icon"]; }
  attributeChangedCallback() { if (this.isConnected) this.connectedCallback(); }
  connectedCallback() {
    const path = ICONS[(this.getAttribute("icon") || "").replace("mdi:", "")] || ICONS.puzzle;
    this.innerHTML = '<style>ha-icon{display:inline-flex}</style><svg viewBox="0 0 24 24" style="width:var(--mdc-icon-size,24px);height:var(--mdc-icon-size,24px);fill:currentColor"><path d="' + path + '"/></svg>';
  }
});
customElements.define("ha-menu-button", class extends HTMLElement {
  connectedCallback() { this.style.cssText = "display:none"; }
});
""" % json.dumps(ICONS)  # noqa: UP031 - percent-format keeps the embedded JS braces un-escaped


def mock_card(slug):
    """The capture of a project's card kept in scripts/cards/, at an address mount() answers; none for a project without
    a card."""
    name = slug.removeprefix("ha-").removesuffix("-card")
    return f"http://ha.test/cards/{name}.png" if (CARDS / f"{name}.webp").exists() else None


def project(slug, title, kind, category, icon, accent, tagline, **extra):
    return {
        "slug": slug,
        "title": title,
        "kind": kind,
        "panel": extra.pop("panel", False),
        "with_card": extra.pop("with_card", False),
        "category": category,
        "icon": f"mdi:{icon}",
        "accent": accent,
        "tagline": tagline,
        "keywords": extra.pop("keywords", ""),
        "card_types": extra.pop("card_types", []),
        "image": mock_card(slug),
        **extra,
    }


PROJECTS = [
    project(
        "ha-room-card",
        "Room Cards",
        "card",
        "home",
        "floor-plan",
        "#5b6cf0",
        "Compact cards room by room.",
        card_types=["room-card"],
    ),
    project(
        "ha-light-card",
        "Light Card",
        "card",
        "home",
        "floor-lamp",
        "#f59f00",
        "Your lights drawn as their fixture.",
        card_types=["light-card"],
        keywords="lumière lampe",
    ),
    project(
        "ha-heating-card",
        "Heating Card",
        "card",
        "climate",
        "radiator",
        "#ef6c00",
        "Thermostats and radiators, zone by zone.",
        card_types=["heating-card"],
    ),
    project(
        "ha-zlinky-card",
        "ZLinky Card",
        "card",
        "energy",
        "meter-electric",
        "#43a047",
        "The Linky smart meter, through ZLinky.",
        card_types=["zlinky-card"],
    ),
    project(
        "ha-tempo-card",
        "Tempo Card",
        "card",
        "energy",
        "calendar-blank-multiple",
        "#1e88e5",
        "The EDF Tempo colour of today and tomorrow.",
        card_types=["tempo-card"],
    ),
    project(
        "ha-camera",
        "Home Camera",
        "integration",
        "security",
        "cctv",
        "#ed5f68",
        "A Cameras panel and camera cards.",
        panel=True,
        with_card=True,
        card_types=["home-camera-card"],
    ),
    project(
        "ha-tapo", "Tapo Cameras", "integration", "security", "webcam", "#ed5f68", "TP-Link Tapo cameras, fully local."
    ),
    project(
        "ha-vacuum-card",
        "Vacuum Card",
        "card",
        "appliances",
        "robot-vacuum",
        "#ea0029",
        "Robot vacuum cards for every brand.",
        card_types=["vacuum-card"],
    ),
    project(
        "ha-mower-card",
        "Mower Card",
        "card",
        "outdoor",
        "robot-mower",
        "#5a9e3c",
        "Robot lawn mowers of every brand.",
        card_types=["mower-card"],
    ),
    project(
        "ha-zigbee-card",
        "Zigbee Card",
        "card",
        "network",
        "zigbee",
        "#b07a00",
        "Your Zigbee network and its mesh.",
        card_types=["zigbee-card"],
    ),
    project(
        "ha-nas-card",
        "NAS Card",
        "card",
        "servers",
        "nas",
        "#00b46e",
        "NAS at a glance: CPU, RAM, disks.",
        card_types=["nas-card"],
    ),
    project(
        "ha-weather-card",
        "Weather Plus Card",
        "card",
        "climate",
        "weather-partly-cloudy",
        "#f5a623",
        "An animated weather card.",
        card_types=["weather-plus-card"],
    ),
    project(
        "ha-garage-card",
        "Garage Card",
        "card",
        "home",
        "garage-variant",
        "#4f63c9",
        "The garage in one scene.",
        card_types=["garage-card"],
    ),
    project(
        "ha-frost-card",
        "Frost Card",
        "card",
        "outdoor",
        "snowflake-thermometer",
        "#11849a",
        "Frost in the garden.",
        card_types=["frost-card"],
    ),
    project(
        "ha-pool-card",
        "Pool Card",
        "card",
        "outdoor",
        "pool",
        "#0288d1",
        "Water quality and filtration of a pool.",
        card_types=["pool-card"],
        keywords="piscine spa",
    ),
]
CATEGORIES = [
    {"id": "climate", "label": "Climate & weather", "icon": "mdi:weather-partly-cloudy"},
    {"id": "energy", "label": "Energy", "icon": "mdi:lightning-bolt"},
    {"id": "home", "label": "Home control", "icon": "mdi:home-lightbulb-outline"},
    {"id": "outdoor", "label": "Garden & outdoor", "icon": "mdi:robot-mower"},
    {"id": "security", "label": "Security", "icon": "mdi:shield-home"},
    {"id": "appliances", "label": "Appliances", "icon": "mdi:washing-machine"},
    {"id": "network", "label": "Network", "icon": "mdi:zigbee"},
    {"id": "servers", "label": "Servers", "icon": "mdi:nas"},
]
FLOORS = [
    {"id": "first", "name": "First floor", "level": 1},
    {"id": "ground", "name": "Ground floor", "level": 0},
]


def area(area_id, name, floor, found=()):
    return {"id": area_id, "name": name, "icon": None, "floor": floor, "found": list(found)}


AREAS = [
    area("living_room", "Living room", "ground", ["Hue White ×5", "TP-Link C200", "Roborock S8"]),
    area("kitchen", "Kitchen", "ground", ["IKEA Tradfri ×5"]),
    area("bedroom", "Bedroom", "first", ["tado° ×1", "Hue White ×2"]),
    area("kids_room", "Kids' room", "first", ["tado° ×1", "Hue White ×2"]),
    area("office", "Office", "first", ["Hue White"]),
    area("bathroom", "Bathroom", "first", ["tado° ×1"]),
    area("garage", "Garage", "ground", ["Garage door", "TP-Link C200"]),
    area("back_room", "Back room", "ground"),
    area("terrace", "Terrace", None, ["Reolink E1"]),
    area("garden", "Garden", None, ["Husqvarna Automower 430X"]),
]


def fit(reasons, areas=(), fits=True):
    return {
        "fits": fits,
        "hits": len(reasons),
        "reasons": list(reasons),
        "areas": list(areas),
        "country_mismatch": False,
    }


STATE = {
    "catalog": {"categories": CATEGORIES, "projects": PROJECTS},
    "online": {"ok": True, "at": SCANNED, "error": None},
    "scanned_at": SCANNED,
    "summary": {"areas": 10, "devices": 64, "entities": 371, "integrations": 21},
    "areas": AREAS,
    "floors": FLOORS,
    "fits": {
        "ha-room-card": fit(["Living room", "Kitchen", "+2"], ["living_room", "kitchen", "bedroom", "office"]),
        "ha-light-card": fit(
            ["Signify Hue White ×9", "IKEA Tradfri ×5"], ["living_room", "kitchen", "bedroom", "kids_room", "office"]
        ),
        "ha-heating-card": fit(["tado° Smart Thermostat ×4"], ["living_room", "bedroom", "kids_room", "bathroom"]),
        "ha-zlinky-card": fit(["LiXee ZLinky_TIC"]),
        "ha-tempo-card": fit(["EDF Tempo"]),
        "ha-camera": fit(["TP-Link C200 ×2", "Reolink E1"], ["living_room", "garage", "terrace"]),
        "ha-tapo": fit(["TP-Link C200 ×2"]),
        "ha-vacuum-card": fit(["Roborock S8"], ["living_room"]),
        "ha-mower-card": fit(["Husqvarna Automower 430X"], ["garden"]),
        "ha-zigbee-card": fit(["Zigbee Home Automation"]),
        "ha-nas-card": fit(["Synology DS920+"]),
        "ha-weather-card": fit(["Météo-France"]),
        "ha-garage-card": fit(["Garage door"], ["garage"]),
        "ha-frost-card": fit(["Météo-France"]),
        "ha-pool-card": fit([], fits=False),
    },
    "status": {
        "ha-room-card": "installed",
        "ha-weather-card": "installed",
        "ha-light-card": "recommended",
        "ha-heating-card": "recommended",
        "ha-zlinky-card": "recommended",
        "ha-tempo-card": "recommended",
        "ha-camera": "recommended",
        "ha-tapo": "optional",
        "ha-vacuum-card": "recommended",
        "ha-mower-card": "recommended",
        "ha-zigbee-card": "recommended",
        "ha-nas-card": "recommended",
        "ha-garage-card": "recommended",
        "ha-frost-card": "hidden",
        "ha-pool-card": "other",
    },
    "installed": {
        "ha-room-card": {"version": "3.3.0", "latest": "3.4.0", "update": True, "restart_needed": False},
        "ha-weather-card": {"version": "2.10.0", "latest": "2.10.0", "update": False, "restart_needed": False},
    },
    "news": {
        "since": "2026-12-14T09:00:00+01:00",
        "projects": ["ha-garage-card", "ha-pool-card"],
        "releases": [],
        "features": ["ha-room-card"],
        "count": 2,
    },
    "marketplace": True,
    "job": None,
    "options": {
        "badge": True,
        "news_fit_only": True,
        "notify": [],
        "hide_header": "never",
        "house_style": "juju35",
        "room_types": {"back_room": "game_room"},
        "room_levels": {"garage": "basement"},
        "room_order": [],
        "room_hidden": ["back_room"],
    },
}
JOB = {
    "slugs": ["ha-light-card", "ha-heating-card", "ha-zlinky-card", "ha-tempo-card", "ha-camera"],
    "done": ["ha-light-card", "ha-heating-card"],
    "failed": {},
    "current": "ha-zlinky-card",
    "running": True,
    "restart_needed": False,
}
NEWS = {
    "since": "2026-12-14T09:00:00+01:00",
    "projects": ["ha-garage-card", "ha-pool-card"],
    "releases": [
        {
            "slug": "ha-room-card",
            "kind": "release",
            "date": "2026-12-17",
            "version": "3.4.0",
            "major": True,
            "features": ["Floors in the overview, folded by default", "A presence badge on each room"],
            "update": True,
        },
        {
            "slug": "ha-weather-card",
            "kind": "release",
            "date": "2026-12-15",
            "version": "2.10.0",
            "major": False,
            "features": ["Pollen by species, with the season of each"],
            "update": False,
        },
    ],
    "features": ["ha-room-card", "ha-weather-card"],
    "count": 2,
}
PLAN = {
    "views": [
        {
            "title": "Living room",
            "path": "living-room",
            "icon": "mdi:sofa-outline",
            "kind": "room",
            "cards": [
                {"type": "custom:room-card", "area": "living_room", "_starter": "ha-room-card"},
                {"type": "custom:light-card", "entity": "light.floor_lamp", "_starter": "ha-light-card"},
                {"type": "custom:heating-card", "_starter": "ha-heating-card"},
                {"type": "custom:vacuum-card", "_starter": "ha-vacuum-card"},
                {"type": "custom:home-camera-card", "_starter": "ha-camera"},
                {"type": "custom:light-card", "entity": "light.ceiling", "_starter": "ha-light-card"},
            ],
        },
        {
            "title": "Kitchen",
            "path": "kitchen",
            "icon": "mdi:stove",
            "kind": "room",
            "cards": [{"type": "custom:room-card", "area": "kitchen", "_starter": "ha-room-card"}],
        },
        {
            "title": "Energy",
            "path": "theme-energy",
            "icon": "mdi:lightning-bolt",
            "kind": "theme",
            "cards": [
                {"type": "custom:zlinky-card", "_starter": "ha-zlinky-card"},
                {"type": "custom:tempo-card", "_starter": "ha-tempo-card"},
            ],
        },
    ]
}
# What the recommendations sensor says of an installation, for the cards
CARD_JOB = {
    "done": len(JOB["done"]),
    "steps": [
        {
            **{k: next(p for p in PROJECTS if p["slug"] == slug)[k] for k in ("slug", "title", "icon", "accent")},
            "state": "done" if slug in JOB["done"] else "installing" if slug == JOB["current"] else "waiting",
        }
        for slug in JOB["slugs"]
    ],
}
SETTINGS = {"options": STATE["options"], "notify_services": ["notify.mobile_app_pixel_8", "notify.mobile_app_tablet"]}


def _sensor(entity_id, state, **attributes):
    return {"entity_id": entity_id, "state": str(state), "last_updated": SCANNED, "attributes": attributes}


SENSORS = {
    "sensor.starter_projects_to_install": _sensor(
        "sensor.starter_projects_to_install",
        10,
        projects=[
            {
                "slug": p["slug"],
                "title": p["title"],
                "kind": p["kind"],
                "icon": p["icon"],
                "accent": p["accent"],
                "image": p["image"],
                "reasons": STATE["fits"][p["slug"]]["reasons"][:2],
            }
            for p in PROJECTS
            if STATE["status"][p["slug"]] == "recommended"
        ][:5],
        installed=2,
        hidden=1,
        summary=STATE["summary"],
        scanned_at=SCANNED,
    ),
    "sensor.starter_news": _sensor(
        "sensor.starter_news",
        2,
        projects=["ha-garage-card"],
        features=["ha-room-card"],
        since=NEWS["since"],
        badge=True,
    ),
    "sensor.starter_updates_with_new_features": _sensor(
        "sensor.starter_updates_with_new_features", 1, projects=["ha-room-card"]
    ),
}

SHOTS = []
for theme, suffix in (("light", ""), ("dark", "-dark")):
    SHOTS += [
        # The panel, tab by tab: the recommendations with the selection column, while an installation runs
        {"file": f"panel-recommend{suffix}", "theme": theme, "panel": "recommend", "width": 1280, "job": True},
        {"file": f"panel-room{suffix}", "theme": theme, "panel": "recommend", "width": 1280, "view": "room"},
        {"file": f"panel-search{suffix}", "theme": theme, "panel": "recommend", "width": 1280, "query": "pool"},
        {"file": f"panel-news{suffix}", "theme": theme, "panel": "news", "width": 1280},
        {"file": f"panel-news-quiet{suffix}", "theme": theme, "panel": "news", "width": 1280, "quiet": True},
        {"file": f"panel-dashboard{suffix}", "theme": theme, "panel": "dashboard", "width": 1280},
        {"file": f"panel-analysis{suffix}", "theme": theme, "panel": "analysis", "width": 1280},
        # The other houses of the settings, the juju35 house being the one above
        *(
            {
                "file": f"{house}{suffix}",
                "theme": theme,
                "panel": "analysis",
                "width": 1280,
                "house": house.removeprefix("house-"),
                "crop": ".house",
            }
            for house in (
                "house-country",
                "house-modern",
                "house-apartment",
                "house-chalet",
                "house-coastal",
                "house-cabin",
            )
        ),
        {"file": f"panel-settings{suffix}", "theme": theme, "panel": "settings", "width": 1280},
        {"file": f"panel-phone{suffix}", "theme": theme, "panel": "recommend", "width": 390, "narrow": True},
        # On a phone, with the tall header (Settings > Header on phones)
        {
            "file": f"phone-tall{suffix}",
            "theme": theme,
            "panel": "recommend",
            "width": 390,
            "narrow": True,
            "tall": True,
        },
        # The cards
        {"file": f"card{suffix}", "theme": theme, "element": "starter-card"},
        {"file": f"mini-card{suffix}", "theme": theme, "element": "starter-mini-card"},
        {"file": f"sidebar{suffix}", "theme": theme, "sidebar": True, "count": 2, "width": 256},
    ]


def _frames(path):
    """Decoded RGBA pixels of every frame, with each frame's duration: what the image looks like, not its bytes."""
    from PIL import Image, ImageSequence

    with Image.open(path) as image:
        return [
            (frame.info.get("duration"), frame.convert("RGBA").size, frame.convert("RGBA").tobytes())
            for frame in ImageSequence.Iterator(image)
        ]


def replace_if_changed(new, out):
    """Move the fresh render `new` onto `out` only when its pixels differ (or `out` is missing); return whether
    `out` changed. Encoders do not give the same bytes twice for the same image, which made the screenshots
    workflow commit images that looked exactly the same."""
    new, out = Path(new), Path(out)
    if out.exists() and _frames(new) == _frames(out):
        new.unlink()
        return False
    shutil.move(str(new), str(out))
    return True


# Pauses every animation at `t` ms and returns how many it paused. document.getAnimations() leaves out shadow trees,
# where the card's spinner lives: it kept turning in real time and each run gave other GIF frames.
PAUSE_ANIMATIONS = """(t) => {
  const all = (root) => [
    ...root.getAnimations(),
    ...[...root.querySelectorAll("*")].filter((el) => el.shadowRoot).flatMap((el) => all(el.shadowRoot)),
  ];
  const animations = all(document);
  for (const a of animations) { a.pause(); a.currentTime = t; }
  return animations.length;
}"""


def page_html(theme, width=WIDTH, panel=False):
    variables = "".join(f"{k}:{v};" for k, v in {**THEMES[theme], **COMMON}.items())
    padding = 0 if panel else 16
    return f"""<!doctype html><html><head><meta charset="utf-8"><style>
  :root {{ {variables} }}
  body {{ margin: 0; padding: {padding}px; background: var(--primary-background-color); color: var(--primary-text-color);
         font-family: Roboto, "Segoe UI", Helvetica, Arial, sans-serif; width: {width}px; }}
  starter-panel .page {{ min-height: 0 !important; }}
</style></head><body><div id="root"></div></body></html>"""


def mount(context, shot):
    # A new page per capture: the files' top-level declarations would clash in a reused page.
    page = context.new_page()
    page.on("pageerror", lambda err, name=shot["file"]: print(f"{name}: page error: {err}"))
    page.clock.set_fixed_time(NOW)
    if shot.get("sidebar"):
        page.set_content(page_html(shot["theme"], shot["width"], panel=True))
        page.evaluate("(h) => { document.getElementById('root').innerHTML = h; }", sidebar_html(shot["count"]))
        page.wait_for_timeout(100)
        return page
    if shot.get("panel"):
        page.set_viewport_size({"width": shot["width"], "height": 2400 if not shot.get("narrow") else 844})
    # Served from a made-up origin, so the panel reads its tab from the address like in Home Assistant.
    html = page_html(shot["theme"], shot.get("width", WIDTH), bool(shot.get("panel")))

    def answer(route):
        path = Path(route.request.url.split("?")[0].removeprefix("http://ha.test/"))
        if path.parts[:1] == ("cards",):
            route.fulfill(path=CARDS / f"{path.stem}.webp", content_type="image/webp")
        elif path.parts[:2] == ("starter_frontend", "art"):
            route.fulfill(path=FRONTEND / "art" / path.name, content_type="image/svg+xml")
        else:
            route.fulfill(body=html, content_type="text/html")

    page.route("http://ha.test/**", answer)
    page.goto(f"http://ha.test/starter?tab={shot.get('panel') or 'recommend'}")
    page.add_script_tag(content=HA_ELEMENTS)
    page.add_script_tag(content=CARD_JS)
    if shot.get("panel"):
        page.add_script_tag(content=PANEL_JS)
    state = json.loads(json.dumps(STATE))
    if shot.get("job"):
        state["job"] = JOB
    if shot.get("house"):
        state["options"]["house_style"] = shot["house"]
    if shot.get("tall"):
        state["options"]["phone_header"] = "tall"
    page.evaluate(
        """({state, sensors, news, week, plan, settings, element, tab, view, query, narrow, dark}) => {
          const hass = {states: sensors, themes: {darkMode: dark}, language: "en", locale: {language: "en"}, user: {is_admin: true},
            connection: {subscribeMessage: (cb) => { setTimeout(() => cb(state), 0); return Promise.resolve(() => {}); }},
            callWS: (msg) => Promise.resolve(msg.type === "starter/news" ? (msg.days ? week : news) : msg.type === "starter/dashboard/plan" ? plan
              : msg.type === "starter/settings" ? settings : {})};
          const el = document.createElement(element);
          if (tab) {
            el.panel = {config: {}};
            el.narrow = narrow;
            el._view = view || "category";
            el._q = query || "";
          } else {
            el.setConfig({type: `custom:${element}`});
          }
          el.hass = hass;
          document.getElementById("root").appendChild(el);
        }""",
        {
            "state": state,
            "sensors": SENSORS,
            "news": {
                **NEWS,
                "projects": [],
                "releases": [],
                "features": [],
                "count": 0,
                "since": "2026-12-19T09:00:00+01:00",
            }
            if shot.get("quiet")
            else NEWS,
            "week": {**NEWS, "dates": {"ha-garage-card": "2026-12-18", "ha-pool-card": "2026-12-15"}},
            "plan": PLAN,
            "settings": SETTINGS,
            "element": "starter-panel" if shot.get("panel") else shot.get("element", "starter-card"),
            "tab": shot.get("panel"),
            "view": shot.get("view"),
            "query": shot.get("query"),
            "narrow": bool(shot.get("narrow")),
            # The illustrated header follows the dark theme alone, so dark twins show the night.
            "dark": shot["theme"] == "dark",
        },
    )
    page.wait_for_timeout(400)
    if shot.get("house"):
        # The house alone, without the rocket flying over it nor the box under it
        page.evaluate(
            "() => document.querySelector('starter-panel').shadowRoot.querySelectorAll('.see, .float').forEach((e) => e.remove())"
        )
    if shot.get("narrow"):
        page.evaluate("() => { const el = document.querySelector('starter-panel'); el._render(); }")
    elif shot.get("panel"):
        # The panel is as high as the window: shrink the window to the end of its content, so no empty page is left.
        bottom = page.evaluate(
            "() => { const r = document.querySelector('starter-panel').shadowRoot;"
            " return Math.ceil(Math.max(...[...r.querySelectorAll('main, .float')].map((e) => e.getBoundingClientRect().bottom))); }"
        )
        page.set_viewport_size({"width": shot["width"], "height": bottom + 24})
        # The drawings load as they come into view: all of them are, now that the window is as high as the page
        page.wait_for_function(
            "() => [...document.querySelector('starter-panel').shadowRoot.querySelectorAll('img')].every((i) => i.complete)"
        )
        page.wait_for_timeout(200)
    return page


def capture(page, shot, out, animations="disabled"):
    # Stills disable the animations; a GIF frame keeps them as paused at its time (disabled would reset them).
    width = shot.get("width", WIDTH)
    pad = 0 if shot.get("panel") or shot.get("sidebar") else 32
    if shot.get("narrow"):
        page.screenshot(path=str(out), clip={"x": 0, "y": 0, "width": width, "height": 844}, animations=animations)
        return None
    if shot.get("crop"):
        # Only one element (the illustrated header), with the page's margin at the top and sides of a card's.
        box = page.locator(shot["crop"]).first.bounding_box()
        m = pad // 2
        # Nothing under it: the card's content starts right below the header.
        clip = {
            "x": box["x"] - m,
            "y": box["y"] - m,
            "width": box["width"] + 2 * m,
            "height": int(box["height"] + 0.999) + m,
        }
        page.screenshot(path=str(out), clip=clip, animations=animations)
        return clip
    box = page.locator("#root").bounding_box()
    clip = {"x": 0, "y": 0, "width": width + pad, "height": int(box["height"] + 0.999) + pad}
    page.screenshot(path=str(out), clip=clip, animations=animations)
    return clip


# What sets off the animation of a header: the card installs a project; the panel's tabs, by the state each one follows.
CARD_INSTALLING = f"""(el) => {{
  const id = "sensor.starter_projects_to_install", states = {{...el._hass.states}};
  states[id] = {{...states[id], last_updated: "job", attributes: {{...states[id].attributes, job: {json.dumps(CARD_JOB)}}}}};
  el.hass = {{...el._hass, states}};
}}"""
PANEL_HEADERS = {
    "header-analysis": "(el) => { el._scanning = true; el._drawBanner(); }",
    "header-recommend": "(el) => {}",
    "header-news": "(el) => {}",
    "header-dashboard": "(el) => {}",
    "header-settings": "(el) => { el._dirty = true; el._drawBanner(); }",
}


def animate(context, shot, *, start=CARD_INSTALLING, fps=20, seconds=2.4):
    """Record the scene of an illustrated header, set off by `start`, as a looping GIF (needs ffmpeg).
    Every animation is paused and stepped frame by frame, so the GIF is identical whatever the machine's speed."""
    page = mount(context, shot)
    page.evaluate(f'() => ({start})(document.getElementById("root").firstElementChild)')
    page.wait_for_timeout(200)
    frames = round(fps * seconds)
    with tempfile.TemporaryDirectory() as frame_dir:
        clip = None
        for i in range(frames):
            page.evaluate(f"(t) => ({PAUSE_ANIMATIONS})(t)", (i * 1000) / fps)
            clip = capture(page, shot, f"{frame_dir}/f{i:03d}.png", animations="allow")
        page.close()
        out = f"{frame_dir}/{shot['file']}.gif"
        subprocess.run(
            [
                "ffmpeg",
                "-y",
                "-loglevel",
                "error",
                "-framerate",
                str(fps),
                "-i",
                f"{frame_dir}/f%03d.png",
                "-vf",
                f"scale={clip['width']}:-1:flags=lanczos,split[a][b];[a]palettegen=max_colors=128[p];[b][p]paletteuse=dither=bayer:bayer_scale=4",
                "-loop",
                "0",
                out,
            ],
            check=True,
        )
        changed = replace_if_changed(out, ROOT / "screenshots" / f"{shot['file']}.gif")
    print(f"screenshots/{shot['file']}.gif" + ("" if changed else " (unchanged)"))


def main():
    out_dir = ROOT / "screenshots"
    out_dir.mkdir(exist_ok=True)
    from playwright.sync_api import sync_playwright

    with sync_playwright() as p:
        chromium = os.environ.get("CHROMIUM_PATH")
        # --disable-partial-raster: redraw whole tiles, so anti-aliased edges do not depend on the frames drawn before.
        browser = p.chromium.launch(executable_path=chromium or None, args=["--disable-partial-raster"])
        context = browser.new_context(
            device_scale_factor=2, viewport={"width": 1000, "height": 2400}, timezone_id="Europe/Paris", locale="en-GB"
        )
        for shot in SHOTS:
            page = mount(context, shot)
            with tempfile.TemporaryDirectory() as tmp:
                fresh = Path(tmp) / f"{shot['file']}.png"
                capture(page, shot, fresh)
                changed = replace_if_changed(fresh, out_dir / f"{shot['file']}.png")
            print(f"screenshots/{shot['file']}.png" + ("" if changed else " (unchanged)"))
            page.close()
        # The rocket climbing while a project installs, on the card's illustrated header, day and night.
        for theme, suffix in (("light", ""), ("dark", "-dark")):
            for element, name in (("starter-card", "card-installing"), ("starter-mini-card", "mini-card-installing")):
                animate(context, {"file": f"{name}{suffix}", "theme": theme, "element": element})
            # The scene of each tab of the panel
            for name, start in PANEL_HEADERS.items():
                tab = name.removeprefix("header-")
                shot = {"file": f"{name}{suffix}", "theme": theme, "panel": tab, "width": 1280, "crop": ".banner"}
                animate(context, {**shot, "job": tab == "recommend"}, start=start, fps=10, seconds=4)
        browser.close()


if __name__ == "__main__":
    main()
