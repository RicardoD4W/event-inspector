---
title: Registro de CustomEvents — estados
owner: TBD
sources:
  - src/page-hook.js
  - src/background.ts
  - src/presentation/ui/CaptureBridge.ts
  - src/presentation/ui/Panel.tsx
  - src/infrastructure/event-capture/NativeEventCapture.ts
verified: 93016bb
status: current
---

# Estados

La captura custom no tiene una entidad con campo de estado propio: su estado son banderas repartidas entre la página (`window.__eventInspectorPageHook__` y la variable local `isCapturing` del hook), el registro (`AppState.paused`) y el service worker (`pageHookInjectedTabs`). El diagrama es la reconstrucción de esas banderas.

```mermaid
stateDiagram-v2
    [*] --> HookAusente
    HookAusente --> HookInstalado: clic en el icono
    HookInstalado --> HookCapturando: el panel abre y llega SET_CAPTURE
    HookCapturando --> HookEnPausa: toggle de pausa
    HookEnPausa --> HookCapturando: toggle de pausa
    HookCapturando --> HookAusente: cierre del panel
    HookEnPausa --> HookAusente: cierre del panel
    HookInstalado --> HookAusente: pestaña cerrada o navegada
```

| Desde | Hasta | Disparador | Guarda | Código |
|---|---|---|---|---|
| HookAusente | HookInstalado | Clic en el icono de la extensión | La pestaña no está en `pageHookInjectedTabs` | `injectScripts` (`src/background.ts:13-33`) |
| HookInstalado | HookCapturando | El panel se monta y se envía `__EVENT_INSPECTOR_SET_CAPTURE__` con `enabled: true` | — | `toggleCaptureState` (`src/presentation/ui/CaptureBridge.ts:56-64`) → `src/page-hook.js:70-74` |
| HookCapturando | HookEnPausa | Botón de pausa del panel | `AppState.paused = true` | `toggleCaptureState` (`src/presentation/ui/CaptureBridge.ts:56-64`) |
| HookEnPausa | HookCapturando | Botón de pausa del panel | `AppState.paused = false` | Ídem |
| HookCapturando / HookEnPausa | HookAusente | Cierre del panel (`×`) | Se vacía el registro y se reanuda la pausa | `handleClose` (`src/presentation/entry/content-script.tsx:30-40`) |
| HookInstalado | HookAusente | Pestaña cerrada o navegación (`status === "loading"`) | Se borra la pestaña del conjunto inyectado | `src/background.ts:42-50` |

## Banderas que sostienen el estado

| Bandera | Ámbito | Significado | Se activa en |
|---|---|---|---|
| `window.__eventInspectorPageHook__` | Página (MAIN) | El hook ya está instalado; evita reinyectarlo | `src/page-hook.js:2-3` |
| `isCapturing` | Página (MAIN), variable del hook | El hook publica o descarta los `CustomEvent` | `src/page-hook.js:5,11,70-74` |
| `pageHookInjectedTabs` | Service worker | Pestañas ya inyectadas | `src/background.ts:10,34` |
| `AppState.paused` | Content script | Pausa del registro; solo la consultan los eventos nativos | `src/infrastructure/store/StateStore.ts:59-69` |

## Hallazgos

- **La pausa de los eventos custom depende de un mensaje asíncrono**: el hook solo conoce `isCapturing`, que se actualiza con el `postMessage` `__EVENT_INSPECTOR_SET_CAPTURE__`. `addEventRecord` no consulta `AppState.paused` (`src/infrastructure/event-capture/NativeEventCapture.ts:120-122,174`), de modo que un custom que ya está en vuelo puede registrarse tras pulsar pausa. Ninguna prueba cubre esta ventana.
- **El cierre del panel no desactiva el hook**: al cerrar se reinicia la pausa a `false` y se llama a `stopCapture()`, que solo retira los escuchadores nativos (`src/presentation/entry/content-script.tsx:33-37`). La bandera `isCapturing` del hook conserva su valor, así que el hook puede seguir publicando custom sin panel abierto. Sin cobertura de prueba.
- **El filtro de `enabledEvents` no actúa sobre los custom**: la lista de eventos habilitados solo enlaza y retira escuchadores nativos (`src/infrastructure/event-capture/NativeEventCapture.ts:75-95`); no existe forma de desactivar o filtrar por nombre los `CustomEvent`.
- **El grupo «Custom» arranca colapsado**: `nativeCollapsed` y `customCollapsed` se inicializan en `true` (`src/presentation/ui/Panel.tsx:39-40`), lo que contradice la nota del `AGENTS.md` del proyecto («Custom section is expanded by default in the panel»). La contradicción no está resuelta en el código: `TBD (owner: TBD)`.
- **El conjunto `pageHookInjectedTabs` vive en memoria del service worker**: si Chrome descarga el worker, el conjunto se pierde y la siguiente inyección repite el `executeScript`. Es seguro porque el hook es idempotente (`src/page-hook.js:2`), pero la reinyección no está garantizada hasta el siguiente clic en el icono.
