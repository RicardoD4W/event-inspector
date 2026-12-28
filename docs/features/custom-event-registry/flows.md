---
title: Registro de CustomEvents — flujos
owner: TBD
sources:
  - src/page-hook.js
  - src/background.ts
  - src/composition/entry.tsx
  - src/features/capture/CaptureBridge.ts
  - src/features/capture/NativeCapture.ts
  - src/features/panel/Panel.tsx
  - src/features/panel/pages/EventList/EventList.tsx
  - src/features/panel/pages/EventDetail/EventDetail.tsx
verified: 82e3b07
status: current
---

# Flujos

## Captura de un `CustomEvent`

```mermaid
sequenceDiagram
    autonumber
    actor U as Usuario
    participant Page as Página (contexto MAIN)
    participant Hook as page-hook
    participant Bridge as CaptureBridge
    participant Sel as formatSelector
    participant S as globalEventStore
    participant P as Panel Preact

    U->>Page: la página dispara un CustomEvent
    Page->>Hook: dispatchEvent parcheado
    Hook->>Hook: llama al dispatchEvent original y comprueba isCapturing y event instanceof CustomEvent
    Hook->>Hook: composedPath() o recorrido manual (máx. 10 niveles, cruza shadow host)
    Hook->>Hook: convierte cada nodo en descriptor
    Hook->>Bridge: postMessage(__EVENT_INSPECTOR_CUSTOM_EVENT__)
    Bridge->>Bridge: normaliza descriptores y descarta window/document
    Bridge->>Sel: formatSelector(descriptor) por descriptor
    Bridge->>Bridge: querySelector y comprobación isConnected
    alt el objetivo no se resuelve
        Bridge->>Bridge: usa document.body como targetElement
    end
    Bridge->>S: addEvent(EventRecord custom)
    S-->>P: notifica a los suscriptores
    P-->>U: fila en el grupo Custom
```

Detalles de implementación relevantes:

- El parcheo ocurre **solo** en el contexto MAIN (`src/page-hook.js:8`). El content script nunca parchea `dispatchEvent`: se limita a escuchar el mensaje que publica el hook (`src/features/capture/CaptureBridge.ts:149-157`).
- El `dispatchEvent` parcheado llama primero al original y devuelve siempre su resultado, así que el comportamiento de la página no cambia (`src/page-hook.js:9,66`).
- El hook se instala una sola vez por documento gracias a `window.__eventInspectorPageHook__` (`src/page-hook.js:2-3`).
- Los descriptores, no los selectores, cruzan la frontera entre contextos; el selector se reconstruye en el content script con el dialecto único (`src/page-hook.js:34-51`, `src/features/capture/CaptureBridge.ts:129-133`).
- El `detail` cruza tal cual, sin validación ni copia profunda (`src/page-hook.js:58`).
- El registro se añade con `addEventRecord` (`src/features/capture/NativeCapture.ts:120-122`), que lo inserta al principio de la lista del registro (`src/shared/EventStore.ts:47-49`); el panel lo recibe por suscripción y repinta (`src/features/panel/PanelHost.tsx:34-40`).

## Inyección del hook en el contexto MAIN

```mermaid
sequenceDiagram
    autonumber
    actor U as Usuario
    participant SW as Service worker
    participant Page as Página
    participant CS as Content script

    U->>SW: clic en el icono
    SW->>SW: ¿la pestaña está en pageHookInjectedTabs?
    SW->>Page: executeScript page-hook.js (world: MAIN)
    Page->>Page: instala el parche de dispatchEvent
    SW->>Page: executeScript bootstrap.js + content-script.js
    SW->>SW: pageHookInjectedTabs.add(tabId)
    SW->>CS: tabs.sendMessage({action: "toggle"})
    alt el content script todavía no está listo
        SW->>SW: espera 500 ms y reintenta
        SW->>CS: tabs.sendMessage({action: "toggle"})
    end
    CS->>CS: initCaptureBridge() y montaje del panel
```

El reintento solo repite el mensaje `toggle`: `injectScripts` no vuelve a inyectar si la pestaña ya está en el conjunto, y el hook es idempotente si lo hace (`src/background.ts:15-16,52-71`). Si la inyección falla (pestaña sin permisos, URL no inyectable), el service worker registra el error y reintenta a los 500 ms (`src/background.ts:35-37,62-71`). No hay reintentos más allá de ese segundo intento.

