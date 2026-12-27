---
title: Registro de CustomEvents — propósito y componentes
owner: TBD
sources:
  - src/page-hook.js
  - src/background.ts
  - src/presentation/ui/CaptureBridge.ts
  - src/infrastructure/css-selector/CssSelector.ts
  - src/infrastructure/store/StateStore.ts
  - src/domain/entities/EventRecord.ts
  - src/presentation/ui/pages/EventList/EventList.tsx
  - src/presentation/ui/pages/EventDetail/EventDetail.tsx
verified: 990e6ef
status: current
---

# Registro de CustomEvents

Registra los `CustomEvent` que dispara el JavaScript de una página y los muestra en el grupo «Custom» del panel. La detección ocurre en el contexto MAIN (donde vive el `dispatchEvent` original de la página) y el registro se escribe en el contexto del content script, que es donde está el panel.

El «registro» no es un almacén independiente: los eventos custom y los nativos conviven en la misma lista en memoria de `globalEventStore` y solo se distinguen por `EventRecord.eventType` (`src/presentation/ui/Panel.tsx:38-39`). Esta funcionalidad documenta el camino custom completo: del `dispatchEvent` parcheado hasta la fila del panel.

Casos de uso principales:

- Ver qué `CustomEvent` dispara una interacción concreta y con qué `detail`.
- Localizar el elemento que originó el evento (o el `target` que el panel muestra).
- Comprobar si un evento custom sube por el árbol (`bubbles`) y si atraviesa shadow roots (`composed`).

## Componentes (C4 nivel 3)

```mermaid
flowchart TB
    subgraph sw["Service worker"]
        bg["background.ts<br/>inyecta page-hook en MAIN"]
    end
    subgraph main["Contexto MAIN (página)"]
        hook["page-hook.js<br/>parchea dispatchEvent"]
    end
    subgraph content["Contexto aislado (content script)"]
        bridge["CaptureBridge<br/>normaliza el mensaje"]
        sel["formatSelector<br/>dialecto único"]
        store["globalEventStore<br/>eventos + pausa"]
        list["EventList<br/>grupo Custom"]
        detail["EventDetail<br/>detail, bubbles, composed"]
    end
    bg -->|"executeScript world: MAIN"| hook
    hook -->|"postMessage __EVENT_INSPECTOR_CUSTOM_EVENT__"| bridge
    bridge --> sel
    bridge --> store
    store --> list
    list --> detail
    bridge -->|"postMessage __EVENT_INSPECTOR_SET_CAPTURE__"| hook
```

| Componente | Responsabilidad | Código |
|---|---|---|
| Inyección del page hook | Inyecta `page-hook.js` con `world: "MAIN"` una vez por pestaña y lo reinjecta tras una navegación | `src/background.ts:13-34` |
| Page hook | Parchea `EventTarget.prototype.dispatchEvent`, filtra `CustomEvent`, convierte el camino del evento en descriptores serializables y los publica con `postMessage` | `src/page-hook.js:8-66` |
| Puente de captura | Recibe el mensaje del hook, normaliza los descriptores, resuelve el elemento vivo y construye el `EventRecord` | `src/presentation/ui/CaptureBridge.ts:106-157` |
| Dialecto de selectores | Convierte cada descriptor en un selector CSS; es el único formateador del producto | `src/infrastructure/css-selector/CssSelector.ts:15-33` |
| Registro de eventos | Almacén en memoria de los eventos y del flag de pausa; notifica a los suscriptores | `src/infrastructure/store/StateStore.ts:26-57` |
| Lista del panel | Separa los registros `custom` de los `native` y los muestra bajo la insignia «Custom» | `src/presentation/ui/Panel.tsx:38-39`, `src/presentation/ui/pages/EventList/EventList.tsx:33-38,84-90` |
| Detalle del evento | Muestra `detail`, `bubbles`, `composed` y el camino compuesto | `src/presentation/ui/pages/EventDetail/EventDetail.tsx:24`, filas propias del custom en `:85-106` |

## Depende de / lo usan

- Usa: el DOM de la página (para `composedPath()` y para resolver el objetivo), `chrome.scripting.executeScript` y `chrome.storage.local` (solo para la configuración general; los eventos custom no se configuran).
- Lo usan: la vista de lista y la vista de detalle del panel (`src/presentation/ui/pages/EventList/EventList.tsx`, `src/presentation/ui/pages/EventDetail/EventDetail.tsx`).
- No lo usan: la captura nativa, que es un camino independiente hasta el mismo registro (`src/infrastructure/event-capture/NativeEventCapture.ts`).

## Límites conocidos

- El filtro de `enabledEvents` no aplica a los eventos custom: el filtro solo enlaza y retira escuchadores nativos (`src/infrastructure/event-capture/NativeEventCapture.ts:75-95`). Los `CustomEvent` se capturan siempre, sin lista blanca de nombres.
- Los eventos custom de un iframe no se capturan: el hook solo se inyecta en el frame principal.
- El objetivo se resuelve «a lo mejor»: si el selector no coincide o el elemento ya no está conectado, el registro usa `document.body` como `targetElement` (`src/presentation/ui/CaptureBridge.ts:106-118,133`).

## Ver también

- [Modelo de datos](data.md) · [Estados](states.md) · [Flujos](flows.md) · ADR: [0001](../../adr/0001-injectar-el-page-hook-en-el-contexto-main.md)
- [Captura de eventos](../event-capture/README.md) — el camino nativo y el contexto compartido
