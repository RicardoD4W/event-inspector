# Event Inspector — AGENTS.md

## Project Type

Chrome Extension (Manifest V3) — `/dist` folder loads via `chrome://extensions` → "Load unpacked".

## Commands

```bash
pnpm build   # Custom build: bootstrap → content-script → background → copy manifest
pnpm dev     # build + local server (http://127.0.0.1:8177) + automatic rebuild on src/ changes
pnpm test    # build + bundle tests in jsdom + unit and integration tests (Vitest)
pnpm test:unit        # unit tests only (Vitest, tests/unit)
pnpm test:integration # component integration tests (Vitest + Testing Library)
pnpm test:e2e         # end-to-end tests in Chromium (Playwright, needs dist/ built)
pnpm test:all         # pnpm test + pnpm test:e2e
pnpm typecheck        # tsc for src and for tests
pnpm demo    # local server only (demo scenario, events lab, bundle harness)
pnpm store:screenshots # Chrome Web Store screenshots, generated from the real panel (needs dist/)
pnpm store:promo # small promo tile (440x280) and marquee promo title (1400x560)
pnpm demo:video    # records the demo video for the README (needs dist/ and ffmpeg)
pnpm demo:gif      # animated GIF for the README, converted from the MP4 (needs ffmpeg)
pnpm package:store # packages store/package/event-inspector-<version>.zip for the Chrome Web Store
```

GitHub Actions (`.github/workflows/`): `ci.yml` runs `pnpm typecheck`, `pnpm test` and `pnpm test:e2e` on every push and pull request; `pages.yml` publishes the privacy policy to <https://ricardod4w.github.io/event-inspector/privacy-policy.html> from `store/privacy-policy.md`.

The actual build is in `scripts/build.mjs`, not just `vite build`. There is no
`vite dev` / `vite preview` flow: a Chrome extension is not a web app, so `dev`
serves the project locally and rebuilds `dist/` on every change.

## How to Test

1. `pnpm build` → outputs to `dist/`
2. Open `chrome://extensions`
3. Enable "Developer mode"
4. Click "Load unpacked" → select `dist/`
5. Click extension icon → panel appears
6. Click page elements or fire events → events captured

For a faster, non-Chrome check of the built bundle: `pnpm test` runs the real
`dist/content-script.js` inside jsdom and asserts panel mount, native/custom
capture, bubbles/composed metadata and every navigation transition. It also runs
the unit tests (`tests/unit`, Vitest) and the component integration tests
(`tests/integration`, Vitest + Testing Library).

`pnpm test:e2e` runs the Playwright end-to-end suite in a real Chromium: the
unpacked extension loaded from `dist/` and the panel UI driven on the demo page.

For a manual look: `pnpm dev` and open
http://127.0.0.1:8177/demo/inspector-scenario.html — the inspector panel is
deployed and each button fires an event with a different characteristic
(`demo/events-lab.html` runs the same matrix as an automatic self-check).

## Architecture

```
dist/
├── manifest.json       # Extension config (v3)
├── bootstrap.js        # Font preload (runs first)
├── content-script.js   # Preact panel + event capture (IIFE, bundled)
├── page-hook.js        # Hook in PAGE context for custom events
└── background.js       # Service worker (ES module)
```

**Entry points in `src/`:**
- `src/bootstrap.ts` — Font preload at `document_start`
- `src/page-hook.js` — Hook in page context (NOT TypeScript): the build minifies it into an IIFE, the source stays readable
- `src/composition/entry.tsx` — Composition root: wires the features and owns the lifecycle in the page
- `src/background.ts` — Extension service worker

**Screaming architecture** (`src/features/<feature>/`, one folder per feature, each with an `index.ts` public API):
- `src/features/capture/` — Native capture (`NativeCapture.ts`) and the page-hook bridge (`CaptureBridge.ts`)
- `src/features/configuration/` — `AppConfig.ts` (entity) and `ConfigStore.ts` (`chrome.storage.local`)
- `src/features/events/` — Native interface catalogue, legacy categories and the interface tree
- `src/features/selectors/` — The single selector dialect (`formatSelector`) used by native and custom captures
- `src/features/panel/` — The Preact panel: `Panel.tsx`, `PanelHost.tsx`, `pages/`, `shared/`, `hooks/`, `styles/`, `icons/`
- `src/shared/` — `EventRecord.ts` (entity) and `EventStore.ts` (the store that owns the captured events)

Cross-feature imports go through the public API of the other feature (`../configuration`, `../selectors`, `../events`); only the composition root knows every feature. The panel is written directly against Preact: hooks come from `preact/hooks`, the root is mounted with `render()` from `preact`, and `tsconfig.json` sets `jsxImportSource` to `preact`. There is no React and no `preact/compat` in the project.

