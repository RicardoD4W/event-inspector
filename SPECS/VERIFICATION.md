# Event Inspector - Progreso de Implementación

## Estado: ✅ VERIFICADO

Fecha: 2026-04-24

---

## Suite de tests (tres capas)

Fecha: 2026-12-17

| Capa | Runner | Ubicación | Qué cubre |
|------|--------|-----------|-----------|
| Unitarios | Vitest | `tests/unit/` | lógica pura: `formatDetail`, categorías de eventos, geometría del highlight, `getCssSelector` |
| Integración | Vitest + Testing Library | `tests/integration/` | componentes React reales: Settings con filtro, EventDetail, EventList, BackButton |
| Integración (artefacto) | Node + jsdom | `scripts/test-bundle.mjs` | el bundle compilado `dist/content-script.js` con el hook de página real |
| E2E | Playwright | `tests/e2e/` | Chromium real: extensión cargada desde `dist/` y flujo de UI del panel |

Volumen actual: 75 checks del banco del bundle, 95 tests de Vitest (unitarios
e integración, 18 ficheros) y 6 E2E.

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
| `src/bootstrap.ts` | Font preload |
| `src/background.ts` | Service worker con inyección de scripts |
| `src/presentation/entry/content-script.tsx` | Entry point React + listener postMessage |
| `src/infrastructure/event-capture/CustomEventInterceptor.ts` | Hook en content context |
| `src/infrastructure/event-capture/NativeEventCapture.ts` | Captura eventos nativos |
| `src/presentation/ui/Panel.tsx` | React DevTools-style panel |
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

---

## Refactor estructural (simplificación)

Fecha: 2026-12-17

Estado: VERIFICADO (T1-T11). Plan y evidencia: `odd/tasks/structure-simplification.md`.

| Rebanada | Commit | Qué cierra |
|---|---|---|
| T1 | `92382bd` | Andamiaje muerto del template, exports sin uso y `EventCategory` derivado del catálogo |
| T2 | `5f70fc7` | Una sola fuente de verdad del build (`scripts/build.mjs`) |
| T3 | `8fe7caa` | Separación de responsabilidades de la UI (`content-script.tsx` de 238 a 90 líneas) |
| T4 | `e80258a` | La selección de categorías de Settings filtra de verdad la captura |
| T5 | `cacea74` | Un solo sistema de highlight, un solo dialecto de selectores, puerto muerto eliminado, costuras de test |
| T7 | `b982cf9` | El store es el único dueño de los eventos capturados y de la bandera de pausa; sin dependencia circular con la captura |
| T8 | `563e4fd` + `be184d3` | El page hook se reinyecta tras navegar o cerrar la pestaña; se elimina el interceptor muerto del contexto aislado |
| T9 | `6e0137d` + `a5a8e01` | Color de highlight en una sola fuente, estilos muertos fuera, banco y demo con el protocolo vigente |
| T10 | `34da345` + `9c275e4` | Cierre documental de T7-T9 (`SPECS/VERIFICATION.md`, `SPECS/SPEC.md`, `AGENTS.md`) y limpieza del export muerto que dejó T8 |
| T11 | `159999e` | El build declara una sola configuración compartida y borra los artefactos obsoletos de `dist/` (salida idéntica verificada por SHA-256) |

| Comprobacion | Resultado |
|---|---|
| `pnpm typecheck` | PASS |
| Banco del bundle compilado (`scripts/test-bundle.mjs`) | PASS — 73/73 checks |
| Suite unitaria + de integración (Vitest) | PASS — 79 tests en 17 ficheros |
| E2E en Chromium (Playwright) | PASS — 5 tests |

Limitaciones conocidas, aceptadas por el humano (18/12/2026), fuera del alcance
de esta feature:

- La entidad de dominio depende del DOM: `EventRecord` conserva la referencia
  al elemento (`targetElement: Element`) y al camino compuesto, porque el panel
  los necesita vivos para resaltar el elemento en la página y pintar el árbol
  DOM del detalle. El coste es que los tests de esa capa corren en jsdom, el
  store retiene nodos vivos y la entidad no se puede serializar. Se acepta tal
  cual: no hay tarea abierta.
- Los eventos despachados dentro de un iframe no se capturan: el page hook se
  inyecta solo en el frame principal (`demo/README.md`). Inyectar en todos los
  frames multiplicaría el coste en páginas con muchos iframes. Se acepta tal
  cual: no hay tarea abierta.
- La verificación manual en Chrome del tramo icono -> inyección del content
  script sigue siendo manual (limitación conocida de Playwright, ver arriba).

