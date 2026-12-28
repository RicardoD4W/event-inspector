---
title: Captura de eventos — modelo de datos
owner: TBD
sources:
  - src/shared/EventRecord.ts
  - src/shared/EventStore.ts
  - src/features/capture/NativeCapture.ts
  - src/features/capture/CaptureBridge.ts
  - src/features/selectors/CssSelector.ts
  - src/page-hook.js
verified: 82e3b07
status: current
---

# Modelo de datos

```mermaid
erDiagram
    EVENT_STORE ||--o{ EVENT_RECORD : contiene
    EVENT_RECORD }o--|| ELEMENT : "targetElement"
    PAGE_HOOK_MESSAGE ||--o{ ELEMENT_DESCRIPTOR : "targetPath"

    EVENT_STORE {
        EventRecord_array events "más reciente primero"
        boolean paused
    }
    EVENT_RECORD {
        string id PK
        string name
        string eventType "native | custom"
        string target "selector CSS"
        Element targetElement
        number timestamp "epoch ms"
        unknown detail "solo custom"
        boolean bubbles "solo custom"
        boolean composed "solo custom"
        Element_array composedPath "solo native"
        string_array composedPathSelectors "solo custom"
    }
    ELEMENT_DESCRIPTOR {
        string tag
        string id
        string_array classes
        string dataTestid
        string dataTest
    }
```

El registro de eventos ([glosario](../../glossary.md)) es el único dueño de los eventos capturados y del flag de pausa: la captura nativa y la captura custom publican ahí y no guardan copias propias (`src/shared/EventStore.ts:1-5`, `src/features/capture/NativeCapture.ts:40-71`).

## Diccionario de datos

| Entidad.campo | Tipo | Significado | Valores válidos | Unidades / precisión | Quién lo escribe |
|---|---|---|---|---|---|
| `EventRecord.id` | `string` | Identificador único del evento capturado | `evt_<epoch ms>_<aleatorio base36>` | — | `generateEventId` (`src/shared/EventRecord.ts:30-32`) |
| `EventRecord.name` | `string` | Nombre del evento (`event.type`) | Cualquier nombre de evento DOM o de `CustomEvent` | — | `handleNativeEvent` (`src/features/capture/NativeCapture.ts:63`), `toCustomEventRecord` (`src/features/capture/CaptureBridge.ts:137`) |
| `EventRecord.eventType` | `'native' \| 'custom'` | Origen del evento | `native`, `custom` | — | `src/features/capture/NativeCapture.ts:64`, `src/features/capture/CaptureBridge.ts:138` |
| `EventRecord.target` | `string` | Selector CSS del elemento que originó el evento | Salida de `formatSelector` | — | `getCssSelector` (`src/features/capture/NativeCapture.ts:65`), `src/features/capture/CaptureBridge.ts:139` |
| `EventRecord.targetElement` | `Element` | Referencia viva al elemento; en eventos custom cae a `document.body` si no se resuelve | — | — | `src/features/capture/NativeCapture.ts:66`, `resolveTargetElement` (`src/features/capture/CaptureBridge.ts:106-123`) y `src/features/capture/CaptureBridge.ts:133` |
| `EventRecord.timestamp` | `number` | Momento de la captura | — | epoch en milisegundos (`Date.now()`) | `src/features/capture/NativeCapture.ts:67`, `src/features/capture/CaptureBridge.ts:141` |
| `EventRecord.detail` | `unknown` | Carga útil del `CustomEvent`; solo en eventos custom | — | — | `src/page-hook.js:58` → `src/features/capture/CaptureBridge.ts:142` |
| `EventRecord.bubbles` | `boolean` | Si el evento custom burbujea; solo en eventos custom | `true`, `false`, `undefined` | — | `src/page-hook.js:59` → `src/features/capture/CaptureBridge.ts:145` |
| `EventRecord.composed` | `boolean` | Si el evento custom atraviesa shadow DOM; solo en eventos custom | `true`, `false`, `undefined` | — | `src/page-hook.js:60` → `src/features/capture/CaptureBridge.ts:144` |
| `EventRecord.composedPath` | `Element[]` | [Camino compuesto](../../glossary.md) (target → window) de los eventos nativos, sin los elementos del panel | — | — | `src/features/capture/NativeCapture.ts:55-59, 68` |
| `EventRecord.composedPathSelectors` | `string[]` | Camino como selectores CSS de los eventos custom | — | — | `src/features/capture/CaptureBridge.ts:130-132, 143` |
| `AppState.events` | `EventRecord[]` | Eventos capturados, **más reciente primero** | — | — | `EventStore.addEvent` (`src/shared/EventStore.ts:47-49`) |
| `AppState.paused` | `boolean` | [Pausa](../../glossary.md) de la captura; no se persiste | `true`, `false` | — | `EventStore.togglePaused` (`src/shared/EventStore.ts:67-71`) |
| `ElementDescriptor.tag` | `string` | Nombre de la etiqueta en minúsculas | — | — | `describeElement` (`src/page-hook.js:76-77`) |
| `ElementDescriptor.id` | `string` | `id` del elemento | — | — | `src/page-hook.js:79-81` |
| `ElementDescriptor.classes` | `string[]` | Clases del elemento | — | — | `src/page-hook.js:94-104` |
| `ElementDescriptor.dataTestid` | `string` | Valor de `data-testid` | — | — | `src/page-hook.js:84-87` |
| `ElementDescriptor.dataTest` | `string` | Valor de `data-test` | — | — | `src/page-hook.js:88-91` |

Los tres últimos campos del `EventRecord` (`detail`, `bubbles`, `composed`) y `composedPathSelectors` solo existen en los registros de tipo `custom`; los eventos nativos solo llevan `composedPath` (`src/shared/EventRecord.ts:15-19`).

## Prioridad del selector

`formatSelector` elige una sola forma, en este orden: `#id` → `[data-testid="…"]` → `[data-test="…"]` → `tag.clase1.clase2` (como máximo dos clases, y se descartan las que contengan `event-inspector`) → `tag` (`src/features/selectors/CssSelector.ts:15-40`). Es el único dialecto de selectores del producto: lo usan la captura nativa (`getCssSelector`, `src/features/selectors/CssSelector.ts:45-53`) y la captura custom (`src/features/capture/CaptureBridge.ts:130-132`).

> Inferred: en el camino custom el primer selector del camino es el que se guarda como `target` (`src/features/capture/CaptureBridge.ts:139`); el orden del camino es el que entrega `composedPath()` o el recorrido manual del page hook (`src/page-hook.js:12-32`), es decir, del origen hacia la raíz.

## Retención

Los eventos viven solo en memoria: no hay persistencia ni caducidad (`src/shared/EventStore.ts:47-57`). Se pierden al cerrar el panel (`src/composition/entry.tsx:44`), al recargar la pestaña o al cerrar el navegador. El registro no tiene tope de tamaño: `addEvent` antepone cada evento sin truncar la lista (`src/shared/EventStore.ts:47-49`) y el panel solo virtualiza el renderizado (`src/features/panel/shared/ScrollList.tsx:39`).

> Inferred: el `targetElement` se mantiene como referencia viva para poder resaltar el elemento en la página; si el elemento se desconecta, el resaltado no hace nada (`src/features/panel/shared/highlightTarget.ts:15`).

## Importes (dinero)

No aplica: el producto no maneja cantidades monetarias.
