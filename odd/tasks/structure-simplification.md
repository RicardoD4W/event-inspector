# Feature: Structural simplification (event-inspector)

Simplificación estructural del Event Inspector a partir de la auditoría: eliminar
defectos de comportamiento, deuda técnica y sobreingeniería sin perder
funcionalidad.

## Specs

- S1: «revisa la estructura del proyecto en busca de defecto antipatrones , deuda
  tecnica o sobreingenieria con el fin de simplificar y hacer más mantenible la
  extension web que estamos creando» — la revisión ya está hecha y documentada
  (18 hallazgos: H1-H3, M1-M6, O1-O5, L1-L4); esta feature ejecuta las
  simplificaciones.
- S2: «Todo, con sobreingeniería y bajas» — alcance elegido: se aplican los
  hallazgos altos, medios, de sobreingeniería y de severidad baja, no solo los
  altos.
- S3: «Que el filtro aplique de verdad» — decisión sobre H1: la selección de
  categorías de Settings debe filtrar realmente lo que se captura.
- S4: no se pierde comportamiento: `pnpm test` (bundle + unit + integración) y
  `pnpm test:e2e` deben quedar en verde tras cada rebanada; el banco jsdom
  (`scripts/test-bundle.mjs`), la suite unitaria y la E2E son la red de
  seguridad de este refactor.
- S5: el plan es el del proyecto: `SPECS/archive/clean-architecture/clean-arch.md` (capas domain →
  application → infrastructure → presentation, dependencias hacia dentro) y
  `AGENTS.md` (comandos y arquitectura) siguen siendo la referencia.
- S6: los cambios se aplican en rebanadas revisables (un commit por bloque),
  sin tocar lo que ya es correcto: pureza del dominio, extractores con unit
  tests, accesibilidad de `CollapsibleRow`, banco jsdom y suite E2E.

## Tasks

| ID | Specs | Tarea | Ruta | Commit |
| --- | --- | --- | --- | --- |
| T1 | S1, S2, S4 | H3 + L1 + O5: borrar andamiaje muerto del template (`index.html` → entry real, `src/style.css`, `src/assets/**`, `src/shared/types.ts`, `src/store/`, `src/types/`), exports muertos y barrels sin importadores; derivar `EventCategory` del catálogo | `src/domain/**`, `index.html`, `src/style.css`, `src/assets/**`, `src/shared/**`, `src/store/**`, `src/types/**`, barrels | `92382bd` |
| T2 | S1, S2, S4 | O1 + O2: una sola fuente de verdad del build (Vite o scripts, no ambos) y polyfill de `process.env` definido una vez | `vite.config.ts`, `scripts/build.mjs`, `scripts/dev.mjs`, `src/bootstrap.ts` | `5f70fc7` |
| T3 | S1, S2, S4 | M4 + M5 + M6 + O4 + L2 + L3 + L4 en la UI: separar responsabilidades de `SettingsPanel` y `content-script`, mover estilos inline a `styles/components.ts`, constants de layout, `VirtualScroll` → `ScrollList`, unificar `DomTree`/`ComposedPathTree`, iconos importados en `Header`, fuera el hook de transición duplicado | `src/presentation/ui/**` | `8fe7caa` |
| T4 | S1, S3, S4 | H1: la selección de categorías de Settings filtra realmente la captura (set de listeners derivado de `EVENT_CATEGORIES` ∩ habilitadas, re-vinculado al cambiar la config), con test primero | `src/infrastructure/event-capture/**`, `src/infrastructure/store/**`, `src/presentation/entry/content-script.tsx` | `e80258a` |
| T5 | S1, S2, S4 | H2 + M2 + M1 + O3: un solo sistema de highlight, un solo dialecto de selectores, borrado del puerto sin implementación y `ConfigStore` con una sola promesa memoizada; costuras de test (`toCustomEventRecord`, factoría de captura) | `src/presentation/entry/content-script.tsx`, `src/page-hook.js`, `src/infrastructure/css-selector/**`, `src/application/**` | `cacea74` |
| T6 | S1, S4, S6 | Cierre: suite completa en verde, `SPECS/VERIFICATION.md` y `SPECS/SPEC.md` al día, `AGENTS.md` coherente | docs | `0da95ef` |
| T7 | S1, S2, S4 | M3 (reconstruido): el store es el único dueño de los eventos capturados; se elimina la dependencia circular `StateStore` ↔ `NativeEventCapture` y las tres implementaciones divergentes del borrado; la bandera de pausa vive en un solo sitio | `src/infrastructure/store/StateStore.ts`, `src/infrastructure/event-capture/NativeEventCapture.ts`, `src/presentation/ui/CaptureBridge.ts`, `src/presentation/entry/content-script.tsx` | `b982cf9` |
| T8 | S1, S2, S4 | El page hook se vuelve a inyectar tras navegar o cerrar la pestaña (bug: los eventos custom se pierden en silencio) y se elimina el segundo sistema de intercepción de eventos custom, muerto en el contexto aislado | `src/background.ts`, `src/infrastructure/event-capture/CustomEventInterceptor.ts`, `src/presentation/ui/CaptureBridge.ts`, `demo/**` | `563e4fd` + `be184d3` |
| T9 | S1, S2, S4 | Color de highlight duplicado en tres módulos, exports y estilos muertos, y deriva del banco y del demo con el protocolo del page hook | `src/presentation/ui/theme.ts`, `src/presentation/ui/styles/**`, `src/presentation/ui/Panel.tsx`, `scripts/verify/harness.html`, `demo/**` | `6e0137d` + `a5a8e01` |
| T10 | S1, S4, S6 | Cierre de T7-T9: `SPECS/VERIFICATION.md`, `SPECS/SPEC.md` y `AGENTS.md` al día, y limpieza del export muerto que dejó T8 | `SPECS/**`, `AGENTS.md`, `src/infrastructure/event-capture/NativeEventCapture.ts` | `34da345` + `9c275e4` |
| T11 | S1, S2, S4 | N8 (build): el script de build repite tres veces la misma configuración y dos veces los mismos helpers de copia, y nunca limpia los artefactos viejos de `dist/` | `scripts/build.mjs` | `159999e` |