## How to Test Custom Events

1. Open test page: `demo/test-custom-events.html`
2. Click extension icon
3. Fire custom event: `document.body.dispatchEvent(new CustomEvent('test', { bubbles: true }))`
4. Check "Custom" section in panel

## Build Output

The build correctly outputs Extension bundle (tested via Playwright). No config changes needed.

## Key Files

- `scripts/build.mjs` — Custom build orchestrator (the only build entry)
- `scripts/dev.mjs` — Dev loop: build + local server + watch
- `scripts/test-bundle.mjs` — Bundle tests (jsdom) behind `pnpm test`
- `scripts/verify/harness.html` — Browser-side check of the built bundle
- `demo/inspector-scenario.html` — Interactive scenario: panel deployed + one button per event variant
- `demo/events-lab.html` — Automatic self-check of the capture matrix
- `demo/test-custom-events.html` — Manual fixture for custom event capture
- `store/listing.md` — Chrome Web Store listing material (descriptions, permissions justification, data disclosure)
- `store/privacy-policy.md` — Privacy policy text for the store listing
- `store/capture.html` — Page that mounts the built panel to capture the store screenshots
- `scripts/store/capture-screenshots.mjs` — Reproducible 1280 × 800 screenshots of the panel
- `scripts/store/capture-promo-assets.mjs` — Reproducible small promo tile (440 × 280) and marquee promo title (1400 × 560)
- `scripts/store/package-store-zip.mjs` — Builds the Chrome Web Store ZIP (manifest.json at the root) into `store/package/`
- `scripts/store/build-privacy-page.mjs` — Renders the privacy policy page published by the Pages workflow
- `scripts/demo/record-demo-video.mjs` — Records the README demo video from the real panel
- `scripts/demo/convert-demo-gif.mjs` — Converts that MP4 into the animated GIF the README embeds
- `store/` — Single place with every Chrome Web Store artifact: listing, privacy policy, icon, screenshots, promo images, video and package
- `store/README.md` — Maps every dashboard field to its file
- `store/video/event-inspector-demo.mp4` — Demo video: the master for the store promo slot and the direct download
- `store/video/event-inspector-demo.gif` — Animated GIF the README embeds (GitHub strips the `<video>` tag)
- `CHANGELOG.md` — Release history: version, date, features and published artifacts
- `LICENSE` — Proprietary terms (all rights reserved), the repository is public but not reusable
- `src/features/events/NativeEventInterfaces.ts` — Native event catalogue (interface → parent → events), the only source of truth for the Settings grouping
- `src/features/events/nativeInterfaceTree.ts` — Pure tree builder, subtree collection and search filter over the catalogue
- `docs/architecture/**` — C4 context and containers, deployment and non-functional requirements
- `docs/glossary.md` — Domain glossary
- [.agents/model-assignments.md](./.agents/model-assignments.md) — Model assignments for SDD phases
- [.atl/skill-registry.md](./.atl/skill-registry.md) — Project skill registry

## Chrome Web Store

`store/` is the single place with every publication artifact, and
`store/README.md` maps each dashboard field to its file.

| Path | Content |
| --- | --- |
| `store/listing.md` | Dashboard texts: descriptions, permissions justification, data disclosure, pre-publish checklist |
| `store/privacy-policy.md` | Privacy policy text, published by `pages.yml` |
| `store/icon-128.png` | Store icon, 128 × 128 (PNG exportado de `icons/icon128.webp`: la tienda exige PNG) |
| `store/screenshots/` | Store screenshots, 1280 × 800, up to 5 |
| `store/promo/` | Small promo tile (440 × 280) and marquee promo title (1400 × 560) |
| `store/video/` | Demo video; the dashboard only accepts a YouTube URL, so the file has to be uploaded there |
| `store/package/` | The ZIP to upload, generated by `pnpm package:store` and gitignored |

Publishing rules:

- The version lives in `manifest.json` **and** in `package.json`. Both are bumped
  by hand and nothing checks that they match; `pnpm package:store` names the ZIP
  after the version in `manifest.json`.
- Publishing is manual: dashboard → *Upload new version* → upload the ZIP →
  write the version and the release notes → *Publish*. There is no publishing
  API for regular authors.
- The artifacts under `store/` are generated by `scripts/store/**` and
  `scripts/demo/record-demo-video.mjs`; never edit them by hand.

## CRITICAL: Context Isolation

Chrome Extension content scripts run in an **isolated JavaScript context** — they do NOT share `EventTarget.prototype` with the page.

