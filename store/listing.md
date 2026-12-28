# Chrome Web Store listing — Event Inspector

Paste-ready content for the [Chrome Web Store dashboard](https://chrome.google.com/webstore/devconsole).
Everything here is plain text; the dashboards are plain-text fields, so the
markdown headings are only navigation.

## 1. Item details

| Field | Value |
| --- | --- |
| Name | `Event Inspector` |
| Version | `1.1.0` (must match `manifest.json`) |
| Category | `Developer Tools` |
| Language | English |
| Homepage URL | `https://github.com/RicardoD4W/event-inspector` |
| Support URL | `https://github.com/RicardoD4W/event-inspector/issues` |
| Privacy policy URL | `https://ricardod4w.github.io/event-inspector/privacy-policy.html` |
| Icon | `icons/icon128.webp` (128 × 128) |
| Item ID | `idpkkomaoijnoajodladlghfidmfbgfj` |
| Store URL | `https://chromewebstore.google.com/detail/event-inspector/idpkkomaoijnoajodladlghfidmfbgfj` |

## 2. Short description

Max 132 characters, counted by the dashboard.

```text
Inspect every event a page fires: capture native DOM and custom events, see the target and pause the stream.
```

## 3. Detailed description

Max 5000 characters.

```text
Event Inspector is a DevTools-style panel that shows every event a web page fires, as it happens.

Native and custom events
Every DOM event the browser dispatches is captured (click, input, submit, focus, keydown, pointer events and the rest), and so is every CustomEvent your own code dispatches, with its detail payload intact.

One list, two streams
Native and custom events are kept in separate groups, so you can read them side by side and tell at a glance which ones come from the browser and which ones come from the application.

The target, not a guess
Each captured event shows the element that triggered it as a CSS selector, plus the timestamp, the event properties and the composed path when the event crosses a shadow boundary.

Jump to the element
Click an event to scroll to its target and highlight it in the page, so you can see the element that misbehaved without hunting for it.

Settings you actually control
Choose which native events are captured, grouped by the DOM interface they belong to (Event, UIEvent, MouseEvent, PointerEvent...), toggle a whole branch with one click, and pick the colour used to highlight targets.

Pause and clear
Freeze the capture while you reproduce a problem, then clear the list when you start over.

Comfortable in the dark
The panel follows a DevTools-inspired dark palette and is fully operable with the keyboard: every control is reachable by Tab and shows a visible focus indicator.

Private by design
Event Inspector runs entirely in your browser. It has no account, no analytics, no network requests and no server: the events it captures never leave the page you are inspecting.
```

## 4. Permissions justification

The dashboard asks for a justification per permission. Copy the third column.

| Permission | Why it is needed | Justification text |
| --- | --- | --- |
| `activeTab` | Grants access to the page the user is looking at, only after they click the extension icon. | Event Inspector needs access to the tab the user is looking at in order to inject the event capture hook into that page. The access is requested only when the user clicks the extension icon on that tab, and it ends when the user navigates away or closes the tab. Nothing is read from or sent outside that tab. |
| `scripting` | Injects the capture hook into the page context. Chrome extensions run in an isolated world, so the hook that observes `dispatchEvent` has to be injected into the page itself. | Chrome extensions run in an isolated JavaScript context, which cannot observe the events a page dispatches. The extension uses chrome.scripting to inject a small capture hook into the page's own context, so the events dispatched by the page can be observed. The hook is injected only into the tab the user activates, and only after the user clicks the extension icon. |
| `storage` | Persists the user's preferences (enabled events, highlight colour, panel position) between sessions, using `chrome.storage.local`. | The extension stores the user's own settings in chrome.storage.local: which native events are captured, the highlight colour used for targets, and the position of the panel. This data stays in the browser's local storage, is never transmitted anywhere, and is removed when the extension is uninstalled. |

### Single purpose

> Event Inspector captures the events a web page fires and displays them in a floating panel, so developers can see which event was fired, on which element, and with which payload, without instrumenting their own code.

## 5. Data usage disclosure

The extension reads the events of the page the user is inspecting and shows them
in the panel. Everything happens in the browser: nothing is transmitted off the
device, so **no data category is ticked** in the "What user data do you plan to
collect" list. Tick the three certifications:

- [x] I do not sell or transfer user data to third parties, outside of the approved use cases
- [x] I do not use or transfer user data for purposes that are unrelated to my item's single purpose
- [x] I do not use or transfer user data to determine creditworthiness or for lending purposes

Summary of the answers:

| Question | Answer |
| --- | --- |
| Do you collect or share user data? | No |
| Is data used for ads, credit or marketing? | No |
| Is data used for purposes unrelated to the item? | No |
| Does the item make network requests? | No |
| Does the item download or execute remote code? | No |
| Privacy policy URL | `https://ricardod4w.github.io/event-inspector/privacy-policy.html` |

The extension is fully local: there is no server, no telemetry and no remote code.

## 6. Screenshots

Required size: 1280 × 800 or 640 × 400. The files are generated from the real
panel with `pnpm store:screenshots`; do not edit them by hand.

| File | Content |
| --- | --- |
| `store/screenshots/01-event-list.png` | The panel with native and custom events captured |
| `store/screenshots/02-event-detail.png` | The detail view of a captured event |
| `store/screenshots/03-settings.png` | The settings view with the native events grouped by DOM interface |

## 6.1 Other graphic assets

| File | Dashboard field | Content |
| --- | --- | --- |
| `store/icon-128.png` | Store icon (128 × 128) | The extension icon |
| `store/promo/small-promo-tile.png` | Small promo tile (440 × 280) | Icon and name |
| `store/promo/marquee-promo-title.png` | Marquee promo title (1400 × 560) | Icon and name |
| `store/video/event-inspector-demo.mp4` | Global promo video | The demo video; upload it to YouTube and paste that URL |

Every file above lives in `store/`, the single place with the publication
material. See `store/README.md`.

## 7. Pre-publish checklist

- [ ] `pnpm build` succeeds and `dist/` contains the extension
- [ ] `pnpm test` and `pnpm test:e2e` are green
- [ ] `manifest.json` version matches the version typed in the dashboard
- [ ] The icon uploaded to the dashboard is `store/icon-128.png`
- [ ] The privacy policy is published and its URL is in section 1
- [ ] The screenshots in `store/screenshots/` are the ones uploaded
- [ ] The promo images in `store/promo/` are uploaded
- [ ] The ZIP uploaded to the dashboard is the built extension from `store/package/`, not the repository

## 8. Release notes

Text to paste in the dashboard's release notes field, per version.

### 1.1.0

Rewritten on Preact: the extension no longer ships React, so the package drops
from 90 KB to 24 KB.

- New icon and a faster panel: only the visible rows re-render, the page
  layout is no longer forced on every captured event, and the live region no
  longer announces every event.
- The source is now organised by feature instead of by technical layers.
- Fixed: the store screenshots no longer hid the custom events.

### 1.0.0

First public release.