## Log

- L1 (petición original, verbatim): «revisa la estructura del proyecto en busca de defecto antipatrones , deuda tecnica o sobreingenieria con el fin de simplificar y hacer más mantenible la extension web que estamos creando»
- L2 (decisión de alcance): «Todo, con sobreingeniería y bajas» → se aplican H1-H3, M1-M6, O1-O5 y L1-L4.
- L3 (decisión sobre H1): «Que el filtro aplique de verdad» → es un cambio de
  comportamiento; requiere test primero (RED) que demuestre que la config no
  afecta a la captura.
- L4 (auditoría): 18 hallazgos con evidencia `path:line`; los tres altos
  verificados a mano contra el código antes de aplicar nada.
- L5 (riesgo): T3 y T4/T5 tocan la UI y la captura a la vez. Se ejecutan en
  oleadas con superficies disjuntas y la suite completa se verifica entre oleadas.
- L6 (no tocar): pureza del dominio, `highlightGeometry`/`formatDetail`/
  `categories` con sus unit tests, accesibilidad de `CollapsibleRow`, banco
  jsdom y suite E2E.
- L7 (ejecución T1): borrados `index.html`, `src/style.css`, `src/assets/**`,
  `src/shared/types.ts`, `src/icons/save.icon.tsx` y los cinco barrels sin
  importadores; los directorios vacíos `src/store/` y `src/types/` no estaban
  versionados y desaparecen con ellos. Exports muertos eliminados:
  `createEventRecord` (domain), `getConfig` (ConfigStore) y
  `NavigationState` (useNavigation). `EventCategory` pasa a derivarse del
  catálogo (`as const` sobre `CATEGORY_DEFINITIONS`), de modo que la unión
  literal de 26 ids ya no se mantiene a mano y `AppConfig` importa el tipo
  desde `EventCategories`; `EventCategoryDefinition.events` pasa a
  `readonly string[]` y `SettingsPanel` copia el array donde lo necesita
  mutable. Commit `92382bd` (+20/-478).
- L8 (verificación T1): `pnpm typecheck` limpio, `pnpm test` con 70/70 checks
  del bundle y 37 tests de Vitest en 8 ficheros, `pnpm test:e2e` con 5 tests de
  Playwright en verde.
- L9 (frontera de entrega): la rama `refactor/clean-architecture-ui` acumula
  8123 líneas authored desde `master` en 30 commits; los commits propios de
  esta feature empiezan en `34fd2b5`. La entrega de esta feature va encadenada
  por rebanadas (un PR por work unit), no en un PR único.
- L10 (decisión del humano sobre H1): «Refinar el catálogo» → el catálogo gana
  `hover_events`, `scroll_events` y `error_events`; `mouse_action_events` queda
  con los eventos de puntero de alta frecuencia y `error` sale de `media_events`.
  Las categorías habilitadas por defecto cubren los 14 tipos que se capturaban
  a mano antes del filtro, más el ciclo de vida del documento.
