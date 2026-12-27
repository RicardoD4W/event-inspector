---
title: Registro de CustomEvents — flujos
owner: TBD
sources:
  - src/page-hook.js
  - src/background.ts
  - src/presentation/ui/CaptureBridge.ts
  - src/presentation/entry/content-script.tsx
  - src/presentation/ui/pages/EventDetail/EventDetail.tsx
verified: 990e6ef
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
    participant P as Panel React

    U->>Page: la página dispara un CustomEvent
    Page->>Hook: dispatchEvent parcheado
    Hook->>Hook: comprueba isCapturing y event instanceof CustomEvent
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

- El hook se instala una sola vez por documento gracias a `window.__eventInspectorPageHook__` (`src/page-hook.js:2-3`).
- El `dispatchEvent` parcheado devuelve siempre el resultado original, así que el comportamiento de la página no cambia (`src/page-hook.js:9,66`).
- Los descriptores, no los selectores, cruzan la frontera entre contextos; el selector se reconstruye en el content script con el dialecto único (`src/page-hook.js:34-40`, `src/presentation/ui/CaptureBridge.ts:129-132`).
- El `detail` cruza tal cual, sin validación ni copia profunda (`src/page-hook.js:58`).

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
    SW->>CS: tabs.sendMessage({action: "toggle"})
    alt el content script todavía no está listo
        SW->>SW: espera 500 ms y reintenta
        SW->>CS: tabs.sendMessage({action: "toggle"})
    end
    CS->>CS: initCaptureBridge() y montaje del panel
```

Si la inyección falla (pestaña sin permisos, URL no inyectable), el service worker registra el error y reintenta a los 500 ms (`src/background.ts:35-37,62-71`). No hay reintentos más allá de ese segundo intento.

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

Los dos caminos se pausan por mecanismos distintos: los nativos consultan `store.isPaused()` en cada evento (`src/infrastructure/event-capture/NativeEventCapture.ts:41`) y los custom dependen del mensaje al hook (`src/page-hook.js:70-74`). La pausa no se persiste y se reinicia al cerrar el panel (`src/presentation/entry/content-script.tsx:34`).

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

El resumen del evento (nombre, tipo e insignia) es un `<button>` nativo: al pulsarlo se resalta el objetivo (`src/presentation/ui/pages/EventDetail/EventDetail.tsx:48-72`). Antes era un `div` con `role="button"` y su propio manejador de teclado; el cambio es equivalente en comportamiento y accesible por teclado sin código extra.

`formatDetail` reintenta interpretar como JSON las cadenas que lo parecen y, ante estructuras circulares, cae a `String(detail)` (`src/presentation/ui/pages/EventDetail/formatDetail.ts:6-25`).

## Navegación de la página

Al navegar, la pestaña se elimina del conjunto de pestañas inyectadas (`src/background.ts:46-50`). Los guiones no se reinyectan automáticamente: el siguiente clic en el icono vuelve a inyectarlos. El content script vuelve a inicializarse en la nueva página gracias al guardián `window.__eventInspectorHooksReady__` (`src/presentation/entry/content-script.tsx:60-67`), pero el page hook del frame principal solo vuelve a estar disponible tras esa reinyección.

## Fallos y degradaciones

| Fallo | Comportamiento observado | Código |
|---|---|---|
| El selector del descriptor no coincide con ningún elemento | El registro usa `document.body` como `targetElement` y conserva el selector como `target` | `src/presentation/ui/CaptureBridge.ts:133` |
| El elemento se desconecta entre la captura y la visualización | `highlightTarget` abandona si el elemento no está conectado o no tiene tamaño | `src/presentation/ui/shared/highlightTarget.ts:14,21` |
| `detail` con referencias circulares | `formatDetail` cae a `String(detail)` | `src/presentation/ui/pages/EventDetail/formatDetail.ts:6-25` |
| `detail` no es clonable por `postMessage` | > Inferido: la llamada a `postMessage` lanzaría dentro del `dispatchEvent` parcheado, lo que alteraría el comportamiento de la página. Sin cobertura de prueba ni documentación: `TBD (owner: TBD)` | `src/page-hook.js:53-63` |
| Evento custom dentro de un iframe | No se captura: el hook solo se inyecta en el frame principal | `src/background.ts:21-25` |