Resuelto por la taxonomía de interfaces nativas: el mapeo categoría↔evento con
pérdida ya no existe. La configuración persistida guarda nombres de evento
(`enabledEvents`), de modo que desmarcar un evento no deshabilita su grupo.

## Disclosure accesible (CollapsibleRow)

Fecha: 2026-12-18

Estado: VERIFICADO.

El encabezado de cada grupo y de cada categoría es ahora un único `<button>`
nativo con `aria-expanded` y `aria-controls`: el chevron y el texto de la
cabecera viven dentro del botón y el checkbox de Ajustes se renderiza fuera,
en la ranura `headerControls`. Poner `role="button"` en el `div` habría
ocultado el checkbox del árbol de accesibilidad, porque los descendientes de
un botón son presentacionales.

Cada fila de evento (`EventListItem`) es también un `<button>` nativo: es el
único resto de la lista que quedaba como `div` clickable sin teclado.

`window.__eventInspectorCaptureReady__` y `window.__eventInspectorPanelReady__`
marcan que la captura está armada y que el panel se ha suscrito al store. El
banco los espera: en jsdom el planificador de React llega tarde, así que un
evento capturado puede quedarse en el store sin que el panel lo llegue a
pintar nunca.

El banco del bundle ya no espera con tiempos fijos: cada check espera al
estado que afirma, con `waitFor` sobre la misma propiedad que lee (atributo
`aria-expanded`, `style.transform`, `style.opacity`, texto del panel) y, para
la configuración, sobre el store del stub de `chrome.storage`. Antes fallaba
1 de cada 17 ejecuciones bajo carga.

| Comprobacion | Resultado |
| --- | --- |
| `pnpm typecheck` | PASS |
| Banco del bundle compilado (`scripts/test-bundle.mjs`) | PASS — 73/73 checks (8 seguidas + 6 en paralelo, todas en verde) |
| Suite unitaria + de integración (Vitest) | PASS — 86 tests en 18 ficheros |
| E2E en Chromium (Playwright) | PASS — 5 tests |
| Revisión visual en Chromium (demo desplegado) | PASS — contador alineado a la derecha, chevron dentro del botón, checkbox de categoría fuera del botón, 4 px entre filas de evento |

## Taxonomía de interfaces nativas en Settings

Fecha: 2026-12-18

Estado: VERIFICADO.

La lista de eventos nativos de Settings ya no se agrupa por categorías
funcionales (Document, Mouse Actions, Hover, Touch, Media, WebSocket, Worker,
IndexedDB…), sino por la interfaz del DOM a la que pertenece cada evento,
siguiendo la cadena de herencia: `Event > UIEvent > MouseEvent > PointerEvent >
<evento>`. La clasificación es la que declara MDN en la sección «Event type» de
la página de cada evento, y el catálogo vive en el dominio
(`src/domain/entities/NativeEventInterfaces.ts`); la taxonomía funcional
anterior se ha retirado.

Cada interfaz es una fila desplegable con su propia casilla, que marca y
desmarca todos los eventos de su subárbol, un contador `seleccionados/total` y
la etiqueta `extends <interfaz padre>`. La interfaz raíz arranca expandida y
las anidadas, plegadas. La búsqueda filtra el árbol por nombre de interfaz o
por nombre de evento.

La configuración persistida cambia de formato: `enabledCategories` (identificadores
de categoría) pasa a `enabledEvents` (nombres de evento). La configuración
heredada se migra una vez al cargar, resolviendo cada identificador de categoría
a sus eventos. Esto corrige el defecto registrado antes en este mismo
documento: con el formato anterior, una categoría con solo algunos de sus
eventos marcados no se conservaba al recargar.

| Comprobacion | Resultado |
| --- | --- |
| `pnpm build` | PASS |
| `pnpm typecheck` | PASS |
| Banco del bundle compilado (`scripts/test-bundle.mjs`) | PASS — 75/75 checks |
| Suite unitaria + de integración (Vitest) | PASS — 95 tests en 18 ficheros |
| E2E en Chromium (Playwright) | PASS — 5 tests |
| Revisión visual en Chromium (demo desplegado) | PASS — árbol `Event > UIEvent > MouseEvent > PointerEvent`, contador alineado a la derecha, `extends …` truncado con el texto completo en el `title`, casilla por interfaz y por evento |

### Verificación independiente

Fecha: 2026-12-18