- L11 (ejecución T4): `NativeEventCapture` deja de tener la lista fija de 14
  tipos y expone `startCapture(eventTypes)`, que re-vincula los listeners de
  `window` al conjunto derivado. El content script aplica la config persistida
  al crear el panel y se suscribe a `chrome.storage.onChanged`
  (`subscribeToConfigChanges` en `ConfigStore`) para re-vincular cuando cambia
  la selección. `SettingsPanel` notifica a `Panel` (`onSaveCategories`) para
  que el estado de categorías habilitadas no quede obsoleto al reabrir los
  ajustes. El checkbox de categoría expone `aria-label` con el nombre de la
  categoría. Los eventos custom (nombres arbitrarios) no pertenecen al
  catálogo y se siguen capturando siempre: el filtro actúa sobre el set de
  listeners nativos, que es lo que el catálogo describe. Commit `e80258a`
  (+316/-61).
- L12 (verificación T4): test primero en `tests/unit/capture-filter.test.ts`
  (6 tests: cobertura de los tipos heredados, binding, rebinding, unbinding y
  captura efectiva) en rojo antes de implementar; `pnpm typecheck` limpio,
  `pnpm test` con 73/73 checks del banco y 43 tests de Vitest, `pnpm test:e2e`
  con 5 tests de Playwright. Dos cambios de expectativa: la aserción E2E de
  unicidad de `#nested` pasa a `.first()` porque un clic real ahora produce
  varias filas (mousedown, mouseup, click) y el banco jsdom incorpora dos
  checks nuevos que desactivan y reactivan una categoría.
- L13 (auditoría reconstruida de la capa de presentación, T3): la evidencia
  `path:line` de la auditoría original se perdió con la sesión anterior y se
  reconstruyó sobre el código actual. M4 responsabilidades mezcladas en
  `SettingsPanel.tsx` (líneas 21, 250, 270, 233-284) y `content-script.tsx`
  (76-84, 88-98, 119, 151-166); M5 estilos inline en `SettingsPanel.tsx`
  (80-199, 299-440), `EventDetail.tsx` (50-55), `EventPath.tsx` (21-27),
  `VirtualScroll.tsx` (47-53), `Header.tsx` (118-121), `CollapsibleRow.tsx`
  (58-62), `BackButton.tsx` (26-45); M6 constantes duplicadas de ancho y
  alturas (`Panel.tsx` 82, 109-110, `components.ts` 14, 19, 36, 48, 51, 190),
  tiempos (`Panel.tsx` 160-164 frente a `theme.ts` 44-48), fuentes
  (`theme.ts` 30-32 frente a 34-37), color de highlight (`content-script.tsx`
  109, 241); O4 `VirtualScroll` no virtualiza y solo aporta un contenedor de
  scroll (`VirtualScroll.tsx` 20-28, 39-54; consumidores `EventList.tsx` 44-52 y
  `EventPath.tsx` 42-48, 86-92); L2 `DomTree` y `ComposedPathTree` renderizan
  el mismo árbol dos veces (`EventPath.tsx` 7-53 y 55-99); L3 iconos no
  centralizados (`EventPath.tsx` 28, 72; `EventDetail.tsx` 44-58 con un botón
  atrás propio; `Panel.tsx` 213-219 pasa seis iconos por props al `Header`);
  L4 `useViewTransition` y los estilos de entrada/salida duplicados
  (`useViewTransition.ts` 6-14; `components.ts` 186-208 frente a 360-377;
  `Panel.tsx` 157-164).
