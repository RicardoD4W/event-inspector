---
title: Captura de eventos — modelo de datos
owner: TBD
sources:
  - src/domain/entities/EventRecord.ts
  - src/infrastructure/store/StateStore.ts
  - src/infrastructure/css-selector/CssSelector.ts
  - src/presentation/ui/CaptureBridge.ts
verified: 035211c
status: current
---

# Modelo de datos

```mermaid
erDiagram
    APP_STATE ||--o{ EVENT_RECORD : contiene
    EVENT_RECORD }o--|| ELEMENT : "targetElement"
    PAGE_HOOK_MESSAGE ||--o{ ELEMENT_DESCRIPTOR : "targetPath"

    APP_STATE {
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

## Diccionario de datos

| Entidad.campo | Tipo | Significado | Valores válidos | Unidades / precisión | Quién lo escribe |
|---|---|---|---|---|---|
| `EventRecord.id` | `string` | Identificador único del evento capturado | `evt_<timestamp>_<aleatorio>` | — | `generateEventId` (`src/domain/entities/EventRecord.ts:30`) |
| `EventRecord.name` | `string` | Nombre del evento (`event.type`) | Cualquier nombre de evento DOM o de `CustomEvent` | — | `NativeEventCapture.handleNativeEvent` (`src/infrastructure/event-capture/NativeEventCapture.ts:63`), `toCustomEventRecord` (`src/presentation/ui/CaptureBridge.ts:138`) |
| `EventRecord.eventType` | `'native' \| 'custom'` | Origen del evento | `native`, `custom` | — | Ídem |
| `EventRecord.target` | `string` | Selector CSS del elemento que originó el evento | Salida de `formatSelector` | — | `getCssSelector` (`src/infrastructure/event-capture/NativeEventCapture.ts:65`), `CaptureBridge.ts:139` |
| `EventRecord.targetElement` | `Element` | Referencia viva al elemento; en eventos custom cae a `document.body` si no se resuelve | — | — | `CaptureBridge.resolveTargetElement` (`src/presentation/ui/CaptureBridge.ts:106`) |
| `EventRecord.timestamp` | `number` | Momento de la captura | — | epoch en milisegundos (`Date.now()`) | `NativeEventCapture.ts:67`, `CaptureBridge.ts:142` |
| `EventRecord.detail` | `unknown` | Carga útil del `CustomEvent`; solo en eventos custom | — | — | `page-hook.js:58` → `CaptureBridge.ts:141` |
| `EventRecord.bubbles` | `boolean` | Si el evento custom burbujea; solo en eventos custom | `true`, `false`, `undefined` | — | `page-hook.js:59` → `CaptureBridge.ts:144` |
| `EventRecord.composed` | `boolean` | Si el evento custom atraviesa shadow DOM; solo en eventos custom | `true`, `false`, `undefined` | — | `page-hook.js:60` → `CaptureBridge.ts:143` |
| `EventRecord.composedPath` | `Element[]` | Camino de composición (target → window) de los eventos nativos, sin el panel | — | — | `NativeEventCapture.ts:68` |
| `EventRecord.composedPathSelectors` | `string[]` | Camino como selectores CSS de los eventos custom | — | — | `CaptureBridge.ts:143` |
| `AppState.events` | `EventRecord[]` | Eventos capturados, **más reciente primero** | — | — | `EventStore.addEvent` (`src/infrastructure/store/StateStore.ts:48`) |
| `AppState.paused` | `boolean` | Pausa de la captura; no se persiste | `true`, `false` | — | `EventStore.togglePaused` (`src/infrastructure/store/StateStore.ts:67`) |
| `ElementDescriptor.tag` | `string` | Nombre de la etiqueta en minúsculas | — | — | `page-hook.describeElement` (`src/page-hook.js:77`) |
| `ElementDescriptor.id` | `string` | `id` del elemento | — | — | `page-hook.js:79` |
| `ElementDescriptor.classes` | `string[]` | Clases del elemento | — | — | `page-hook.js:94` |
| `ElementDescriptor.dataTestid` | `string` | Valor de `data-testid` | — | — | `page-hook.js:84` |
| `ElementDescriptor.dataTest` | `string` | Valor de `data-test` | — | — | `page-hook.js:87` |

## Prioridad del selector

`formatSelector` elige una sola forma, en este orden: `#id` → `[data-testid="…"]` → `[data-test="…"]` → `tag.clase1.clase2` (como máximo dos clases, y se descartan las que contengan `event-inspector`) → `tag` (`src/infrastructure/css-selector/CssSelector.ts:15-40`). Es el único dialecto de selectores del producto: lo usan la captura nativa y la captura custom.

## Retención

Los eventos viven solo en memoria: no hay persistencia ni caducidad (`src/infrastructure/store/StateStore.ts:48`). Se pierden al cerrar el panel (`src/presentation/entry/content-script.tsx:33`), al recargar la pestaña o al cerrar el navegador. El registro no tiene tope de tamaño.

## Importes (dinero)

No aplica: el producto no maneja cantidades monetarias.

> Inferido: el `targetElement` se mantiene como referencia viva para poder resaltar el elemento en la página; si el elemento se desconecta, el resaltado no hace nada (`src/presentation/ui/shared/highlightTarget.ts:14`).
