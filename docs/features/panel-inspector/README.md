---
title: Panel de inspección — propósito y componentes
owner: TBD
sources:
  - src/features/panel/Panel.tsx
  - src/features/panel/PanelHost.tsx
  - src/features/panel/SettingsPanel.tsx
  - src/features/panel/theme.ts
  - src/features/panel/pages/**
  - src/features/panel/shared/**
  - src/features/panel/hooks/**
  - src/features/panel/styles/**
  - src/composition/entry.tsx
  - src/shared/EventStore.ts
verified: 82e3b07
status: current
---

# Panel de inspección

Panel superpuesto en la página que muestra los eventos capturados, el detalle de cada uno y los ajustes de captura. Es la única superficie visible del producto.

Los términos que se usan aquí (panel, vista, registro de eventos, anuncio de eventos, configuración, foco visible) están definidos en el [glosario](../../glossary.md); este documento no los vuelve a definir.

Casos de uso principales:

- Consultar la lista de eventos en tiempo real, agrupada en nativos y custom.
- Abrir el detalle de un evento y ver su objetivo, su payload y su camino de propagación.
- Resaltar en la página el elemento que originó el evento.

## Componentes (C4 nivel 3)

```mermaid
flowchart TB
    host["PanelHost<br/>contenedor y root Preact"]
    view["PanelView<br/>estado del registro y render por fotograma"]
    panel["Panel<br/>estado y composición"]
    nav["useNavigation<br/>vista, evento seleccionado y minimizado"]
    pos["usePanelPosition<br/>posición, arrastre y teclado"]
    cfg["carga de configuración<br/>enabledEvents, color y posición"]
    header["Header<br/>limpiar, pausa, minimizar, ajustes, inicio y cerrar"]
    list["EventList<br/>grupos native / custom"]
    scroll["ScrollList<br/>ventana virtual"]
    detail["EventDetail<br/>payload y camino"]
    settings["SettingsPanel<br/>búsqueda, árbol y color"]
    sel["useEventSelection<br/>selección y persistencia"]
    hl["highlightTarget<br/>resaltado del objetivo"]
    ann["useEventAnnouncement<br/>anuncio espaciado"]
    theme["theme.ts + styles/<br/>tokens y estilos"]

    host --> view --> panel
    panel --> nav
    panel --> pos
    panel --> cfg
    panel --> header
    panel --> list --> scroll
    panel --> detail
    panel --> settings --> sel
    panel --> ann
    detail --> hl
    panel --> theme
```

| Componente | Responsabilidad | Código |
|---|---|---|
| Host del panel | Crea `#event-inspector-container`, monta el root Preact y expone `unmount()` | `src/features/panel/PanelHost.tsx:61-76` |
| Vista del panel | Se suscribe al registro, coalesce las notificaciones por fotograma y marca `window.__eventInspectorPanelReady__` | `src/features/panel/PanelHost.tsx:27-59` |
| Panel | Compone cabecera y vista activa; carga la configuración y delega la posición | `src/features/panel/Panel.tsx:37` |
| Posición del panel | Hook con la posición base del panel, la posición ajustada a la vista abierta, el arrastre con ratón, el movimiento con teclado (flechas, 24 px por pulsación) y el mensaje de estado del movimiento | `src/features/panel/hooks/usePanelPosition.ts:108` |
| Navegación | Mantiene la vista activa (`list`, `detail`, `settings`), el evento seleccionado y el estado minimizado | `src/features/panel/hooks/useNavigation.ts:6` |
| Cabecera | Acciones: limpiar, pausar/reanudar, minimizar, ajustes, inicio y cerrar; todas miden lo mismo y el título es el asa del panel: se arrastra con él y se mueve con las flechas | `src/features/panel/shared/Header.tsx:123` |
| Lista de eventos | Dos grupos colapsables (native y custom) con desplazamiento; al abrir, native está plegado y custom desplegado (ver [Estados](states.md)) | `src/features/panel/pages/EventList/EventList.tsx:72` |
| Lista desplazable | Lista genérica que, si recibe `rowHeight`, renderiza solo las filas visibles; `getKey` permite mantener el nodo de cada fila cuando la ventana se desplaza | `src/features/panel/shared/ScrollList.tsx:19` |
| Altura de fila | Hook que mide el alto real de la primera fila renderizada y lo usa como paso de la ventana | `src/features/panel/hooks/useRowStride.ts:20` |
| Anclaje de scroll | Hook que mantiene la posición de la lista cuando entran filas nuevas por delante | `src/features/panel/hooks/useScrollAnchor.ts:31` |
| Ventana virtual | Calcula el rango de filas visibles a partir de la posición de scroll | `src/features/panel/hooks/useVirtualWindow.ts:24` |
| Detalle de evento | Datos del evento, payload formateado y camino de propagación | `src/features/panel/pages/EventDetail/EventDetail.tsx:23` |
| Panel de ajustes | Búsqueda, árbol de interfaces nativas y color de resaltado | `src/features/panel/SettingsPanel.tsx:27` |
| Selección de eventos | Mantiene el conjunto de eventos habilitados y lo persiste al cambiar | `src/features/panel/hooks/useEventSelection.ts:18` |
| Árbol de interfaces | Jerarquía de interfaces nativas con casilla de grupo en `headerControls` | `src/features/panel/pages/Settings/InterfaceTree.tsx:194`, `src/features/panel/pages/Settings/InterfaceTree.tsx:128-139` |
| Fila desplegable | Botón nativo único con `aria-expanded` y `aria-controls`; los controles anidados van en `headerControls` | `src/features/panel/shared/CollapsibleRow.tsx:19` |
| Anuncio de eventos | Hook que espacia los anuncios y formatea el texto de la región viva | `src/features/panel/hooks/useEventAnnouncement.ts:15`, `src/features/panel/shared/eventAnnouncement.ts:10` |
| Resaltado | Superpone una animación sobre el elemento objetivo | `src/features/panel/shared/highlightTarget.ts:13` |
| Tokens y estilos | Paleta, tipografías, tiempos y estilos por componente | `src/features/panel/theme.ts`, `src/features/panel/styles/**` |

## Depende de / lo usan

- Usa: el registro de eventos (`src/shared/EventStore.ts`), la configuración persistida (`src/features/configuration`) y el DOM de la página.
- Lo usan: el root de composición, que lo monta y lo desmonta (`src/composition/entry.tsx:32-57`), y el puente de captura, que aplica el filtro y la pausa (`src/features/capture/CaptureBridge.ts:38,58`).

## Rendimiento

- El panel se re-renderiza como máximo una vez por fotograma: `PanelView` se suscribe al registro y agrupa las notificaciones con `scheduleFrame` (`src/features/panel/PanelHost.tsx:34-40`, `src/features/panel/shared/frame.ts:8`). Si `requestAnimationFrame` no existe, la función recurre a `setTimeout(..., 0)` (`src/features/panel/shared/frame.ts:8-16`).
- La posición del panel no añade trabajo al hot path: se deriva en el render a partir de la base y del tamaño de la vista (`fitToViewport`, `src/features/panel/geometry.ts:33-52`), sin lecturas de layout ni efectos adicionales. Medido en Chromium real (200 eventos, 50 capturas, mediana de 3 repeticiones, métricas por CDP) contra la versión anterior al cambio: 50 lotes de mutación y 50-51 layouts en ambas, es decir un render y un layout por evento capturado; con 173,07 ms de tiempo de tarea frente a 209,97 ms, 14,95 ms de layout frente a 17,29 ms y 4,71 ms de recálculo de estilo frente a 6,38 ms.
- La lista de eventos está virtualizada: `ScrollList` solo renderiza las filas visibles cuando recibe `rowHeight` (`src/features/panel/shared/ScrollList.tsx:27-35`), y el alto real de la fila se mide sobre la primera fila renderizada (`src/features/panel/hooks/useRowStride.ts:27-37`). La lista usa `LAYOUT.eventRowHeight` (32 px) y `LAYOUT.groupScrollMaxHeight` (120 px) (`src/features/panel/pages/EventList/EventList.tsx:50-53`, `src/features/panel/styles/layout.ts`), con un sobredibujo por defecto de 6 filas (`src/features/panel/shared/ScrollList.tsx:16`).
- La lista no se mueve sola cuando entra un evento nuevo: mientras la lista está desplazada, el anclaje de scroll compensa las filas que se anteponen y la vista se queda donde estaba (`src/features/panel/hooks/useScrollAnchor.ts:44-56`). En la parte superior el comportamiento es el natural: cada evento nuevo aparece al principio.
- El anclaje de scroll del navegador está desactivado en la lista (`overflow-anchor: none`, `src/features/panel/styles/scrollStyles.ts:13`): si no, Chrome ajusta el desplazamiento por su cuenta cuando se re-renderizan las filas y la compensación propia se suma a la suya, con una deriva de unos 4 px por evento.
- Las filas visibles se reutilizan cuando la ventana se desplaza: la lista de eventos pasa `getKey` con el id del evento (`src/features/panel/pages/EventList/EventList.tsx:57`), de modo que Preact conserva la fila de cada evento y su memoización. Medido en Chromium real (200 eventos, 50 capturas, mediana de 3 repeticiones, tiempo de tarea por CDP): con la lista arriba del todo, 2,6 ms por captura con claves estables frente a 3,5 ms con claves por posición; con la lista desplazada, 2,3 ms frente a 2,9 ms. El tiempo de ejecución de JavaScript es el mismo en ambos casos (≈0,14 ms por captura): la diferencia está en el layout y el repintado, no en el script. En jsdom la comparación salía invertida (78 ms frente a 39 ms por 50 capturas) porque jsdom no tiene layout y penaliza el reposicionamiento de nodos, así que sus cifras no sirven para decidir esta cuestión.
- El árbol del camino de propagación no se virtualiza: sus filas tienen altura variable y `ScrollList` se usa sin `rowHeight`, de modo que se renderizan todas (`src/features/panel/pages/EventDetail/EventPath.tsx:41-47`).
- El anuncio al lector de pantalla está espaciado: como máximo uno cada 700 ms (`src/features/panel/hooks/useEventAnnouncement.ts:13`).
- El registro no recorta: `addEvent` antepone el registro sin ningún límite de tamaño (`src/shared/EventStore.ts:47-49`). Límite de retención: `TBD (owner: producto)`.

## Tamaño y posición

- El panel se ancla por su esquina superior izquierda (`left`/`top` en línea). La posición tiene dos partes: la **base** es la que eliges arrastrando el panel y la **posición** es la base corregida para que quepa (`src/features/panel/hooks/usePanelPosition.ts:140`).
- La corrección solo actúa cuando el panel no cabe: pegado al borde derecho se desplaza lo justo hacia la izquierda y, si tampoco cabe en vertical, hacia arriba; en cualquier otro sitio la posición es exactamente la base (`fitToViewport`, `src/features/panel/geometry.ts:33-52`). Hay **una sola base** para todas las vistas: no hay una posición recordada por vista, así que el panel no puede saltar a un sitio antiguo al abrir o cerrar el detalle (`src/features/panel/hooks/usePanelPosition.ts:122-140`).
- El ancho del host se limita a `min(400 px | 440 px, 100vw - 40 px)` y el alto máximo del panel a `min(600 px | 620 px, 100vh - 40 px)`, de modo que en una ventana pequeña el contenido se desplaza dentro del panel en vez de quedar cortado (`src/features/panel/styles/hostStyles.ts:13`, `src/features/panel/Panel.tsx:226`).
- El alto real del panel se mide con un `ResizeObserver` sobre el host (`src/features/panel/hooks/usePanelPosition.ts:55-91`): al crecer, cambiar de vista o redimensionar la ventana, la posición se ajusta hasta caber entero.

## Accesibilidad

- Cada fila desplegable es un `<button>` nativo con `aria-expanded` y `aria-controls`; el control anidado se renderiza en `headerControls` para que siga en el árbol de accesibilidad (`src/features/panel/shared/CollapsibleRow.tsx:46-51`).
- El checkbox de interfaz lleva `aria-label` con el nombre de la interfaz y marca `indeterminate` cuando la selección es parcial (`src/features/panel/pages/Settings/InterfaceTree.tsx:129-137`).
- El campo de búsqueda tiene `aria-label` (`src/features/panel/SettingsPanel.tsx:75`).
- El panel es una `region` con `aria-label="Event Inspector"` (`src/features/panel/Panel.tsx:193-194`) y contiene dos regiones vivas `aria-live="polite"`: una anuncia el último evento capturado (`src/features/panel/Panel.tsx:202-208`) y la otra el movimiento del panel, con `role="status"` (`src/features/panel/Panel.tsx:209-216`).
- Las reglas de foco se inyectan como hoja de estilos acotada al contenedor `#event-inspector-container`, porque los componentes aplican estilos en línea y no pueden declarar pseudo-clases (`src/features/panel/styles/focus.ts:14-28`). La misma hoja desactiva transiciones y animaciones bajo `prefers-reduced-motion` (`src/features/panel/styles/focus.ts:19-27`).
- Las listas usan `role="list"` y `role="listitem"` (`src/features/panel/shared/ScrollList.tsx:45,58`).
- El botón de volver es un `<button>` nativo con `aria-label="Back"` (`src/features/panel/shared/BackButton.tsx:23-30`).
- El resumen del evento en el detalle es un `<button>` nativo (antes era un `div` con `role="button"`), así que ya no necesita `tabIndex` ni manejador de teclado propio (`src/features/panel/pages/EventDetail/EventDetail.tsx:53-88`).

## Preguntas abiertas

- Límite de retención de eventos en el registro: el código no impone ninguno (`src/shared/EventStore.ts:47-49`). `TBD (owner: producto)`.
- Política de tamaño máximo de la lista virtualizada ante una captura masiva: el código solo define el sobredibujo y la altura de fila (`src/features/panel/shared/ScrollList.tsx:15`). `TBD (owner: producto)`.

## Ver también

- [Estados](states.md) · [Flujos](flows.md) · [Captura de eventos](../event-capture/README.md) · [Selección de eventos](../settings-selection/README.md) · [Glosario](../../glossary.md)
