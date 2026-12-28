---
title: Captura de eventos — propósito y componentes
owner: TBD
sources:
  - src/features/capture/index.ts
  - src/features/capture/NativeCapture.ts
  - src/features/capture/CaptureBridge.ts
  - src/page-hook.js
  - src/shared/EventRecord.ts
  - src/shared/EventStore.ts
  - src/features/selectors/CssSelector.ts
  - src/composition/entry.tsx
  - src/background.ts
verified: 82e3b07
status: current
---

# Captura de eventos

Captura los eventos que dispara una página y los publica en el [registro de eventos](../../glossary.md). Dos caminos distintos alimentan el mismo registro: los [eventos nativos](../../glossary.md) del DOM, capturados en el contexto del content script, y los [eventos custom](../../glossary.md) disparados por la página, detectados en el contexto MAIN.

Casos de uso principales:

- Ver en tiempo real qué eventos dispara una interacción concreta.
- Descubrir el nombre exacto de un evento custom y su `detail`.
- Localizar el elemento que originó el evento y resaltarlo en la página.

## Componentes (C4 nivel 3)

```mermaid
flowchart TB
    subgraph sw["Service worker"]
        bg["background.ts<br/>inyecta los guiones"]
    end
    subgraph main["Contexto MAIN (página)"]
        hook["page-hook.js<br/>parchea dispatchEvent"]
    end
    subgraph content["Contexto aislado (content script)"]
        cs["entry.tsx<br/>raíz de composición"]
        bridge["CaptureBridge<br/>normaliza el mensaje"]
        native["NativeEventCapture<br/>addEventListener por evento"]
        sel["formatSelector<br/>dialecto único"]
        store["globalEventStore<br/>eventos + pausa"]
        panel["Panel Preact"]
    end
    cfg["ConfigStore<br/>enabledEvents"]
    bg -->|"executeScript world: MAIN"| hook
    bg -->|"executeScript content-script.js"| cs
    cs --> bridge
    cs --> native
    cfg -->|"enabledEvents"| native
    hook -->|"postMessage custom"| bridge
    bridge --> sel
    bridge --> store
    native --> sel
    native --> store
    store --> panel
    bridge -->|"postMessage capture on/off"| hook
```

| Componente | Responsabilidad | Código |
|---|---|---|
| Inyección de los guiones | Inyecta `page-hook.js` con `world: "MAIN"` y después `bootstrap.js` + `content-script.js`; recuerda la pestaña en `pageHookInjectedTabs` | `src/background.ts:15-38` |
| Raíz de composición | Único punto que conoce todas las piezas: crea el panel, fija la raíz del panel, resuelve los eventos habilitados y reaplica el filtro cuando cambia la configuración | `src/composition/entry.tsx` |
| Page hook | Parchea `EventTarget.prototype.dispatchEvent`, filtra `CustomEvent`, convierte el camino del evento en descriptores y los publica con `postMessage` | `src/page-hook.js:8-67` |
| Puente de captura | Recibe el mensaje del hook, normaliza los descriptores, resuelve el elemento vivo y construye el `EventRecord` | `src/features/capture/CaptureBridge.ts:149-157` |
| Captura nativa | Escucha en `window` un evento por cada nombre habilitado y publica un `EventRecord` por evento | `src/features/capture/NativeCapture.ts:33-124` |
| Filtro de captura | Traduce la lista de [eventos habilitados](../../glossary.md) en escuchadores y publica la bandera `__eventInspectorCaptureReady__` | `src/features/capture/CaptureBridge.ts:38-50` |
| Dialecto de selectores | Convierte un descriptor en un selector CSS; es el único formateador del producto | `src/features/selectors/CssSelector.ts:15-53` |
| Registro de eventos | Almacén en memoria de los eventos y del flag de pausa; notifica a los suscriptores | `src/shared/EventStore.ts:22-73` |

## El filtro de captura es por nombre de evento

La captura nativa no filtra por categoría: enlaza un `addEventListener` por cada **nombre de evento** de la lista de eventos habilitados.

- `resolveEnabledEvents` (`src/features/capture/CaptureBridge.ts:43-50`) carga la configuración y devuelve `config.enabledEvents`; si la lectura falla, devuelve `DEFAULT_CONFIG.enabledEvents`.
- `applyCaptureFilter` (`src/features/capture/CaptureBridge.ts:38-41`) pasa esa lista a `startCapture`, que retira los escuchadores de los nombres que ya no están seleccionados y añade los nuevos (`src/features/capture/NativeCapture.ts:75-92`), y activa la bandera `__eventInspectorCaptureReady__`.
- El filtro se aplica al crear el panel (`src/composition/entry.tsx:54`) y cada vez que cambia la configuración persistida, siempre que haya un panel activo (`src/composition/entry.tsx:82-85`).

> Inferred: el filtro por nombre de evento no restringe el camino custom: el page hook solo comprueba que el evento sea un `CustomEvent` y que `isCapturing` sea verdadero (`src/page-hook.js:11`), así que todo `CustomEvent` de la página llega al registro aunque su nombre no esté en `enabledEvents`.

## Los eventos del panel no se capturan

La captura nativa conoce la raíz del panel (`setPanelRoot`, `src/features/capture/NativeCapture.ts:108-110`), que la raíz de composición fija con el contenedor del panel (`src/composition/entry.tsx:39`). Si el camino compuesto del evento contiene algún elemento de esa raíz, el evento se descarta entero (`src/features/capture/NativeCapture.ts:48-53`); en caso contrario, el camino compuesto se guarda sin los elementos del panel (`src/features/capture/NativeCapture.ts:55-59`).

## Depende de / lo usan

- Usa: `chrome.storage.local` (para saber qué eventos están habilitados), el DOM de la página y el dialecto de selectores.
- Lo usan: el panel de eventos (`src/features/panel/pages/EventList/EventList.tsx`) y la vista de detalle (`src/features/panel/pages/EventDetail/EventDetail.tsx`).

## Ver también

- [Modelo de datos](data.md) · [Estados](states.md) · [Flujos](flows.md) · [Glosario](../../glossary.md) · ADRs: [0001](../../adr/0001-injectar-el-page-hook-en-el-contexto-main.md), [0002](../../adr/0002-un-solo-dialecto-de-selectores-css.md), [0005](../../adr/0005-screaming-architecture-por-features.md)
- [Registro de CustomEvents](../custom-event-registry/README.md) — el camino custom de la captura, en detalle
