---
title: Glosario
owner: TBD
sources:
  - src/shared/**
  - src/features/capture/CaptureBridge.ts
  - src/features/panel/Panel.tsx
  - src/features/panel/shared/eventAnnouncement.ts
  - src/features/panel/styles/focus.ts
  - src/features/capture/NativeCapture.ts
verified: 82e3b07
status: current
---

# Glosario

| Término | Significado | No confundir con | En el código |
|---|---|---|---|
| Evento nativo | Evento del DOM capturado con `addEventListener` en el contexto del content script. | Evento custom: aquí «nativo» significa DOM, no dispatched por la página. | `NativeEventCapture.createCapture` (`src/features/capture/NativeCapture.ts:33`) |
| Evento custom | `CustomEvent` disparado por el JavaScript de la página, detectado parcheando `EventTarget.prototype.dispatchEvent` en el contexto MAIN. | Evento nativo. | `src/page-hook.js:8` |
| Content script | Contexto JavaScript aislado de la extensión dentro de la pestaña. Comparte el DOM, no los prototypes del window de la página. | Page hook: corre en el mismo contexto que la página. | `src/composition/entry.tsx` |
| Page hook | Guión inyectado con `world: "MAIN"` que parchea `dispatchEvent` en el contexto de la página. | Content script. | `src/page-hook.js:1` |
| Contexto MAIN | Contexto JavaScript de la página, donde vive el `window` original y sus prototipos. | Contexto aislado del content script. | `src/background.ts:24` |
| Registro de eventos | Almacén en memoria de los eventos capturados y del flag de pausa; los eventos más recientes van primero. | Configuración persistida. | `globalEventStore` (`src/shared/EventStore.ts:75`) |
| Grupo «Custom» | Bloque de la lista del panel que agrupa los registros con `eventType = "custom"`; arranca expandido (`customCollapsed` es `false`). | Registro de eventos: el grupo es una vista del registro, no un almacén. | `src/features/panel/pages/EventList/EventList.tsx:90-96`, `src/features/panel/Panel.tsx:55` |
| Camino compuesto | Ruta que recorre un evento desde su origen hasta la raíz, con sus selectores CSS; se usa para localizar el objetivo. | Descriptor de elemento: el descriptor es una pieza del camino. | `composedPathSelectors` (`src/shared/EventRecord.ts:19`) |
| Pausa | Flag booleano del registro que detiene la incorporación de eventos nuevos sin cerrar el panel. | Minimizar: colapsa la vista, no la captura. | `EventStore.togglePaused` (`src/shared/EventStore.ts:67`) |
| Configuración | Objeto persistido en `chrome.storage.local` con posición del panel, eventos habilitados y color de resaltado. | Registro de eventos: la configuración no guarda eventos capturados. | `AppConfig` (`src/features/configuration/AppConfig.ts:17`), `ConfigStore` (`src/features/configuration/ConfigStore.ts:11`) |
| Eventos habilitados | Lista de nombres de eventos que filtra la captura; es a la vez lo que se guarda y lo que se escucha. | Categorías heredadas: la taxonomía por categorías ya no se persiste. | `AppConfig.enabledEvents` (`src/features/configuration/AppConfig.ts:19`) |
| Interfaz nativa | Interfaz del DOM a la que pertenece un evento según MDN (`Event`, `UIEvent`, `MouseEvent`…). Funciona como nodo del árbol de Settings. | Categoría funcional heredada (Document, Mouse Actions, Media…). | `NativeInterfaceDefinition` (`src/features/events/NativeEventInterfaces.ts:1`) |
| Árbol de interfaces | Jerarquía de interfaces nativas: cada nodo declara su interfaz padre y sus eventos. | Árbol DOM de la página. | `buildNativeInterfaceTree` (`src/features/events/nativeInterfaceTree.ts:13`) |
| Descriptor de elemento | Descripción serializable de un elemento (`tag`, `id`, `classes`, `dataTestid`, `dataTest`) que cruza el puente entre contextos. | Selector CSS: el descriptor se convierte en selector con un único formateador. | `ElementDescriptor` (`src/features/selectors/CssSelector.ts:7`) |
| Dialecto de selectores | Formato único de selector CSS (`id` > `data-testid` > `data-test` > `tag.clases` > `tag`) usado por captura nativa y custom. | `querySelector` directo: el dialecto es la salida de `formatSelector`. | `formatSelector` (`src/features/selectors/CssSelector.ts:15`) |
| Resaltado | Animación superpuesta que marca el elemento que originó un evento. | Selección: el resaltado no cambia la selección del evento. | `highlightTarget` (`src/features/panel/shared/highlightTarget.ts:13`) |
| Panel | UI Preact inyectada en la página, con vistas de lista, detalle y ajustes. | Extensión: el panel es una de las partes de la extensión. | `Panel` (`src/features/panel/Panel.tsx:37`) |
| Anuncio de eventos | Texto que el panel publica en una región viva al capturar un evento: nombre, tipo, objetivo y total de eventos. | Registro de eventos: el anuncio describe el registro, no lo sustituye. | `formatEventAnnouncement` (`src/features/panel/shared/eventAnnouncement.ts:10`) |
| Foco visible | Anillo de foco que el panel inyecta sobre sus controles, acotado al contenedor del panel para no afectar a la página. | Foco: el estado de foco del navegador no cambia con esta regla. | `FOCUS_STYLE_TEXT` (`src/features/panel/styles/focus.ts:14`) |
| Vista | Pantalla activa del panel: `list`, `detail` o `settings`. | Sección colapsable dentro de una vista. | `View` (`src/features/panel/hooks/useNavigation.ts:4`) |
| Migración heredada | Conversión, al cargar la configuración, de `enabledCategories` (ids de categorías) a `enabledEvents` (nombres de eventos). | Regrabación de la configuración: el formato heredado no se vuelve a escribir. | `normalizeConfig` (`src/features/configuration/ConfigStore.ts:24`) |
