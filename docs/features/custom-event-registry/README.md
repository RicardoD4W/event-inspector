---
title: Registro de CustomEvents — propósito y componentes
owner: TBD
sources:
  - src/page-hook.js
  - src/background.ts
  - src/composition/entry.tsx
  - src/features/capture/CaptureBridge.ts
  - src/features/capture/index.ts
  - src/features/capture/NativeCapture.ts
  - src/features/selectors/CssSelector.ts
  - src/shared/EventRecord.ts
  - src/shared/EventStore.ts
  - src/features/panel/Panel.tsx
  - src/features/panel/pages/EventList/EventList.tsx
  - src/features/panel/pages/EventDetail/EventDetail.tsx
verified: 82e3b07
status: current
---

# Registro de CustomEvents

Registra los `CustomEvent` que dispara el JavaScript de una página y los muestra en el grupo «Custom» del panel. La detección ocurre en el contexto MAIN (donde vive el `dispatchEvent` original de la página) y el registro se escribe en el contexto del content script, que es donde está el panel.

El content script **nunca parchea `dispatchEvent`**: el único punto donde se parchea es el page hook, que corre en el contexto de la página (`src/page-hook.js:8`). El puente (`src/features/capture/CaptureBridge.ts`) solo recibe el mensaje que ese hook publica con `window.postMessage` y lo convierte en un registro del [registro de eventos](../../glossary.md).

El «registro» no es un almacén independiente: los eventos custom y los nativos conviven en la misma lista en memoria de `globalEventStore` y solo se distinguen por `EventRecord.eventType` (`src/features/panel/Panel.tsx:40-50`). Esta funcionalidad documenta el camino custom completo: del `dispatchEvent` parcheado hasta la fila del panel.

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

El grafo tiene dos fronteras explícitas: el hook publica con `postMessage` y el content script solo reacciona a ese mensaje. El content script no registra ningún `dispatchEvent` propio.

| Componente | Responsabilidad | Código |
|---|---|---|
| Inyección del page hook | Inyecta `page-hook.js` con `world: "MAIN"` una vez por pestaña, y `bootstrap.js` + `content-script.js` en el contexto aislado | `src/background.ts:15-38` (page hook en `:21-25`, content script en `:29-32`) |
| Page hook | Parchea `EventTarget.prototype.dispatchEvent`, filtra `CustomEvent`, convierte el camino del evento en descriptores serializables y los publica con `postMessage` | `src/page-hook.js:8-67` (descriptores en `:76-107`) |
| Puente de captura | Recibe el mensaje del hook, normaliza los descriptores, resuelve el elemento vivo y construye el `EventRecord` | `src/features/capture/CaptureBridge.ts:149-157` (`initCaptureBridge`), `:125-147` (`toCustomEventRecord`) |
| API pública de la feature de captura | Expone el puente al resto de la aplicación; solo la raíz de composición consume estos símbolos | `src/features/capture/index.ts:13-21` |
| Dialecto de selectores | Convierte cada descriptor en un selector CSS; es el único formateador del producto | `src/features/selectors/CssSelector.ts:15-40` |
| Registro de eventos | Almacén en memoria de los eventos y del flag de pausa; notifica a los suscriptores | `src/shared/EventStore.ts:22-73` (`globalEventStore` en `:75`) |
| Separación de grupos | Parte los registros en `native` y `custom` según `EventRecord.eventType` | `src/features/panel/Panel.tsx:40-50` |
| Lista del panel | Muestra los registros `custom` bajo la insignia «Custom», con su contador | `src/features/panel/pages/EventList/EventList.tsx:19-58` (grupo custom en `:88-95`) |
| Detalle del evento | Muestra `bubbles`, `composed`, `detail` y el camino compuesto | `src/features/panel/pages/EventDetail/EventDetail.tsx:99-122` (camino en `:127-133`) |

## Depende de / lo usan

- Usa: el DOM de la página (para `composedPath()` y para resolver el objetivo), `chrome.scripting.executeScript` y `window.postMessage`. `chrome.storage.local` solo guarda la configuración general; los eventos custom no se configuran.
- Lo usan: la vista de lista y la vista de detalle del panel (`src/features/panel/pages/EventList/EventList.tsx`, `src/features/panel/pages/EventDetail/EventDetail.tsx`).
- Lo usa: la raíz de composición, que inicializa el puente una vez por documento (`initHooks` → `initCaptureBridge`, `src/composition/entry.tsx:71-80`).
- No lo usan: la captura nativa, que es un camino independiente hasta el mismo registro (`src/features/capture/NativeCapture.ts`).

## Límites conocidos

- El filtro de `enabledEvents` no aplica a los eventos custom: `applyCaptureFilter` solo enlaza y retira escuchadores nativos (`src/features/capture/CaptureBridge.ts:38-41`, `src/features/capture/NativeCapture.ts:75-92`). Los `CustomEvent` se capturan siempre, sin lista blanca de nombres.
- Los eventos custom de un iframe no se capturan: el hook se inyecta solo en el frame principal (`src/background.ts:21-25`, sin `frameIds`).
- El objetivo se resuelve «a lo mejor»: si el selector no coincide o el elemento ya no está conectado, el registro usa `document.body` como `targetElement` (`src/features/capture/CaptureBridge.ts:106-123,133`).
- El puente permanece registrado cuando el panel está cerrado: `initCaptureBridge` se llama una vez por documento (`src/composition/entry.tsx:71-80`) y no se da de baja al cerrar el panel (`src/composition/entry.tsx:41-51`), de modo que los custom que sigan llegando se acumulan en el registro (`src/features/capture/CaptureBridge.ts:149-157` → `src/features/capture/NativeCapture.ts:120-122`).
- El mensaje del hook se acepta en el content script sin comprobar el origen (`src/features/capture/CaptureBridge.ts:150`); el hook, en cambio, sí exige `event.source === window` (`src/page-hook.js:70`).
- El grupo «Custom» no muestra un estado vacío: la lista solo monta la lista desplazable cuando hay eventos (`src/features/panel/pages/EventList/EventList.tsx:49-57`), así que su mensaje de vacío no llega a mostrarse.

## Ver también

- [Modelo de datos](data.md) · [Estados](states.md) · [Flujos](flows.md)
- Glosario: [registro de eventos](../../glossary.md), [grupo «Custom»](../../glossary.md), [page hook](../../glossary.md)
- ADR: [0001](../../adr/0001-injectar-el-page-hook-en-el-contexto-main.md) · [0002](../../adr/0002-un-solo-dialecto-de-selectores-css.md) · [0005](../../adr/0005-screaming-architecture-por-features.md)
- [Captura de eventos](../event-capture/README.md) — el camino nativo y el contexto compartido
