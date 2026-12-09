# FB Request Canceller Automation — Chrome Extension

A Chrome extension (Manifest V3) that bulk-cancels **your own** pending sent Facebook friend requests, one by one with random human-like delays.

## Features

- Opens `facebook.com/friends/requests`, opens "View sent requests", then clicks "Cancel request" from the top of the list, one at a time.
- You choose how many to cancel and the min/max delay between clicks.
- Scrolls the dialog automatically to load more requests until your chosen count is reached.
- Live status in the popup, with Start / Stop control.

## Install (developer mode)

1. Download or clone this repository — or unzip the ready-made `FB-cancel-Automation.zip` from this repo.
2. Open `chrome://extensions` in Chrome and turn on **Developer mode**.
3. Click **Load unpacked** and select the extension folder (the one containing `manifest.json`).
4. Open the site, and use the extension popup / panel to start.

## Tutorial

**[Installation & presentation tutorial (PDF)](FB_Request_Canceller___Tutorial.pdf)** — click the link to preview the tutorial in your browser (no download needed): screenshots and step-by-step setup.

## Files

| File | Role |
|---|---|
| `manifest.json` | MV3 manifest — `activeTab` + `tabs`, content script on facebook.com |
| `content.js` | Opens the sent-requests popup, cancels one by one with random delays, scrolls and reports progress |
| `popup.html / popup.js` | UI: count, min/max delay, Start/Stop and live status |

## Notes

- For **your own account and your own sent requests only**. Cancelled requests cannot be restored.
- Settings and progress stay in your browser. Nothing is sent to any third-party server.
- The packed build (`FB-cancel-Automation.zip`), the tutorial PDF and the skill file in this repository are the author's own distribution files.
- `FB-Canceller_Automation.md` — the matching skill file.

## License

MIT — see `LICENSE`.
