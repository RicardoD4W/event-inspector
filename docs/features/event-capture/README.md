---
title: Captura de eventos — propósito y componentes
owner: TBD
sources:
  - src/features/capture/NativeCapture.ts
  - src/page-hook.js
  - src/features/panel/CaptureBridge.ts
  - src/shared/EventStore.ts
verified: 93016bb
status: current
---

# Captura de eventos

Captura los eventos que dispara una página y los publica en el registro del panel. Dos caminos distintos alimentan el mismo registro: los eventos nativos del DOM, capturados en el contexto del content script, y los `CustomEvent` disparados por la página, detectados en el contexto MAIN.

Casos de uso principales:

- Ver en tiempo real qué eventos dispara una interacción concreta.
- Descubrir el nombre exacto de un evento custom y su `detail`.
- Localizar el elemento que originó el evento y resaltarlo en la página.

## Componentes (C4 nivel 3)

```mermaid
flowchart TB
    subgraph page["Contexto MAIN (página)"]
        hook["page-hook.js<br/>parchea dispatchEvent"]
    end
    subgraph content["Contexto aislado (content script)"]
        bridge["CaptureBridge<br/>normaliza el mensaje"]
        native["NativeEventCapture<br/>addEventListener por evento"]
        sel["formatSelector<br/>dialecto único"]
        store["globalEventStore<br/>eventos + pausa"]
    end
    page -->|"postMessage custom"| bridge
    bridge --> store
    native --> store
    native --> sel
    bridge --> sel
    bridge -->|"postMessage capture on/off"| hook
```

| Componente | Responsabilidad | Código |
|---|---|---|
| Page hook | Parchea `EventTarget.prototype.dispatchEvent`, filtra `CustomEvent`, convierte el camino del evento en descriptores y los publica con `postMessage` | `src/page-hook.js` |
| Puente de captura | Recibe el mensaje del hook, normaliza los descriptores, resuelve el elemento vivo y construye el `EventRecord` | `src/features/panel/CaptureBridge.ts` |
| Captura nativa | Escucha en `window` un evento por cada nombre habilitado y publica un `EventRecord` por evento | `src/features/capture/NativeCapture.ts` |
| Dialecto de selectores | Convierte un descriptor en un selector CSS; es el único formateador del producto | `src/features/selectors/CssSelector.ts` |
| Registro de eventos | Almacén en memoria de los eventos y del flag de pausa; notifica a los suscriptores | `src/shared/EventStore.ts` |

## Depende de / lo usan

- Usa: `chrome.storage.local` (para saber qué eventos están habilitados) y el DOM de la página.
- Lo usan: el panel de eventos (`src/features/panel/pages/EventList/EventList.tsx`) y la vista de detalle.

## Ver también

- [Modelo de datos](data.md) · [Estados](states.md) · [Flujos](flows.md) · ADRs: [0001](../../adr/0001-injectar-el-page-hook-en-el-contexto-main.md), [0002](../../adr/0002-un-solo-dialecto-de-selectores-css.md)
- [Registro de CustomEvents](../custom-event-registry/README.md) — el camino custom de la captura, en detalle