- L14 (auditoría reconstruida de la capa de captura, T5): H2 hay tres sistemas
  de highlight: `highlightTarget.ts:13` (el real, con ripple y la geometría de
  `highlightGeometry`), `content-script.tsx:122-136` (outline inline con
  `#FF9800` fijo) y `content-script.tsx:259-273` (copia byte a byte del
  anterior, registrada globalmente y nunca retirada): un click dispara los dos
  outlines y el ripple, y el color ignora `config.highlightColor`. Además
  `Panel.tsx:150` enruta por el canal `event-inspector-event-click`
  (`content-script.tsx:75-80`) mientras `Panel.tsx:222` llama al ripple
  directamente. M1 dos dialectos de selector: `CssSelector.ts:10-38`
  (`#id`, `[data-testid]`, `[data-test]`, `tag.cls1.cls2`) frente a
  `page-hook.js:96-117` (`tag` con todas las clases y `#id`), y
  `page-hook.js:122-196` (`getSelector`, `getShadowDOMSelector`, `getClasses`)
  es código muerto; la UI muestra una u otra gramática según el tipo de evento
  (`EventPath.tsx:16` frente a `EventPath.tsx:57-83`). M2 el page hook manda el
  mismo array bajo `targetPath` y `pathFull` (`page-hook.js:49-70`, `75-76`),
  el consumidor usa `targetPath[0]` como display y como clave de
  `querySelector` (`content-script.tsx:227-242`) y los pseudo-selectores
  `"window"`/`"document"` (`page-hook.js:62-67`) hacen que `querySelector`
  lance y el error se trague en el `catch` vacío
  (`content-script.tsx:236-238`). O3 los dos puertos de
  `EventCapturePort.ts:10` y `:71` no tienen implementación ni consumidores, y
  su `startCapture(): void` contradice el `startCapture(eventTypes)` real;
  `ConfigStore.ts:13-14` mantiene dos memoizaciones (valor y promesa) que
  pueden divergir, hace dos `storage.get` por carga (`ConfigStore.ts:21` y
  `:49`) y `subscribeToConfigChanges` no refresca el valor cacheado, y
  `Panel.tsx:178` carga la config por su cuenta. Costuras de test: el
  `EventRecord` del mensaje del page hook se construye inline en
  `content-script.tsx:218-247` sin función extraíble, y el listener nativo vive
  en estado de módulo (`NativeEventCapture.ts:22-60`, `68-90`), por lo que
  `tests/unit/capture-filter.test.ts` solo puede probar el singleton.
- L15 (ejecución T3, delegada a un worker y verificada por el padre):
  `content-script.tsx` baja de 238 a 90 líneas y queda como entry fino que
  cablea el bridge, el host del panel, la suscripción a la config y el mensaje
  de background. Módulos nuevos: `PanelHost.tsx` (contenedor, root React y
  suscripción al store), `CaptureBridge.ts` (interceptor, canal postMessage del
  page hook y filtro de captura), `hooks/useCategorySelection.ts` (controlador
  de la selección de Settings, sin storage ni catálogo en el cuerpo del
  componente), `shared/ScrollList.tsx` (sustituye a `VirtualScroll`, que se
  borra), `shared/outlineHighlight.ts`, `shared/HighlightHint.tsx` (el emoji
  pasa a componente) y `styles/layout.ts` (constantes `LAYOUT`). M5: los
  estilos inline pasan a grupos con nombre en `styles/components.ts`
  (`settingsStyles`, `backButtonStyles`) y `SettingsPanel` queda en un cuerpo
  que solo renderiza. M6: `LAYOUT` para anchos, alturas y márgenes,
  `TIMING.exit`/`EXIT_DELAY_MS` para el temporizador de salida,
  `HIGHLIGHT_OUTLINE` para el outline y se borran las fuentes duplicadas de
  `theme.ts`. L2: `DomTree` y `ComposedPathTree` se fusionan en `PathTree`.
  L3: `Header` importa sus seis iconos de `src/icons` en vez de recibirlos
  por props y `EventDetail` usa el `BackButton` compartido. L4: una sola
  mecánica de transición (`viewStyles` unificado). Commit `8fe7caa`
  (+795/-754; la capa de presentación pierde ~370 líneas netas).
- L16 (verificación T3): `pnpm typecheck` limpio, `pnpm test` con 73/73 checks
  del banco y 46 tests de Vitest en 10 ficheros (3 nuevos para el contrato de
  `ScrollList`), `pnpm test:e2e` con 5 tests de Playwright. Ninguna aserción
  existente se relajó.
- L17 (desviación T3): los módulos nuevos viven en `src/presentation/ui/` porque
  la superficie de edición permitida solo incluía `entry/content-script.tsx`
  dentro de `entry`; el comportamiento público de cada componente se mantiene.
- L18 (deuda que hereda T5): el listener `event-inspector-event-click` queda
  con una sola注册ación, pero su despachador ya no existe (`Panel` dejó de
  usar `onEventClick`), así que el outline es código muerto: es exactamente el
  hallazgo H2 que T5 debe cerrar dejando `highlightTarget` como único sistema
  de highlight. Sigue pendiente un bloqueante de pi-lens preexistente en
  `CollapsibleRow.tsx:44` (div clickable sin manejo de teclado), fuera del
  alcance de esta rebanada porque L6 protege la accesibilidad de ese
  componente.
