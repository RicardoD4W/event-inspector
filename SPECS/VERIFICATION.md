# Event Inspector - Progreso de Implementación

## Estado: ✅ VERIFICADO

Fecha: 2026-04-24

---

## Suite de tests (tres capas)

Fecha: 2026-12-15

| Capa | Runner | Ubicación | Qué cubre |
|------|--------|-----------|-----------|
| Unitarios | Vitest | `tests/unit/` | lógica pura: `formatDetail`, categorías de eventos, geometría del highlight, `getCssSelector` |
| Integración | Vitest + Testing Library | `tests/integration/` | componentes React reales: Settings con filtro, EventDetail, EventList, BackButton |
| Integración (artefacto) | Node + jsdom | `scripts/test-bundle.mjs` | el bundle compilado `dist/content-script.js` con el hook de página real |
| E2E | Playwright | `tests/e2e/` | Chromium real: extensión cargada desde `dist/` y flujo de UI del panel |

Volumen actual: 70 checks del banco del bundle, 24 tests unitarios, 13 de
integración y 5 E2E (79 tests en total).

Comandos: `pnpm test` (build + bundle + unit + integración), `pnpm test:unit`,
`pnpm test:integration`, `pnpm test:e2e` (compila `dist/` y lanza Playwright),
`pnpm test:all`, `pnpm typecheck`.

Limitación conocida del E2E: Playwright no puede simular el click real en el
icono de la barra, y el disparo programático de `chrome.action.onClicked` no
concede `activeTab`, así que la inyección del content script se verifica con
una copia temporal de `dist/` que añade `host_permissions` (los bundles son
los del build real). El service worker sí se comprueba contra `dist/` sin
modificar.

## Tests Automatizados (Playwright)

> **Corrección 2026-12-15**: esta sección describía una verificación con
> Playwright que no existía en el repositorio (ni dependencia, ni
> configuración, ni tests). La verificación real de la extensión en Chrome se
> hizo de forma manual. Hoy la capa E2E existe de verdad (`tests/e2e/`, ver la
> tabla anterior), pero el tramo de cargar la extensión en Chrome con el icono
> de la barra sigue requiriendo verificación manual.

| Test | Resultado |
|------|-----------|
| Extension carga sin errores | ✅ PASS (manual) |
| Panel se crea | ✅ PASS (manual) |
| Captura eventos native | ✅ PASS (manual) |
| Captura eventos custom | ✅ PASS (manual) |
| Múltiples eventos se apilan | ✅ PASS (manual) |

---

## Archivos Creados/Modificados

| Archivo | Descripción |
|---------|-------------|
| `src/page-hook.js` | Hook en page context (world: MAIN) |
| `src/bootstrap.ts` | Polyfill para React + font preload |
| `src/background.ts` | Service worker con inyección de scripts |
| `src/presentation/entry/content-script.tsx` | Entry point React + listener postMessage |
| `src/infrastructure/event-capture/CustomEventInterceptor.ts` | Hook en content context |
| `src/infrastructure/event-capture/NativeEventCapture.ts` | Captura eventos nativos |
| `src/presentation/ui/Panel.tsx` | React DevTools-style panel |
| `vite.config.ts` | Vite config chrome120 |
| `scripts/build.mjs` | Build orchestrator |

---

## Tasks Completadas

### Phase 1: Setup
- ✅ manifest.json v3 con content_scripts
- ✅ Inject scripts on icon click (background.ts)
- ✅ page-hook.js para page context
- ✅ Communication via window.postMessage

### Phase 2: Custom Event Capture (FIXED)
- ✅ Hook dispatchEvent en PAGE context (page-hook.js)
- ✅ Comunicación page → content via postMessage
- ✅ Integración con store via addCustomEvent()
- ✅ Múltiples eventos se apilan correctamente

### Phase 3: Fixes Varios
- ✅ bootstrap.ts: document.head null at document_start
- ✅ NativeEventCapture.ts: syncEvents() en addCustomEvent()
- ✅ Panel.tsx: Custom section expandida por default
- ✅ content-script.tsx: usa addCustomEvent() para persistencia

---

## CRITICAL: Context Isolation

Chrome extensions NO comparten JavaScript context con la página.

**Problema:** Hookear `EventTarget.prototype` en content script solo captura eventos del content script, NO de la página.

**Solución:** Injectar `page-hook.js` en page context (world: "MAIN") y comunicar via postMessage.

---

## Pendiente

- [x] Test custom events en Chrome ✅
- [x] Verificar panel aparece ✅
- [x] Verificar captura de click ✅
- [x] Verificar captura de custom event ✅
- [x] Múltiples eventos se apilan ✅

---

## Cómo probar

1. `pnpm build`
2. `chrome://extensions` → Recargar extensión
3. Abrir `SPECS/test-custom-events.html`
4. Click en icono de extensión
5. Ejecutar en consola:
   ```javascript
   document.body.dispatchEvent(new CustomEvent('test', { bubbles: true }));
   ```
6. Ver evento en panel → Custom section

---

## Gotchas

- Panel no carga si no hacés click en el icono (excepto hooks)
- Custom events de la página necesitan page-hook.js inyectado
- document.head no existe en document_start → usar document.documentElement
---

## Refactor Clean Architecture (UI)

Fecha: 2026-04-24

Estado: VERIFICADO

| Comprobacion | Resultado |
|---|---|
| `pnpm build` (tsc + scripts/build.mjs) limpio | PASS |
| Banco funcional del bundle compilado (`scripts/verify/harness.html`) | PASS |
| Montaje del panel React | PASS |
| Captura de evento nativo | PASS |
| Captura de evento custom (hook de dispatchEvent) | PASS |
| Captura por canal postMessage de `page-hook` | PASS |
| Navegacion lista -> detalle -> lista | PASS |
| Navegacion lista -> Settings -> lista | PASS |
| Boton minimize en Settings (settings-fixes R3) | PASS |
| Titulo completo al minimizar (settings-fixes R1) | PASS |
| Errores de runtime en el banco | 0 |

El tramo propio de la extension en Chrome (click en el icono ->
`chrome.scripting.executeScript` con `world: "MAIN"`) sigue siendo verificacion
manual: `chrome://extensions` -> Load unpacked -> `dist/`.
