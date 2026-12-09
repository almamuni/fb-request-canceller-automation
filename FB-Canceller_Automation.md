---
name: fb-request-canceller
description: Build, install, modify or troubleshoot the "FB Sent Request Canceller" Chrome extension (Manifest V3) that bulk-cancels the user's own pending Facebook sent friend requests, one by one with random delays. Use when the user asks to cancel many sent Facebook friend requests, wants this extension created or changed, needs install steps, or reports that it stopped working after a Facebook UI change.
---

# FB Sent Request Canceller

Chrome extension that opens `facebook.com/friends/requests`, clicks "View sent requests", then clicks "Cancel request" from the top of the popup, one at a time, scrolling down to load more, until the user's chosen count is reached.

## When to use
- The user wants to cancel many of their own pending sent friend requests.
- The user wants the extension rebuilt, tweaked (delay, count, labels) or debugged.
- Only for the user's own account and own requests. Do not extend it to other actions (mass add, messaging, scraping).

## Files (ready-made in `assets/extension/`)
| File | Role |
|---|---|
| `manifest.json` | MV3, permissions `activeTab` + `tabs`, content script on facebook.com |
| `content.js` | Opens the sent-requests popup, finds "Cancel request" buttons, clicks with random delay, scrolls the dialog, reports progress, handles `start` / `stop` / `status` messages |
| `popup.html` / `popup.js` | UI: count, min/max delay, Start/Stop, live status; navigates the tab to `/friends/requests` if needed |

## Workflow
1. Copy `assets/extension/` to the user's output folder (or zip it).
2. Give install steps: `chrome://extensions` → Developer mode → Load unpacked → pick the folder → press F5 on the Facebook tab.
3. Usage: click the extension icon, set the number, press Start. Stop can be pressed any time.

## Key logic
- Buttons are found inside `[role="dialog"]` where `textContent.trim().toLowerCase()` is in the `LABELS` array (`cancel request`, plus Bangla variants).
- After a click the button changes state, so the next unclicked "Cancel request" is always `buttons[0]`.
- Every 8 cancellations the nearest scrollable ancestor of a dialog button is scrolled to the bottom to lazy-load more.
- If no button is found 6 times in a row, the run ends ("no more requests").

## Safety defaults (keep them)
- Delay 1.5–3.5 s, randomized. Never go below ~1 s.
- Recommend batches of 30–50, not 100+ at once, to avoid Facebook's temporary "action blocked".
- A Stop button must always exist.

## Troubleshooting
- Popup says to reload: press F5 on the Facebook tab after installing or updating.
- Nothing happens / no buttons: Facebook UI language is not covered. Add the exact button text (lowercase) to `LABELS` in `content.js`, and the "View sent requests" text to `names` in `openSentRequests()`.
- Facebook changed its markup: inspect the dialog (F12), update the selectors in `getButtons()` and `scrollDown()`.
- "Action blocked" message from Facebook: stop, wait several hours, then use a smaller batch and a longer delay.

## Reply style
The user writes Bengali in Latin script (Banglish). Reply in the same style, short and step by step.