- L19 (ejecución T5): H2 cierra con `highlightTarget` como único sistema de
  highlight: se borran `shared/outlineHighlight.ts` y el listener muerto
  `event-inspector-event-click` de `content-script.tsx`, y el ripple usa el
  color configurado (`getHighlightColor()` de `ConfigStore`) en lugar del
  naranja fijo del tema. M1: un solo dialecto de selectores — el page hook
  manda descriptores de elemento (`tag`, `id`, `classes`, `dataTestid`,
  `dataTest`) en vez de cadenas de selector, y `formatSelector` (en
  `CssSelector.ts`) es el único formateador, usado por la captura nativa
  (`getCssSelector`) y por los registros custom. El código muerto del page
  hook (`getSelector`, `getShadowDOMSelector`, `getClasses`) desaparece. M2: el
  page hook manda un solo `targetPath` (se elimina `pathFull`) y los
  pseudo-selectores `window`/`document` se filtran antes de cualquier
  `querySelector`. O3: se borra `src/application/ports/EventCapturePort.ts`
  (sin implementación ni consumidores) y `ConfigStore` pasa a una sola
  promesa memoizada que se refresca cuando cambia la configuración, con
  `getHighlightColor()` para el color vigente. Costuras de test:
  `createCapture` recibe un `CaptureSink` inyectable y `toCustomEventRecord`
  un `TargetResolver` inyectable, de modo que ambos se prueban sin DOM
  global. Commit `cacea74` (+800/-413).
- L20 (verificación T5): `pnpm typecheck` limpio; `pnpm test` con 73/73
  checks del banco jsdom y 69 tests de Vitest en 15 ficheros (5 nuevos:
  `capture-factory`, `config-store`, `custom-event-record`,
  `highlight-target`, `selector-format`); `pnpm test:e2e` con 5 tests de
  Playwright.
- L21 (diagnóstico del flake del banco jsdom): dos ejecuciones de
  `pnpm test` fallaron con «native click is captured» (Native 0) y «disabling
  a category stops the capture of its events» (native count 1). Con
  instrumentación temporal se vio que el evento **sí** se capturaba en el
  instante de la comprobación fallida (log del handler de captura) y que el
  panel actualizaba el contador más tarde: las comprobaciones leían el DOM
  tras un sueño fijo de 120-150 ms y, con la máquina cargada (build de
  `tsc` + rollup justo antes), el re-render de React podía llegar después.
  El fallo era del banco, no del comportamiento: el mismo código base
  (`da2f04f`) también falló de forma intermitente. Corrección: `waitFor(...)`
  en `scripts/test-bundle.mjs` — mismas aserciones, sin espera fija. Es una
  desviación de L6 (el banco jsdom no se toca): se toca solo el mecanismo de
  espera, nunca la condición comprobada, y con ella el banco pasa 8/8
  ejecuciones seguidas donde antes fallaba ~2 de cada 15.
- L22 (frontera de entrega): la rama `refactor/clean-architecture-ui` acumula
  10055 líneas authored desde `master` en 37 commits; las rebanadas de esta
  feature son `34fd2b5`, `92382bd` (T1), `5f70fc7` (T2), `e80258a` (T4),
  `8fe7caa` (T3) y `cacea74` (T5). La entrega sigue siendo por rebanadas
  encadenadas (un PR por work unit), no un PR único.
- L23 (ejecución T6): `SPECS/VERIFICATION.md` refleja el volumen real de la
  suite (73 checks del banco, 53 tests unitarios en 10 ficheros, 16 de
  integración en 5 ficheros, 5 E2E), elimina la fila de `vite.config.ts`
  (borrado en T1) y añade una sección con el estado de las rebanadas T1-T5 y
  los dos pendientes conocidos (el bloqueante de pi-lens en
  `CollapsibleRow.tsx:44` y la verificación manual en Chrome del tramo
  icono -> inyección). `SPECS/SPEC.md` recibe la entrada de cambio
  `structural-simplification` con sus tareas y los tres cambios de
  comportamiento (el filtro de Settings filtra de verdad, el highlight usa el
  color configurado y un solo dialecto de selectores). `AGENTS.md` apunta al
  tracker vigente (`odd/tasks/structure-simplification.md`), declara
  `CssSelector.ts` como el dialecto de selectores y recoge en los gotchas
  los tres invariantes de la simplificación.
