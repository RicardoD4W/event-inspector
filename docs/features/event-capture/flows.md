---
title: Captura de eventos — flujos
owner: TBD
sources:
  - src/features/capture/NativeCapture.ts
  - src/features/capture/CaptureBridge.ts
  - src/features/capture/index.ts
  - src/page-hook.js
  - src/shared/EventStore.ts
  - src/composition/entry.tsx
  - src/background.ts
  - src/features/panel/hooks/useEventSelection.ts
  - src/features/configuration/ConfigStore.ts
  - manifest.json
verified: 82e3b07
status: current
---

# Flujos

## Captura de un evento nativo

```mermaid
sequenceDiagram
    autonumber
    actor U as Usuario
    participant W as Página (window)
    participant C as NativeEventCapture
    participant S as globalEventStore
    participant P as Panel Preact

    U->>W: interactúa con la página
    W->>C: evento DOM (listener por nombre habilitado)
    C->>S: isPaused?
    alt pausado
        C-->>C: descarta el evento
    else capturando
        C->>C: composedPath() y objetivo
        C->>C: descarta el camino dentro del panel
        C->>C: getCssSelector(objetivo)
        C->>S: addEvent(EventRecord)
        S-->>P: notifica a los suscriptores
        P-->>U: muestra el evento en la lista
    end
```

El filtrado por nombre de evento ocurre al enlazar los escuchadores: `startCapture` añade un `addEventListener` por cada nombre habilitado y retira los que ya no estén seleccionados (`src/features/capture/NativeCapture.ts:75-92`). La lista de nombres sale de la configuración persistida (`src/features/capture/CaptureBridge.ts:43-50`).

El evento se descarta entero si su camino compuesto contiene algún elemento del panel (`src/features/capture/NativeCapture.ts:48-53`); en caso contrario, el camino compuesto se guarda sin los elementos del panel (`src/features/capture/NativeCapture.ts:55-59, 68`).

## Captura de un evento custom

```mermaid
sequenceDiagram
    autonumber
    actor U as Usuario
    participant Page as Página (contexto MAIN)
    participant Hook as page-hook
    participant Bridge as CaptureBridge
    participant S as globalEventStore

    U->>Page: la página dispara un CustomEvent
    Page->>Hook: dispatchEvent parcheado
    Hook->>Hook: comprueba isCapturing y que sea CustomEvent
    Hook->>Hook: composedPath() o recorrido manual (máx. 10 niveles, cruza shadow host)
    Hook->>Hook: convierte cada nodo en descriptor
    Hook->>Bridge: postMessage(__EVENT_INSPECTOR_CUSTOM_EVENT__)
    Bridge->>Bridge: normaliza descriptores y genera selectores
    Bridge->>Bridge: resuelve el elemento con querySelector
    alt no se resuelve
        Bridge->>Bridge: usa document.body como objetivo
    end
    Bridge->>S: addEvent(EventRecord custom)
```

Detalles de implementación relevantes:

- El hook se instala una sola vez por documento gracias a la bandera `window.__eventInspectorPageHook__` (`src/page-hook.js:2-3`).
- El `dispatchEvent` parcheado devuelve siempre el resultado original, así que el comportamiento de la página no cambia (`src/page-hook.js:9`, `src/page-hook.js:66`).
- Los descriptores, no los selectores, cruzan la frontera entre contextos: el selector se reconstruye en el content script con el dialecto único (`src/page-hook.js:34-40`, `src/features/capture/CaptureBridge.ts:129-132`).
- El `detail` del evento cruza tal cual, sin validación ni copia profunda (`src/page-hook.js:58`).
- Al resolver el objetivo se saltan las etiquetas `window` y `document`, marcadas como de solo visualización (`src/features/capture/CaptureBridge.ts:36, 110`).
- Este camino no aplica el filtro de eventos habilitados: el hook publica cualquier `CustomEvent` mientras `isCapturing` sea verdadero (`src/page-hook.js:11`).

## Pausar y reanudar la captura

```mermaid
sequenceDiagram
    autonumber
    actor U as Usuario
    participant Panel as Panel (botón de pausa)
    participant Bridge as CaptureBridge
    participant S as globalEventStore
    participant Hook as page-hook

    U->>Panel: pulsa pausa
    Panel->>Bridge: toggleCaptureState()
    Bridge->>S: togglePaused()
    S-->>Panel: nuevo valor de paused
    Bridge->>Hook: postMessage(__EVENT_INSPECTOR_SET_CAPTURE__, enabled)
    Hook->>Hook: isCapturing = enabled
    Note over S,Hook: los eventos nativos se descartan por el flag del store<br/>y los custom por el flag del hook
```

Los dos caminos se pausan por mecanismos distintos: los nativos consultan `store.isPaused()` en cada evento (`src/features/capture/NativeCapture.ts:41`), y los custom dependen del mensaje al hook (`src/page-hook.js:69-73`). La pausa no se persiste y se reinicia al cerrar el panel (`src/composition/entry.tsx:45`).

## Apertura del panel desde el icono

```mermaid
sequenceDiagram
    autonumber
    actor U as Usuario
    participant SW as Service worker
    participant Page as Página
    participant CS as Content script
    participant Config as ConfigStore

    U->>SW: clic en el icono
    SW->>Page: executeScript page-hook.js (world: MAIN)
    SW->>Page: executeScript bootstrap.js + content-script.js
    SW->>CS: tabs.sendMessage({action: "toggle"})
    alt el content script todavía no está listo
        SW->>SW: espera 500 ms y reintenta
        SW->>CS: tabs.sendMessage({action: "toggle"})
    end
    CS->>Config: loadConfig()
    Config-->>CS: enabledEvents
    CS->>CS: applyCaptureFilter(enabledEvents) y startCapture
    CS->>CS: mountPanel() y render del panel
```

Si la inyección falla (pestaña sin permisos, URL no inyectable), el service worker registra el error (`src/background.ts:35-37`) y reintenta a los 500 ms (`src/background.ts:62-71`). No hay reintentos más allá de ese segundo intento.

El content script no está declarado en el manifiesto: solo se inyecta desde el service worker, y el conjunto `pageHookInjectedTabs` evita inyectarlo dos veces en la misma pestaña (`src/background.ts:10, 16, 34`).

## Cambio de la selección de eventos

```mermaid
sequenceDiagram
    autonumber
    actor U as Usuario
    participant Panel as Panel (Settings)
    participant Config as ConfigStore
    participant CS as Content script
    participant C as NativeEventCapture

    U->>Panel: marca o desmarca un evento
    Panel->>Config: saveEnabledEvents()
    Config->>Config: chrome.storage.local.set()
    Config-->>CS: chrome.storage.onChanged
    CS->>CS: applyCaptureFilter(config.enabledEvents)
    CS->>C: startCapture(enabledEvents)
    C->>C: retira los escuchadores no seleccionados y añade los nuevos
```

El cambio solo se aplica si hay un panel activo (`src/composition/entry.tsx:82-85`); con el panel cerrado, la nueva selección se tendrá en cuenta al volver a abrirlo (`src/composition/entry.tsx:54`).

## Navegación de la página

Al navegar, la pestaña se elimina del conjunto de pestañas inyectadas (`src/background.ts:46-50`). Los guiones no se reinyectan automáticamente —el manifiesto no declara `content_scripts`— así que el siguiente clic en el icono vuelve a inyectarlos en el documento nuevo. El guardián `window.__eventInspectorHooksReady__` (`src/composition/entry.tsx:71-78`) solo evita que el puente de captura se registre dos veces dentro de la misma página; en la nueva página vuelve a estar a `false`.