El content script registra el puente una vez por documento, protegido por el guardián `window.__eventInspectorHooksReady__` (`src/composition/entry.tsx:71-80`).

## Pausar y reanudar la captura custom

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
    Note over S,Hook: los eventos custom se descartan en el hook;<br/>el flag paused del store solo para los nativos
```

Los dos caminos se pausan por mecanismos distintos: los nativos consultan `store.isPaused()` en cada evento (`src/features/capture/NativeCapture.ts:41`) y los custom dependen del mensaje al hook (`src/page-hook.js:69-74`). `toggleCaptureState` calcula el valor que se envía al hook a partir de la pausa del registro (`toggleCapture` devuelve `!store.togglePaused()`, `src/features/capture/NativeCapture.ts:104-106`). La pausa no se persiste y se reinicia al cerrar el panel con la `×` (`src/composition/entry.tsx:45`).

## Consulta del detalle de un evento custom

```mermaid
sequenceDiagram
    autonumber
    actor U as Usuario
    participant List as EventList (grupo Custom)
    participant Detail as EventDetail
    participant Format as formatDetail

    U->>List: pulsa la fila del evento
    List->>Detail: abre el detalle con el EventRecord
    Detail->>Detail: muestra name, target y timestamp
    Detail->>Detail: muestra Bubbles y Composed (solo custom)
    alt detail !== undefined
        Detail->>Format: formatDetail(detail)
        Format-->>Detail: JSON re-indentado o String(detail)
        Detail-->>U: payload en un bloque pre
    end
    Detail->>Detail: muestra ComposedPathTree con composedPathSelectors
```

El resumen del evento (nombre, tipo e insignia) es un `<button>` nativo: al pulsarlo se resalta el objetivo (`src/features/panel/pages/EventDetail/EventDetail.tsx:53-63`). Antes era un `div` con `role="button"` y su propio manejador de teclado; el cambio es equivalente en comportamiento y accesible por teclado sin código extra.

`formatDetail` reintenta interpretar como JSON las cadenas que lo parecen y, ante estructuras circulares, cae a `String(detail)` (`src/features/panel/pages/EventDetail/formatDetail.ts:6-25`).

El árbol del camino usa `composedPathSelectors` cuando hay selectores y, si no, cae a `DomTree` con `composedPath` (`src/features/panel/pages/EventDetail/EventDetail.tsx:127-133`); en el camino custom `composedPath` no se rellena, así que el árbol queda vacío en ese caso.

## Navegación de la página

Al navegar, la pestaña se elimina del conjunto de pestañas inyectadas (`src/background.ts:46-49`). El manifiesto no declara `content_scripts` (`manifest.json`), así que ni el page hook ni el content script se reinyectan solos: hasta el siguiente clic en el icono la extensión no hace nada en la página nueva. El guardián `window.__eventInspectorHooksReady__` (`src/composition/entry.tsx:71-80`) solo evita una doble inicialización dentro del mismo documento; no es un mecanismo de reinyección.

## Fallos y degradaciones

| Fallo | Comportamiento observado | Código |
|---|---|---|
| El selector del descriptor no coincide con ningún elemento | El registro usa `document.body` como `targetElement` y conserva el selector como `target` | `src/features/capture/CaptureBridge.ts:133` |
| El elemento se desconecta entre la captura y la visualización | `highlightTarget` abandona si el elemento no está conectado o no tiene tamaño | `src/features/panel/shared/highlightTarget.ts:14,21` |
| `detail` con referencias circulares | `formatDetail` cae a `String(detail)` | `src/features/panel/pages/EventDetail/formatDetail.ts:6-25` |
| `detail` no es clonable por `postMessage` | > Inferido: la llamada a `postMessage` lanzaría dentro del `dispatchEvent` parcheado, lo que alteraría el comportamiento de la página. Sin cobertura de prueba ni documentación: `TBD (owner: TBD)` | `src/page-hook.js:53-63` |
| Evento custom dentro de un iframe | No se captura: el hook solo se inyecta en el frame principal | `src/background.ts:21-25` |
| La pestaña no admite inyección | El service worker registra el error y reintenta una sola vez a los 500 ms | `src/background.ts:35-37,62-71` |
