---
title: Registro de CustomEvents — modelo de datos
owner: TBD
sources:
  - src/shared/EventRecord.ts
  - src/shared/EventStore.ts
  - src/page-hook.js
  - src/features/selectors/CssSelector.ts
  - src/features/capture/CaptureBridge.ts
  - src/features/capture/NativeCapture.ts
verified: 82e3b07
status: current
---

# Modelo de datos

El camino custom no tiene un modelo propio: produce registros `EventRecord` idénticos en forma a los nativos y se distingue solo por `eventType = "custom"`. Los datos que lo hacen propio son el descriptor que cruza la frontera entre contextos y el `detail` que viaja sin transformar.

La entidad `EventRecord` y el [registro de eventos](../../glossary.md) están definidos en `src/shared/EventRecord.ts` y `src/shared/EventStore.ts` y son compartidos con la captura nativa; el detalle campo a campo está en [Captura de eventos — modelo de datos](../event-capture/data.md). Aquí se documenta qué escribe el camino custom y qué deja sin rellenar.

```mermaid
erDiagram
    APP_STATE ||--o{ EVENT_RECORD : contiene
    EVENT_RECORD }o--|| ELEMENT : "targetElement"
    PAGE_HOOK_MESSAGE ||--o{ ELEMENT_DESCRIPTOR : "targetPath"

    APP_STATE {
        list events
        boolean paused
    }
    EVENT_RECORD {
        string id PK
        string name
        string eventType "native | custom"
        string target "selector CSS"
        Element targetElement
        number timestamp "epoch ms"
        unknown detail "opcional, solo custom"
        boolean bubbles "opcional, solo custom"
        boolean composed "opcional, solo custom"
        Element_array composedPath "opcional, solo native"
        string_array composedPathSelectors "opcional, solo custom"
    }
    PAGE_HOOK_MESSAGE {
        string eventType
        unknown targetPath
        unknown detail
        boolean bubbles
        boolean composed
    }
    ELEMENT_DESCRIPTOR {
        string tag
        string id
        string_array classes
        string dataTestid
        string dataTest
    }
```

`PAGE_HOOK_MESSAGE` es la forma del mensaje que cruza la frontera entre contextos (`src/features/capture/CaptureBridge.ts:24-30`); la página lo publica y el content script lo consume. `composedPath` queda sin rellenar en el camino custom: el camino compuesto se expresa en `composedPathSelectors`.

## Diccionario de datos

