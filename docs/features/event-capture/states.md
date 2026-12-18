---
title: Captura de eventos — estados
owner: TBD
sources:
  - src/presentation/entry/content-script.tsx
  - src/presentation/ui/CaptureBridge.ts
  - src/infrastructure/event-capture/NativeEventCapture.ts
  - src/page-hook.js
  - src/background.ts
verified: 035211c
status: current
---

# Estados

## Ciclo de vida de la captura

La captura no tiene una entidad con campo de estado propio: su estado es el conjunto de banderas repartidas entre el registro (`AppState.paused`), la página (`window.__eventInspectorActive__`, `window.__eventInspectorHooksReady__`, `window.__eventInspectorPageHook__`) y el service worker (`pageHookInjectedTabs`). El diagrama es la reconstrucción de esas banderas.

```mermaid
stateDiagram-v2
    [*] --> Inactivo
    Inactivo --> Inyectado: clic en el icono
    Inyectado --> Inactivo: toggle sin panel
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
| Inactivo | Inyectado | Clic en el icono de la extensión | La pestaña no está en `pageHookInjectedTabs` | `src/background.ts:52-58` |
| Inyectado | Capturando | Llega el mensaje `toggle` y no hay panel activo | — | `togglePanel` → `createPanel` (`src/presentation/entry/content-script.tsx:48-58`) |
| Inyectado | Inactivo | Llega `toggle` con panel ya montado | Existe `#event-inspector-container` en el DOM | `src/presentation/entry/content-script.tsx:51-54` |
| Capturando | EnPausa | Botón de pausa | `AppState.paused = true` | `toggleCaptureState` (`src/presentation/ui/CaptureBridge.ts:56`) |
| EnPausa | Capturando | Botón de pausa | `AppState.paused = false` | Ídem |
| Capturando / EnPausa | Inactivo | Cierre del panel (`×`) | Se vacía el registro y se reanuda la pausa | `handleClose` (`src/presentation/entry/content-script.tsx:30-40`) |
| Inyectado / Capturando | Inactivo | Pestaña cerrada o navegación (`status === "loading"`) | Se borra la pestaña del conjunto inyectado | `src/background.ts:42-50` |

## Estados de disponibilidad (banderas en `window`)

| Bandera | Significado | Se activa en |
|---|---|---|
| `window.__eventInspectorHooksReady__` | El content script ya inicializó el puente de captura | `initHooks` (`src/presentation/entry/content-script.tsx:60-67`) |
| `window.__eventInspectorActive__` | Hay un panel montado y activo | `setPanelActive(true)` (`src/presentation/entry/content-script.tsx:45`) |
| `window.__eventInspectorCaptureReady__` | La captura nativa está armada con los eventos habilitados | `applyCaptureFilter` (`src/presentation/ui/CaptureBridge.ts:38-41`) |
| `window.__eventInspectorPanelReady__` | El panel React se ha suscrito al registro | `PanelView` (`src/presentation/ui/PanelHost.tsx:26-30`) |
| `window.__eventInspectorPageHook__` | El page hook ya está instalado en el contexto MAIN | `src/page-hook.js:2-3` |

Estas banderas son el contrato que usan las pruebas de bundle para esperar a que el sistema esté listo (`scripts/test-bundle.mjs`).

## Hallazgos

- **El estado de pausa no se propaga al page hook si el panel se cierra**: el cierre reinicia la pausa a `false` en el registro (`src/presentation/entry/content-script.tsx:34`) y llama a `stopCapture()` (`:37`), que solo retira los escuchadores nativos. La bandera `isCapturing` del hook mantiene el valor anterior hasta que se envíe un nuevo `__EVENT_INSPECTOR_SET_CAPTURE__`, de modo que el hook puede seguir publicando eventos custom mientras no hay panel. Ninguna prueba cubre ese caso.
- **El conjunto `pageHookInjectedTabs` vive en memoria del service worker**: cuando Chrome descarga el service worker, el conjunto se pierde y la siguiente inyección repite el `executeScript`. Esto es seguro porque el page hook es idempotente (`src/page-hook.js:2`), pero significa que la reinyección no está garantizada hasta el siguiente clic en el icono.
- **No hay estado de «capturando pero sin eventos habilitados»**: si la selección queda vacía, `startCapture` no registra ningún escuchador y el panel queda vacío sin avisar (`src/infrastructure/event-capture/NativeEventCapture.ts:75-92`).