Verificador: `gentle-ai-verify`, sobre una copia aislada del repositorio, con
las suites completas y mutation testing (mutar el código y comprobar que los
tests lo detectan).

| Punto verificado | Veredicto |
| --- | --- |
| Migración de la configuración persistida | PASS — las 28 ids heredadas resuelven a sus eventos, la unión de varias ids coincide, `DEFAULT_ENABLED_EVENTS` coincide con la unión de las categorías heredadas por defecto, una selección vacía no cae a los valores por defecto y una configuración ya guardada con `enabledEvents` no se remigra |
| Catálogo = taxonomía heredada | PASS — 109 eventos en ambos, conjuntos idénticos, sin duplicados ni pérdidas, todos los padres existen, una sola raíz |
| Cadena de herencia y render | PASS — las 25 interfaces son alcanzables desde la raíz, sin ciclos, los 109 eventos aparecen exactamente una vez, con contador `seleccionados/total` y etiqueta `extends <padre>` |
| El filtro de captura sigue filtrando | PASS — los listeners ligados son exactamente los nombres de evento habilitados, también con configuración heredada y con selección vacía |
| Los tests fijan el comportamiento | PARTIAL — el mutation testing detecta la migración desactivada, la selección vacía que cae a los valores por defecto, la remigración, un evento retirado del catálogo y una rama perdida en el árbol; no detecta un evento listado en dos interfaces (el test era una tautología) |
| Comportamientos del Settings anterior | PARTIAL — se conservan la casilla de grupo, el contador, la casilla por evento, la búsqueda por nombre, el autoguardado y la persistencia; cambian el título de la sección (`Event Categories` → `Native Events`) y las etiquetas funcionales, y la búsqueda ya no casa con etiquetas functionales con espacio |

Sin defectos de bloqueo. La implementación cumple T1, T4 y el fondo de T6.

### Identidad visual de la fila de evento

Fecha: 2026-12-18

La fila de evento de Settings adopta la estética del registro del log: fondo
`bgLight`, radio `6px`, nombre en monoespaciada semibold y hover más claro
(`border`). La fila conserva su casilla, su contenido y sus medidas; el estado
de selección queda a cargo de la casilla.

En una segunda iteración, las filas se separan entre sí (`4px` de margen
inferior) y la fila de interfaz comparte esa misma conducta visual: fondo
`bgLight` permanente, radio `6px`, etiqueta semibold y hover más claro. La
selección de un grupo ya no se codifica en el fondo, sino en la casilla
(marcada o indeterminate) y en el color del contador.

En una tercera iteración se reduce la sangría entre niveles del árbol: la base
pasa de `20px` a `8px` y el paso por nivel de `16px` a `10px`.

En una cuarta iteración la sangría queda uniforme: cada nivel se desplaza
exactamente `10px` respecto al anterior, con las filas de evento en el mismo
nivel que las interfaces hijas de su propia interfaz. Medido en Chromium sobre
la demo desplegada, las casillas quedan en 14 / 24 / 34 / 44 px de izquierda a
derecha, un salto constante de `10px` por nivel.

En una quinta iteración las cajas de todos los niveles terminan en el mismo
borde derecho. La causa era el `padding-right: 2%` que `collapsibleStyles.content`
aplica al contenido de cada interfaz: cada nivel acortaba la caja por la
derecha. La sangría pasa a aplicarse como `margin-left` en cada fila y el
contenido de cada interfaz se queda sin relleno lateral. Medido en Chromium: los
bordes derechos son 364 px en todos los niveles y los izquierdos 2 / 12 / 22 /
32 px.

En una sexta iteración los botones de acción de la cabecera comparten la misma
altura. La causa era que `buttonStyles.btnToggle` fijaba su propia altura
(`26px`), mientras el resto de los botones la toman del estirado de la fila de
acciones: el botón On/Off quedaba 4 px más bajo que sus vecinos. Se elimina la
altura fija y el botón se estira como los demás. Comprobado en Chromium con un
test E2E que mide la altura de los cinco botones de la cabecera.

| Comprobacion | Resultado |
| --- | --- |
| `pnpm build` | PASS |
| `pnpm typecheck` | PASS |
| Banco del bundle compilado (`scripts/test-bundle.mjs`) | PASS — 75/75 checks |
| Suite unitaria + de integración (Vitest) | PASS — 95 tests en 18 ficheros |
| E2E en Chromium (Playwright) | PASS — 6 tests |
| Revisión visual en Chromium (demo desplegado) | PASS — la fila de evento se ve con fondo claro, bordes redondeados y hover más claro, igual que el registro del log |
