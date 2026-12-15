# Event Inspector — AGENTS.md

## Project Type

Chrome Extension (Manifest V3) — `/dist` folder loads via `chrome://extensions` → "Load unpacked".

## Commands

```bash
pnpm build   # Custom build: bootstrap → content-script → background → copy manifest
pnpm dev     # vite dev server ( useless for extension testing )
```

The actual build is in `scripts/build.mjs`, not just `vite build`.

## How to Test

1. `pnpm build` → outputs to `dist/`
2. Open `chrome://extensions`
3. Enable "Developer mode"
4. Click "Load unpacked" → select `dist/`
5. Click extension icon → panel appears
6. Click page elements or fire events → events captured

## Architecture

```
dist/
├── manifest.json       # Extension config (v3)
├── bootstrap.js        # Polyfill + font preload (runs first)
├── content-script.js   # React panel + event capture (IIFE, bundled)
├── page-hook.js        # Hook in PAGE context for custom events
└── background.js       # Service worker (ES module)
```

**Entry points in `src/`:**
- `src/bootstrap.ts` — Polyfill for `process.env`
- `src/page-hook.js` — Hook in page context (NOT TypeScript, copied directly)
- `src/presentation/entry/content-script.tsx` — Main entry (React + event capture)
- `src/background.ts` — Extension service worker
- `src/presentation/ui/Panel.tsx` — React DevTools-style panel
- `src/infrastructure/event-capture/` — Event capture logic

## How to Test Custom Events

1. Open test page: `SPECS/test-custom-events.html`
2. Click extension icon
3. Fire custom event: `document.body.dispatchEvent(new CustomEvent('test', { bubbles: true }))`
4. Check "Custom" section in panel

## Build Output

The build correctly outputs Extension bundle (tested via Playwright). No config changes needed.

## Key Files

- `vite.config.ts` — Vite config with chrome120 target
- `scripts/build.mjs` — Custom build orchestrator
- `scripts/verify/harness.html` — Functional check of the built bundle (panel mount, capture, navigation)
- `SPECS/SPEC.md` — Spec with acceptance criteria
- `SPECS/README.md` — Index of specs (active vs archived)
- `SPECS/VERIFICATION.md` — Verification status
- `odd/tasks/clean-architecture-ui-refactor.md` — Tracker of the Clean Architecture refactor
- [.agents/model-assignments.md](./.agents/model-assignments.md) — Model assignments for SDD phases
- [.atl/skill-registry.md](./.atl/skill-registry.md) — Project skill registry

## CRITICAL: Context Isolation

Chrome Extension content scripts run in an **isolated JavaScript context** — they do NOT share `EventTarget.prototype` with the page.

**Problem:** Hooking `EventTarget.prototype.dispatchEvent` in content script ONLY captures events dispatched by the content script, NOT events from the page's own JavaScript.

**Solution:** Use `chrome.scripting.executeScript` with `world: "MAIN"` to inject `page-hook.js` into the page context. Communication via `window.postMessage`.

## Gotchas

- **Extension loads via Chrome**, not browser. Dev server useless for extension testing.
- **Context isolation is real** — page events need page-hook.js injected separately.
- Native events captured via `window.addEventListener(..., { capture: true })`.
- React needs polyfill (`process.env`) — handled in `bootstrap.ts`.
- `addCustomEvent()` must call `syncEvents()` to update React state.
- Custom section is expanded by default in the panel.
- `document.head` is null at `document_start` — use `document.documentElement` in bootstrap.