| Entidad.campo | Tipo | Significado | Valores válidos | Unidades / precisión | Lo escribe |
|---|---|---|---|---|---|
| `EventRecord.id` | `string` | Identificador del registro | `evt_<epoch ms>_<7 caracteres base36>` | — | `generateEventId` (`src/shared/EventRecord.ts:30-32`), invocado en `toCustomEventRecord` (`src/features/capture/CaptureBridge.ts:136`) |
| `EventRecord.name` | `string` | Tipo del evento custom (`event.type`) | cualquier nombre, no está en el catálogo | — | `toCustomEventRecord` (`src/features/capture/CaptureBridge.ts:137`), con el valor que publica la página (`src/page-hook.js:56`) |
| `EventRecord.eventType` | `'native' \| 'custom'` | Discriminante que separa los grupos del panel | `custom` en este camino | — | `toCustomEventRecord` (`src/features/capture/CaptureBridge.ts:138`) |
| `EventRecord.target` | `string` | Selector CSS del primer descriptor (origen del evento) | salida del dialecto único; `body` si no hay selectores | — | `toCustomEventRecord` (`src/features/capture/CaptureBridge.ts:139`) |
| `EventRecord.targetElement` | `Element` | Referencia viva al elemento resuelto | `Element` conectado, o `document.body` como reserva | — | `resolveTargetElement` (`src/features/capture/CaptureBridge.ts:106-123`), reserva en `:133` |
| `EventRecord.timestamp` | `number` | Momento de la captura | epoch en ms | milisegundos (`Date.now()`) | `toCustomEventRecord` (`src/features/capture/CaptureBridge.ts:141`) |
| `EventRecord.detail` | `unknown` (opcional) | Payload del `CustomEvent` sin transformar ni validar | cualquiera que la página adjunte; `undefined` si el evento no lleva `detail` | — | La página (`src/page-hook.js:58`); se copia en `src/features/capture/CaptureBridge.ts:142` |
| `EventRecord.bubbles` | `boolean` (opcional) | `bubbles` del evento | `true`, `false`, `undefined` | — | La página (`src/page-hook.js:59`); se copia en `src/features/capture/CaptureBridge.ts:145` |
| `EventRecord.composed` | `boolean` (opcional) | `composed` del evento | `true`, `false`, `undefined` | — | La página (`src/page-hook.js:60`); se copia en `src/features/capture/CaptureBridge.ts:144` |
| `EventRecord.composedPath` | `Element[]` (opcional) | Camino de composición como elementos vivos | — | — | Solo la captura nativa (`src/features/capture/NativeCapture.ts:68`); el camino custom no lo escribe |
| `EventRecord.composedPathSelectors` | `string[]` (opcional) | Camino compuesto del evento convertido en selectores | 0..N selectores (uno por descriptor del camino) | — | `toCustomEventRecord` (`src/features/capture/CaptureBridge.ts:143`) |
| `AppState.events` | `EventRecord[]` | Lista del registro, los más recientes primero | — | sin tope de tamaño | `EventStore.addEvent` (`src/shared/EventStore.ts:47-49`), invocado desde `addEventRecord` (`src/features/capture/NativeCapture.ts:120-122`) |
| `AppState.paused` | `boolean` | Flag de pausa del registro | `true`, `false` | — | `EventStore.togglePaused` (`src/shared/EventStore.ts:67-70`), invocado desde `toggleCaptureState` (`src/features/capture/CaptureBridge.ts:56-64`) |
| `ElementDescriptor.tag` | `string` | Nombre del elemento en minúsculas (`div`, `button`…) o `window` / `document` | `tagName.toLowerCase()` | — | `describeElement` (`src/page-hook.js:77`) |
| `ElementDescriptor.id` | `string` (opcional) | `id` del elemento, si lo tiene | cadena no vacía | — | `describeElement` (`src/page-hook.js:79-81`) |
| `ElementDescriptor.classes` | `string[]` (opcional) | Clases CSS del elemento, sin filtrar `event-inspector` | cadena no vacía | — | `describeElement` (`src/page-hook.js:94-103`) |
| `ElementDescriptor.dataTestid` | `string` (opcional) | Atributo `data-testid` | cadena no vacía | — | `describeElement` (`src/page-hook.js:84-87`) |
| `ElementDescriptor.dataTest` | `string` (opcional) | Atributo `data-test` | cadena no vacía | — | `describeElement` (`src/page-hook.js:88-91`) |

Los descriptores se normalizan en el content script antes de construir el registro: `toDescriptor` acepta también una cadena suelta y descarta los campos que no son del tipo esperado (`src/features/capture/CaptureBridge.ts:67-96`).

## Reglas de conversión de descriptor a selector

El puente no inventa selectores: usa el dialecto único, con esta prioridad (`src/features/selectors/CssSelector.ts:15-40`):

1. `#id` si hay `id`.
2. `[data-testid="…"]` si hay `data-testid`.
3. `[data-test="…"]` si hay `data-test`.
4. `tag.clase1.clase2` con las dos primeras clases (excluye las que contienen `event-inspector`).
5. `tag` como último recurso.

`window` y `document` se usan como etiquetas visibles pero se excluyen de la búsqueda del elemento vivo (`src/features/capture/CaptureBridge.ts:36,110`).

## Reglas de dinero

No aplica: esta funcionalidad no maneja cantidades ni monedas.

## Retención

Solo memoria. El registro no tiene tope de tamaño (`src/shared/EventStore.ts:47-49`), se vacía al cerrar el panel con la `×` (`globalEventStore.clearEvents()`, `src/composition/entry.tsx:44`) y se pierde al recargar la página. Al cerrar el panel con el icono de la extensión el contenedor se retira pero los eventos no se vacían (`src/composition/entry.tsx:59-69`). `chrome.storage.local` solo guarda la configuración, nunca los eventos capturados (`src/features/configuration/ConfigStore.ts`).

## Preguntas abiertas

- ¿Debe el registro tener un tope de tamaño para páginas que emiten eventos de forma continua? Sin respuesta en el código: `TBD (owner: TBD)`.
- ¿Debe `detail` validarse o copiarse antes de cruzar el `postMessage`? Sin respuesta en el código: `TBD (owner: TBD)`.
- ¿Debe el camino custom rellenar `composedPath` con elementos vivos, como hace la captura nativa, o basta con `composedPathSelectors`? Sin respuesta en el código: `TBD (owner: TBD)`.