- L24 (reauditoría de las capas no cubiertas, en busca de M3): el texto
  original de la auditoría no era recuperable del repositorio (`git log
  --all -S "M3"` no devuelve nada: la auditoría vivió solo en la conversación
  de la sesión anterior), así que M3 se reconstruyó auditando las capas que
  las rebanadas T1-T5 no tocaron. Resultado: 8 hallazgos con evidencia
  `path:line` — N1 el dominio depende del DOM y del dialecto de selectores y
  duplica la verdad del target en cuatro representaciones; N2 dependencia
  circular `StateStore` ↔ `NativeEventCapture` con la lista de eventos
  duplicada y tres implementaciones divergentes del borrado; N3 el mapeo
  categoría↔evento es con pérdida y no invertible; N4 segundo sistema de
  intercepción de eventos custom muerto en el contexto aislado; N5 el page
  hook no se vuelve a inyectar tras navegar y los eventos custom se pierden
  en silencio; N6 el color de highlight está duplicado en tres módulos y la
  config vive en dos variables; N7 exports y estilos muertos; N8 el script de
  build repite su configuración y el banco/demo derivan del protocolo del
  page hook. El mejor candidato a M3 es N2 o N1: son los únicos de la banda
  media fuera de la capa de presentación (M4-M6) y de la de captura (M1, M2).
- L25 (alcance de T7-T9): se cierran N2 (T7), N5 y N4 (T8) y N6, N7 y N8
  (T9). **N1 y N3 quedan fuera de alcance y a decisión del humano** porque
  cambian contratos, no solo estructura: N1 cambiaría la forma de la entidad
  de dominio (`EventRecord` con referencias al DOM) y N3 cambiaría la
  semántica persistida de la configuración (selección por evento frente a
  selección por categoría), con migración de los datos ya guardados.
- L26 (ejecución T7): `StateStore` pasa a ser el único dueño de los eventos
  capturados y de la bandera de pausa: expone `createEventStore()` (instancias
  aisladas) y el singleton `globalEventStore`, con `addEvent`, `getEvents`,
  `clearEvents`, `isPaused`, `setPaused` y `togglePaused`, y notifica a sus
  suscriptores en cada cambio. `NativeEventCapture` ya no importa del store
  para leer la lista: el ciclo `StateStore` ↔ `NativeEventCapture` desaparece
  y la dependencia queda en una sola dirección (captura -> store). La factoría
  `createCapture({ sink, store })` recibe el sink y el store inyectados, así
  que sigue siendo comprobable en aislamiento; la instancia por defecto usa
  el store global. El "borrado de eventos" tiene una sola implementación
  (`globalEventStore.clearEvents()`): `CaptureBridge.clearCapturedEvents()` y
  el cierre del panel en `content-script.tsx` la usan en lugar de sus copias,
  y desaparece el sincronismo manual `syncEvents`/`setState`. La bandera de
  pausa vive una sola vez (en el store) y se eliminan los exports muertos
  `isCaptureEnabled`, `setPanelVisible` y `getIsPanelVisible`. La lista se
  construye con una referencia nueva en cada alta, de modo que React ve el
  cambio. Commit `b982cf9` (+251/-97).
- L27 (verificación T7): test primero en `tests/unit/state-store.test.ts` (6
  tests: propiedad de la lista, notificación y baja de suscriptores, bandera
  de pausa, publicación en un store inyectado sin tocar el global, captura
  detenida mientras está en pausa y conmutación por el store inyectado), en
  rojo antes de implementar (11 fallos de 11: `createEventStore is not a
  function` y la captura ignorando el store inyectado) y en verde después;
  `tests/unit/capture-factory.test.ts` adaptado a la nueva firma conservando
  su cobertura. `pnpm typecheck` limpio, `pnpm test` con 73/73 checks del
  banco y 75 tests de Vitest en 16 ficheros, `pnpm test:e2e` con 5 tests de
  Playwright. Verificado de forma independiente por el padre antes de
  commitear.
- L28 (cambio de comportamiento en T7): cerrar el panel ahora reinicia la
  bandera de pausa. Antes la pausa vivía en el módulo de captura y no se
  reiniciaba al cerrar, de modo que "pausar -> cerrar -> reabrir" mostraba el
  panel en marcha y sin capturar nada. Con una sola verdad para la bandera,
  reabrir vuelve a capturar. Es la convergencia que pedía el requisito 5 de
  T7, no un efecto colateral.
