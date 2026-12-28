---
title: Captura de eventos — estados
owner: TBD
sources:
  - src/composition/entry.tsx
  - src/features/capture/index.ts
  - src/features/capture/CaptureBridge.ts
  - src/features/capture/NativeCapture.ts
  - src/shared/EventStore.ts
  - src/page-hook.js
  - src/background.ts
verified: 82e3b07
status: current
---

# Estados

## Ciclo de vida de la captura

La captura no tiene una entidad con campo de estado propio: su estado es el conjunto de banderas repartidas entre el registro (`AppState.paused`), la página (`window.__eventInspectorActive__`, `window.__eventInspectorHooksReady__`, `window.__eventInspectorPageHook__`), el page hook (`isCapturing`) y el service worker (`pageHookInjectedTabs`). El diagrama es la reconstrucción de esas banderas.

El registro de eventos es el único dueño de los eventos capturados y del flag de pausa (`src/shared/EventStore.ts:1-5`); la captura nativa publica ahí y no mantiene su propia copia (`src/features/capture/NativeCapture.ts:40-71`).

```mermaid
stateDiagram-v2
    [*] --> Inactivo
    Inactivo --> Inyectado: clic en el icono
    Inyectado --> Inactivo: toggle con panel ya montado
    Inyectado --> Capturando: panel creado
    Capturando --> EnPausa: toggle de pausa
    EnPausa --> Capturando: toggle de pausa
    Capturando --> Inactivo: cierre del panel
    EnPausa --> Inactivo: cierre del panel
    Inyectado --> Inactivo: pestaña cerrada o navegada
    Capturando --> Inactivo: pestaña cerrada o navegada
    Inactivo --> [*]
```

| Desde | Hasta | Disparador | Guarda | Código |
|---|---|---|---|---|
| Inactivo | Inyectado | Clic en el icono de la extensión | La pestaña no está en `pageHookInjectedTabs` | `injectScripts` (`src/background.ts:15-38, 52-61`) |
| Inyectado | Capturando | Llega el mensaje `toggle` y no hay panel activo | — | `togglePanel` → `createPanel` (`src/composition/entry.tsx:32-57, 59-69`) |
| Inyectado | Inactivo | Llega `toggle` con panel ya montado | Existe `#event-inspector-container` en el DOM | `src/composition/entry.tsx:62-65` |
| Capturando | EnPausa | Botón de pausa | `AppState.paused = true` | `toggleCaptureState` (`src/features/capture/CaptureBridge.ts:56-65`) → `toggleCapture` (`src/features/capture/NativeCapture.ts:104-106`) |
| EnPausa | Capturando | Botón de pausa | `AppState.paused = false` | Ídem |
| Capturando / EnPausa | Inactivo | Cierre del panel (`×`) | Se vacía el registro y se reanuda la pausa | `handleClose` (`src/composition/entry.tsx:41-52`) |
| Inyectado / Capturando | Inactivo | Pestaña cerrada o navegación (`status === "loading"`) | Se borra la pestaña del conjunto inyectado | `src/background.ts:42-50` |

## Ciclo del flag de pausa

El flag vive en el registro (`src/shared/EventStore.ts:59-71`) y no se persiste: se reinicia a `false` al cerrar el panel (`src/composition/entry.tsx:45`).

```mermaid
stateDiagram-v2
    [*] --> Activa
    Activa --> EnPausa: toggleCaptureState()
    EnPausa --> Activa: toggleCaptureState()
    EnPausa --> Activa: cierre del panel (setPaused(false))
```

| Desde | Hasta | Disparador | Guard | Código |
|---|---|---|---|---|
| Activa | EnPausa | Botón de pausa del panel | — | `Panel.tsx:93` → `toggleCaptureState` (`src/features/capture/CaptureBridge.ts:56-65`) |
| EnPausa | Activa | Botón de pausa del panel | — | Ídem |
| EnPausa | Activa | Cierre del panel (`×`) | — | `handleClose` (`src/composition/entry.tsx:45`) |

