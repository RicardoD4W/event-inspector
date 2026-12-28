---
title: Registro de CustomEvents — estados
owner: TBD
sources:
  - src/page-hook.js
  - src/background.ts
  - src/composition/entry.tsx
  - src/features/capture/CaptureBridge.ts
  - src/features/capture/NativeCapture.ts
  - src/features/panel/Panel.tsx
  - src/features/panel/pages/EventList/EventList.tsx
verified: 82e3b07
status: current
---

# Estados

La captura custom no tiene una entidad con campo de estado propio: su estado son banderas repartidas entre la página (`window.__eventInspectorPageHook__` y la variable local `isCapturing` del hook), el registro (`AppState.paused`) y el service worker (`pageHookInjectedTabs`). El diagrama es la reconstrucción de esas banderas.

## Estado del hook de captura

```mermaid
stateDiagram-v2
    [*] --> HookAusente
    HookAusente --> HookInstalado: clic en el icono
    HookInstalado --> HookCapturando: el hook nace capturando
    HookCapturando --> HookEnPausa: SET_CAPTURE con enabled false
    HookEnPausa --> HookCapturando: SET_CAPTURE con enabled true
    HookCapturando --> HookAusente: pestaña cerrada o navegada
    HookEnPausa --> HookAusente: pestaña cerrada o navegada
```

| Desde | Hasta | Disparador | Guarda | Código |
|---|---|---|---|---|
| HookAusente | HookInstalado | Clic en el icono de la extensión | La pestaña no está en `pageHookInjectedTabs` | `injectScripts` (`src/background.ts:15-38`) |
| HookInstalado | HookCapturando | Inmediatamente al instalarse: `isCapturing` vale `true` desde el principio | — | `src/page-hook.js:5` |
| HookCapturando | HookEnPausa | Botón de pausa del panel → `__EVENT_INSPECTOR_SET_CAPTURE__` con `enabled: false` | `AppState.paused = true` | `toggleCaptureState` (`src/features/capture/CaptureBridge.ts:56-64`) → `src/page-hook.js:69-74` |
| HookEnPausa | HookCapturando | Botón de pausa del panel → `__EVENT_INSPECTOR_SET_CAPTURE__` con `enabled: true` | `AppState.paused = false` | Ídem |
| HookCapturando / HookEnPausa | HookAusente | Pestaña cerrada o navegación (`status === "loading"`) | Se borra la pestaña del conjunto inyectado; el hook muere con el documento | `src/background.ts:42-49` |

## Estado del grupo «Custom» del panel

```mermaid
stateDiagram-v2
    [*] --> Expandido
    Expandido --> Colapsado: se pulsa la cabecera del grupo
    Colapsado --> Expandido: se pulsa la cabecera del grupo
```

| Desde | Hasta | Disparador | Guarda | Código |
|---|---|---|---|---|
| — | Expandido | Estado inicial del panel | `customCollapsed = false` | `useState(false)` (`src/features/panel/Panel.tsx:55`) |
| Expandido | Colapsado | Clic en la cabecera del grupo «Custom» | — | `handleToggleCustom` (`src/features/panel/Panel.tsx:139-141`), `CollapsibleRow` con `expanded={!collapsed}` (`src/features/panel/pages/EventList/EventList.tsx:31-33`) |
| Colapsado | Expandido | Clic en la cabecera del grupo «Custom» | — | Ídem |

## Banderas que sostienen el estado

| Bandera | Ámbito | Significado | Se activa en |
|---|---|---|---|
| `window.__eventInspectorPageHook__` | Página (MAIN) | El hook ya está instalado; evita reinyectarlo | `src/page-hook.js:2-3` |
| `isCapturing` | Página (MAIN), variable del hook | El hook publica o descarta los `CustomEvent` | `src/page-hook.js:5,11,72` |
| `pageHookInjectedTabs` | Service worker | Pestañas ya inyectadas | `src/background.ts:10,34,43,48` |
| `AppState.paused` | Content script | Pausa del registro; la consulta solo la hace la captura nativa | `src/shared/EventStore.ts:59-70` |
| `customCollapsed` | Panel (UI) | Si el grupo «Custom» está plegado | `src/features/panel/Panel.tsx:55,139-141` |

## Hallazgos

- **La pausa de los eventos custom depende de un mensaje asíncrono**: el hook solo conoce `isCapturing`, que se actualiza con el `postMessage` `__EVENT_INSPECTOR_SET_CAPTURE__`. `addEventRecord` no consulta `AppState.paused` (`src/features/capture/NativeCapture.ts:120-122`), de modo que un custom que ya está en vuelo puede registrarse tras pulsar pausa. Ninguna prueba cubre esta ventana.
- **El cierre del panel no desactiva el hook**: al cerrar se reinicia la pausa a `false` y se llama a `stopCapture()`, que solo retira los escuchadores nativos (`src/composition/entry.tsx:41-51`). La bandera `isCapturing` del hook conserva su valor, así que el hook puede seguir publicando custom sin panel abierto, y el puente sigue registrado. Sin cobertura de prueba.
- **El filtro de `enabledEvents` no actúa sobre los custom**: la lista de eventos habilitados solo enlaza y retira escuchadores nativos (`src/features/capture/NativeCapture.ts:75-92`); no existe forma de desactivar o filtrar por nombre los `CustomEvent`.
- **El grupo «Custom» arranca expandido**: `customCollapsed` se inicializa en `false` (`src/features/panel/Panel.tsx:55`), de modo que el grupo aparece desplegado, igual que el grupo «Native», que arranca plegado (`nativeCollapsed = true`, `src/features/panel/Panel.tsx:54`). *Corrección:* la versión anterior de este documento afirmaba que el grupo arrancaba colapsado y lo señalaba como una contradicción con la guía del proyecto; el código actual y la guía coinciden en que «Custom section is expanded by default in the panel», así que la contradicción queda resuelta y desaparece la pregunta abierta asociada.
- **El conjunto `pageHookInjectedTabs` vive en memoria del service worker**: si Chrome descarga el worker, el conjunto se pierde y la siguiente inyección repite el `executeScript`. Es seguro porque el hook es idempotente (`src/page-hook.js:2`), pero la reinyección no está garantizada hasta el siguiente clic en el icono.