- L29 (ejecución T8, N5): el conjunto `pageHookInjectedTabs` del service worker
  solo crecía, así que tras una navegación la pestaña seguía marcada como
  inyectada y el page hook (que se reinstala por documento) no volvía a
  inyectarse: los eventos custom del documento nuevo se perdían en silencio.
  `src/background.ts` olvida la pestaña cuando se cierra
  (`chrome.tabs.onRemoved`) y cuando empieza a cargar otro documento
  (`chrome.tabs.onUpdated` con `status === "loading"`), de modo que el
  siguiente click en el icono vuelve a inyectar los scripts. Test primero en
  `tests/unit/background-injection.test.ts` (4 tests: inyecta el page hook y
  el content script en el primer click, no reinyecta mientras el documento no
  cambia, reinyecta tras navegar y olvida la pestaña al cerrarse), en rojo
  (2 de 4 fallos) antes de implementar y en verde después. Commit `563e4fd`.
- L30 (ejecución T8, N4): se borra `CustomEventInterceptor.ts`, que hookeaba
  `dispatchEvent` en el contexto aislado del content script, donde por
  definición no puede ver los `dispatchEvent` de la página (el page hook ya
  cubre ese caso). Se desenlaza del bridge de captura (que pierde
  `panelContainerId`, ya sin uso) y se elimina el apaño que obligaba a la
  demo y al banco jsdom a marcar el prototipo como hookeado a mano. Commit
  `be184d3` (-68/+4).
- L31 (verificación T8): `pnpm typecheck` limpio; `pnpm test` con 73/73 checks
  del banco y 79 tests de Vitest en 17 ficheros; `pnpm test:e2e` con 5 tests de
  Playwright. Verificado por el padre antes de commitear.
- L32 (ejecución T9, N6 y N7): el color de highlight estaba escrito en tres
  módulos (`DEFAULT_HIGHLIGHT_COLOR` en el dominio, `THEME.accentOrange` y un
  `useState("#D08770")` en `Panel.tsx`). Ahora el dominio es la única fuente y
  el tema deriva su acento de él, y el panel arranca con el valor del
  dominio. Se borran `HIGHLIGHT_OUTLINE` (constante del sistema de outline
  eliminado en T5), el bloque de estilos `panelCollapsing` y
  `detailViewMinimized`, ambos sin uso. Commit `6e0137d` (+8/-23).
- L33 (ejecución T9, N8): el banco de navegador (`scripts/verify/harness.html`)
  seguía mandando el mensaje del protocolo retirado en T5 (`pathFull` y una
  cadena de selector en lugar de un descriptor de elemento), así que
  ejercitaba un protocolo que ya no existe; ahora manda
  `targetPath: [{ tag: "body" }]`. En la demo se borra la línea que eliminaba
  un `shadow-closed-mount` que esa página nunca tuvo, y `demo/README.md`
  aclara qué artefacto carga cada superficie (el self-check carga
  `src/page-hook.js`, el escenario y el banco cargan los bundles de `dist/`).
  Commit `a5a8e01`.
- L34 (verificación T9): `pnpm typecheck` limpio; `pnpm test` con 73/73 checks
  del banco y 79 tests de Vitest en 17 ficheros; `pnpm test:e2e` con 5 tests de
  Playwright.
- L35 (pendiente conocido tras T7-T9): N1 (la entidad de dominio depende del
  DOM y del dialecto de selectores y duplica la verdad del target en cuatro
  representaciones), N3 (el mapeo categoría↔evento es con pérdida: desmarcar
  un solo evento dentro de una categoría deshabilita la categoría entera) y
  el gap documentado de los iframes (el page hook se inyecta solo en el frame
  principal) siguen abiertos: los tres cambian contratos o comportamiento y
  quedan a decisión del humano. La deduplicación de la configuración repetida
  en `scripts/build.mjs` (tres bloques de build casi idénticos) queda
  anotada como trabajo pendiente de baja prioridad: no afecta al
  comportamiento y el build es la entrada de la que depende todo.
- L36 (ejecución T10): cierre documental de T7-T9.
  `SPECS/VERIFICATION.md` refleja el volumen real de la suite (73 checks del
  banco, 63 tests unitarios en 12 ficheros, 16 de integración en 5 ficheros,
  5 E2E), pasa a estado VERIFICADO (T1-T9) y recoge las tres rebanadas
  nuevas y los pendientes que quedan (entidad de dominio, mapeo con pérdida,
  iframes y el bloqueante de accesibilidad de `CollapsibleRow.tsx:44`).
  `SPECS/SPEC.md` amplía la entrada `structural-simplification` con T7-T9, los
  tres cambios de comportamiento nuevos (reinyección del page hook al
  navegar, la pausa se reinicia al cerrar el panel y los eventos custom se
  capturan solo por el page hook) y la lista de pendientes a decisión.
  `AGENTS.md` sustituye el gotcha obsoleto de `addCustomEvent()`/`syncEvents`
  por los tres invariantes vigentes: el store es el dueño de los eventos y de
  la pausa, el contexto de contenido nunca hookea `dispatchEvent` y el page
  hook se reinyecta tras navegar. Además se retira `addCustomEvent()`, que T8
  dejó sin consumidor (el interceptor era su único usuario) y que se
  reemplazó por `addEventRecord()`. Commits `34da345` y `9c275e4`.