**Problem:** Hooking `EventTarget.prototype.dispatchEvent` in content script ONLY captures events dispatched by the content script, NOT events from the page's own JavaScript.

**Solution:** Use `chrome.scripting.executeScript` with `world: "MAIN"` to inject `page-hook.js` into the page context. Communication via `window.postMessage`.

## Branches and Releases

The branch flow is `master` → `release/x.x.x` → `feature/nombreFeature`, for example `master → release/1.0.0 → feature/nombreFeature`:

- Every new feature gets its own branch named after the feature (no version in the name), created **from the open release branch**, never from `master`.
- The feature merges back into the release branch, and the release branch merges into `master`.
- The release branch stays open while its version is in development.
- If no release branch is open, **ask the user** whether to open one. A release cycle is started deliberately, never implicitly.
- Before asking, work out which release came last: the last published version is the newest tag (`git tag --list 'v*'`) and the last release branch is the one in the merge history (`git log --merges --oneline` names the merged `release/x.y.z`). Use both to propose the version to open.

## Gotchas

- **Extension loads via Chrome**, not browser. Dev server useless for extension testing.
- **Context isolation is real** — page events need page-hook.js injected separately.
- Native events are captured by window listeners derived from the enabled event names: the Settings selection really filters what is captured.
- `process.env.NODE_ENV` is inlined at build time by `scripts/build.mjs`; the bundles need no runtime polyfill.
- The state store owns the captured events and the pause flag: `NativeEventCapture` publishes into it and never keeps its own copy.
- The content context never hooks `dispatchEvent`: only the page hook does, and it is re-injected after a navigation.
- One selector dialect: the page hook sends element descriptors, not selector strings, and `formatSelector()` is the only formatter.
- One native event catalogue: `src/features/events/NativeEventInterfaces.ts` is the only source of truth for how the native events are grouped. The old functional categories (Document, Mouse Actions, Media…) are gone, and the legacy catalogue in `src/features/events/LegacyEventCategories.ts` survives only to migrate old configurations.
- The interface hierarchy drives the tree: each interface declares its parent (`parent`) and its events, and `buildNativeInterfaceTree()` hangs every node under that parent (`Event > UIEvent > MouseEvent > PointerEvent`). A new event belongs to the most specific interface MDN documents it under; never hand-group events in the UI.
- The persisted configuration holds event names (`enabledEvents`), not group ids: a legacy configuration (`enabledCategories`) is migrated once, on load, by resolving every category id to its events. The legacy ids must not be reintroduced in the saved format.
- One selection model: the checkbox of an interface row toggles every event of its subtree, and the individual event checkboxes keep their own state. The same names feed the capture filter and the saved configuration.
- One highlight system: `highlightTarget()` is the only one, and it uses the configured highlight colour.
- Custom section is expanded by default in the panel.
- The panel re-renders at most once per frame: the store notifies on every capture and `PanelHost` coalesces those notifications with `scheduleFrame()` (`src/features/panel/shared/frame.ts`).
- The event list is virtualized: `ScrollList` only renders the visible rows when it gets a `rowHeight`, and measures the real row height from the first rendered row. The DOM path tree has variable rows, so it renders them all.
- The live region does not announce every capture: `useEventAnnouncement()` spaces the announcements and announces the newest event of the window. The store keeps the newest event first, so the newest event is `events[0]`.
- `document.head` is null at `document_start` — use `document.documentElement` in bootstrap.
- Every disclosure row (event groups, settings interfaces) is a single native `<button>` with `aria-expanded` + `aria-controls`: the chevron and the label live inside it, and any nested control (the settings interface checkbox) is rendered in the `headerControls` slot so it stays in the accessibility tree.
- `window.__eventInspectorCaptureReady__` and `window.__eventInspectorPanelReady__` mark that the capture is armed and that the panel has subscribed to the event store. The bundle tests wait for them: in jsdom the Preact scheduler lands late, so a captured event can sit in the store without the panel ever rendering it.
- The repository is proprietary: `LICENSE` is "all rights reserved". Never add an open-source license (MIT, Apache…) to the README, `package.json` or a `LICENSE` file, and never invite reuse of the code.
- There are no change trackers: `SPECS/` was removed on 2026-12-18 and `odd/` on 2026-12-27. Do not recreate them; the history is in git.
- `store/package/` is gitignored on purpose: the ZIP is a build artifact, regenerated with `pnpm build && pnpm package:store`.
- GitHub strips `<video>` tags from markdown, so the README embeds an animated GIF instead of the MP4. Regenerate both with `pnpm demo:video` and `pnpm demo:gif` after any panel change; never embed an MP4 in the README.