Los dos caminos de captura se pausan por mecanismos distintos: el nativo mira el flag del registro en cada evento (`src/features/capture/NativeCapture.ts:41`) y el custom depende del mensaje al hook (`src/page-hook.js:69-73`).

## Estados de disponibilidad (banderas en `window`)

| Bandera | Significado | Se activa en |
|---|---|---|
| `window.__eventInspectorHooksReady__` | El content script ya inicializó el puente de captura | `initHooks` (`src/composition/entry.tsx:71-78`) |
| `window.__eventInspectorActive__` | Hay un panel montado y activo | `setPanelActive(true)` (`src/composition/entry.tsx:26-28, 56`); se pone a `false` en `src/composition/entry.tsx:47, 64` |
| `window.__eventInspectorCaptureReady__` | La captura nativa está armada con los eventos habilitados | `applyCaptureFilter` (`src/features/capture/CaptureBridge.ts:38-41`) |
| `window.__eventInspectorPanelReady__` | El panel Preact se ha suscrito al registro | `PanelView` (`src/features/panel/PanelHost.tsx:43`) |
| `window.__eventInspectorPageHook__` | El page hook ya está instalado en el contexto MAIN | `src/page-hook.js:2-3` |

Estas banderas son el contrato que usan las pruebas de bundle para esperar a que el sistema esté listo (`scripts/test-bundle.mjs:176-177`).

## Hallazgos

- **El estado de pausa no se propaga al page hook si el panel se cierra**: el cierre reinicia la pausa a `false` en el registro (`src/composition/entry.tsx:45`) y llama a `stopCapture()` (`src/composition/entry.tsx:48`), que solo retira los escuchadores nativos. La bandera `isCapturing` del hook mantiene el valor anterior hasta que se envíe un nuevo `__EVENT_INSPECTOR_SET_CAPTURE__` (`src/page-hook.js:69-73`), de modo que el hook puede seguir publicando eventos custom en el registro aunque no haya panel. Ninguna prueba cubre ese caso.
- **El toggle con panel montado no vacía el registro**: `togglePanel` (`src/composition/entry.tsx:62-65`) quita el contenedor y detiene los escuchadores nativos, pero no llama a `clearEvents()` ni a `setPaused(false)`: los eventos ya capturados siguen en el registro y reaparecen al volver a abrir el panel.
- **El conjunto `pageHookInjectedTabs` vive en memoria del service worker**: cuando Chrome descarga el service worker, el conjunto se pierde y la siguiente inyección repite el `executeScript`. Esto es seguro porque el page hook es idempotente (`src/page-hook.js:2`), pero significa que la reinyección no está garantizada hasta el siguiente clic en el icono.
- **No hay estado de «capturando pero sin eventos habilitados»**: si la selección queda vacía, `startCapture` no registra ningún escuchador y el panel queda vacío sin avisar (`src/features/capture/NativeCapture.ts:75-92`). El camino custom no se ve afectado: sigue capturando.
- **El filtro por nombre de evento solo gobierna el camino nativo**: el page hook captura cualquier `CustomEvent` de la página (`src/page-hook.js:11`), con independencia de la lista de eventos habilitados.
- **`__eventInspectorCaptureReady__` solo se pone a `true`**: nada la vuelve a `false`, ni siquiera `stopCapture()` (`src/features/capture/CaptureBridge.ts:38-41`, `src/features/capture/NativeCapture.ts:94-102`).
- **La raíz del panel no se reinicia al cerrar el panel**: `setPanelRoot` se llama al crear el panel (`src/composition/entry.tsx:39`) y `handleClose` no lo revierte, así que el filtro que descarta los eventos del panel queda inerte hasta la siguiente creación de panel (`src/features/capture/NativeCapture.ts:48-53`).