- L37 (verificación T10): `pnpm typecheck` limpio; `pnpm test` con 73/73 checks
  del banco y 79 tests de Vitest en 17 ficheros; `pnpm test:e2e` con 5 tests de
  Playwright.
- L38 (T11, N8 en el script de build): `scripts/build.mjs` repite tres veces
  la misma forma de `build({ configFile: false, build: { lib: ... }, define })`
  y define dos helpers de copia casi idénticos; además nunca retira los
  artefactos viejos de `dist/`, así que un fichero retirado del proyecto
  puede seguir sirviéndose desde el build. Objetivo: una sola función de
  build para los dos bundles en formato librería, un solo helper de copia,
  las opciones compartidas en una constante y la limpieza de los artefactos
  conocidos antes de compilar.
- L39 (ejecución T11): `scripts/build.mjs` declara `SHARED_BUILD_OPTIONS`
  (las opciones comunes de los tres builds), `BUILD_ARTIFACTS` (los cinco
  artefactos que produce) y `cleanStaleArtifacts()`, que borra solo esos
  ficheros de `dist/` antes de compilar (nunca el directorio entero ni nada
  fuera de `dist/`). Los dos bundles en formato librería salen de una única
  función `buildLibrary({ entry, name, fileName, plugins })`; el service worker
  conserva su bloque propio con `rollupOptions.input` y `output.format 'es'`,
  para no cambiar la forma de su salida. Las dos copias usan un único helper
  `copyToDist()`. Commit `159999e` (+67/-50).
- L40 (verificación T11): comprobación diferencial de la salida: los SHA-256
  de `bootstrap.js`, `content-script.js`, `background.js`, `page-hook.js` y
  `manifest.json` son idénticos con el script anterior y con el nuevo, y los
  ficheros ajenos al build (`favicon.svg`, `icons.svg`) sobreviven a la
  limpieza. `pnpm typecheck` limpio; `pnpm test` con 73/73 checks del banco y
  79 tests de Vitest en 17 ficheros; `pnpm test:e2e` con 5 tests de
  Playwright. Verificado por el padre.
- L41 (cierre de la feature): la tabla de tareas queda sin ninguna fila
  pendiente: T1-T11 están cerradas y commiteadas. La rama
  `refactor/clean-architecture-ui` acumula 10818 líneas authored desde
  `master` en 53 commits; las rebanadas de esta feature son `34fd2b5` (plan),
  `92382bd` (T1), `5f70fc7` (T2), `8fe7caa` (T3), `e80258a` (T4), `cacea74`
  (T5), `0da95ef` (T6), `b982cf9` (T7), `563e4fd` + `be184d3` (T8),
  `6e0137d` + `a5a8e01` (T9), `34da345` + `9c275e4` (T10) y `159999e` (T11).
  El plan mantiene la entrega por rebanadas encadenadas (un PR por work unit),
  no un PR único. Quedan tres decisiones para el humano, anotadas en L35 y en
  `SPECS/VERIFICATION.md`: la pureza de la entidad de dominio (N1), el mapeo
  categoría↔evento con pérdida (N3) y la captura en iframes.
- L42 (actualización posterior): de los tres puntos de L35/L41, N3 queda
  resuelto por la taxonomía de interfaces nativas (la configuración persistida
  guarda nombres de evento, `enabledEvents`, así que desmarcar un evento no
  deshabilita su grupo). Siguen abiertos y a decisión del humano: N1 (la
  entidad de dominio conserva la referencia al elemento) y la captura en
  iframes.
- L43 (decisión del humano, 18/12/2026): «esta bien así» — N1 (la entidad de
  dominio conserva `targetElement: Element` y depende del navegador) y la
  captura en iframes (el page hook solo se inyecta en el frame principal) se
  aceptan tal cual. No abren tarea: quedan registradas como limitaciones
  conocidas en `SPECS/VERIFICATION.md`. Con esta decisión no queda ninguna
  decisión pendiente de esta feature.
