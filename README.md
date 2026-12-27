# ⚡ Event Inspector

> A Chrome extension that captures and displays all events fired on any web page in real-time.

<p align="center">
  <img src="icons/icon128.png" width="96" alt="Event Inspector icon" />
</p>

---

## 📹 Demo

The panel, live on a checkout page: native and custom events land in the list, the
detail view shows the target and the payload, and the settings decide what is
captured.

<video src="store/video/event-inspector-demo.mp4" width="900" controls>
  <a href="store/video/event-inspector-demo.mp4">Download the demo video</a>
</video>

---

## ✨ Features

- **Real-time capture** — See every event as it fires, no more `console.log` hunting
- **Native + Custom** — Captures both DOM events (click, input, submit, focus, etc.) and `CustomEvent` dispatches
- **Target info** — Shows exactly which element triggered the event (CSS selector)
- **Event path** — Follows the composed path of the event, including shadow DOM
- **Payload** — Shows the `detail` of a custom event, formatted and readable
- **Click to scroll** — Click any event in the list to jump to its target in the page
- **Pause/Resume** — Toggle capture on/off without losing events
- **Keyboard accessible** — Every control is reachable with Tab and shows a visible focus indicator; captured events are announced to screen readers
- **Private by design** — Everything happens in your browser: no account, no analytics, no network requests

---

## 🧪 A practical case: "the click never reaches my handler"

You have a checkout page and the "Pay now" button does nothing: no log, no
request, no error. Event Inspector answers the question without touching the
application code.

**1. Open the panel and click the button.** The `Native` group shows a `click`
event with the element that received it.

**2. Read the target.** If the target is not your button but something like
`div.overlay`, the click never reached it: an invisible layer is eating the
event. That is the bug — no debugger needed.

**3. Open the event and follow the path.** The detail view shows `Bubbles`,
`Composed` and the event path. If the path stops at a given ancestor, that
component called `stopPropagation()` and swallowed the event on its way up.

**4. Check your own events.** Applications talk to themselves with custom
events. The `Custom` group shows them with their payload, so you can confirm
that the code really dispatched `user:login` and what it put in `detail` —
before blaming the listener.

**5. Narrow the noise.** In the settings, enable only the interfaces you care
about (`MouseEvent`, `FormEvent`, …) and turn the rest off. The capture filter
follows the selection, so the list shows exactly what you are debugging.

The bundled demo page has one button per event variant (bubbling, composed,
shadow DOM, iframes, custom payloads) if you want to see the matrix yourself:

```bash
pnpm dev
# then open http://127.0.0.1:8177/demo/inspector-scenario.html
```

---

## 🚀 Installation

### From source

```bash
git clone https://github.com/RicardoD4W/event-inspector.git
cd event-inspector
pnpm install
pnpm build
```

### Load in Chrome

1. Open `chrome://extensions`
2. Enable **Developer mode** (top right)
3. Click **Load unpacked**
4. Select the `dist/` folder

### Try it without installing

```bash
pnpm dev
```

Then open <http://127.0.0.1:8177/demo/inspector-scenario.html>.

---

## 🔧 Usage

1. Install the extension in Chrome
2. Open any web page
3. Click the extension icon in the toolbar
4. Interact with the page — events appear in real-time

### Controls

| Button | Action |
| --- | --- |
| Trash | Remove all captured events |
| `On` / `Off` | Toggle event capture |
| Collapse | Collapse the panel to the event count |
| Gear | Choose which native events are captured and the highlight colour |
| Close | Close the panel |

### Keyboard

| Key | Action |
| --- | --- |
| `Tab` | Move between the controls; the focused one shows a visible ring |
| Arrow keys | Move the panel when its header has the focus |
| `Enter` / `Space` | Activate the focused control |

---

## 📸 Screenshots

| Events | Detail | Settings |
| --- | --- | --- |
| <img src="store/screenshots/01-event-list.png" alt="Event list with native and custom events" /> | <img src="store/screenshots/02-event-detail.png" alt="Event detail with target, payload and event path" /> | <img src="store/screenshots/03-settings.png" alt="Settings with the native events grouped by DOM interface" /> |

---

## 🏪 Chrome Web Store

The listing material lives in [`store/`](./store):

| File | Purpose |
| --- | --- |
| `store/listing.md` | Short and detailed descriptions, permissions justification, data usage disclosure, pre-publish checklist |
| `store/privacy-policy.md` | Privacy policy text, ready to publish |
| `store/icon-128.png` | 128 × 128 store icon |
| `store/screenshots/` | 1280 × 800 screenshots of the real panel |
| `store/promo/` | Small promo tile (440 × 280) and marquee promo title (1400 × 560) |
| `store/video/` | Demo video, for the promo slot (needs a YouTube URL) |
| `store/package/` | The ZIP uploaded to the dashboard, generated by `pnpm package:store` |

The screenshots and the demo video are generated from the built panel, not
edited by hand:

```bash
pnpm build               # the capture page mounts the real dist/ bundle
pnpm store:screenshots   # store/screenshots/*.png
pnpm store:promo        # store/promo/*.png
pnpm demo:video          # store/video/event-inspector-demo.mp4
```

---

## 📝 License

MIT — feel free to use, modify, and distribute.

---

## 🤝 Contributing

PRs welcome! If you find a bug or have a feature request, open an issue.
