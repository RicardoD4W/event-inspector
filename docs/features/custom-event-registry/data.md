---
title: Registro de CustomEvents — modelo de datos
owner: TBD
sources:
  - src/domain/entities/EventRecord.ts
  - src/infrastructure/css-selector/CssSelector.ts
  - src/presentation/ui/CaptureBridge.ts
  - src/infrastructure/store/StateStore.ts
verified: 93016bb
status: current
---

# Modelo de datos

El camino custom no tiene un modelo propio: produce registros `EventRecord` idénticos en forma a los nativos y se distingue solo por `eventType = "custom"`. Los datos que lo hacen propio son el descriptor que cruza la frontera entre contextos y el `detail` que viaja sin transformar.

```mermaid
erDiagram
    ELEMENT_DESCRIPTOR {
        string tag PK
        string id
        string classes
        string dataTestid
        string dataTest
    }
    EVENT_RECORD {
        string id PK
        string name
        string eventType
        string target
        string timestamp
        unknown detail
        boolean bubbles
        boolean composed
        string composedPathSelectors
    }
    APP_STATE {
        list events
        boolean paused
    }
    APP_STATE ||--o{ EVENT_RECORD : contiene
    ELEMENT_DESCRIPTOR ||--o{ EVENT_RECORD : "se convierte en selectores"
```

## Diccionario de datos

| Entidad.campo | Tipo | Significado | Valores válidos | Unidades / precisión | Lo escribe |
|---|---|---|---|---|---|
| `ElementDescriptor.tag` | `string` | Nombre del elemento en minúsculas (`div`, `button`…) o `window` / `document` | `tagName.toLowerCase()` | — | `describeElement` (`src/page-hook.js:77`) |
| `ElementDescriptor.id` | `string` | `id` del elemento, si lo tiene | cadena no vacía | — | `describeElement` (`src/page-hook.js:79-81`) |
| `ElementDescriptor.classes` | `string[]` | Clases CSS del elemento, sin filtrar `event-inspector` | cadena no vacía | — | `describeElement` (`src/page-hook.js:94-101`) |
| `ElementDescriptor.dataTestid` | `string` | Atributo `data-testid` | cadena no vacía | — | `describeElement` (`src/page-hook.js:84-86`) |
| `ElementDescriptor.dataTest` | `string` | Atributo `data-test` | cadena no vacía | — | `describeElement` (`src/page-hook.js:88-90`) |
| `EventRecord.id` | `string` | Identificador del registro | `evt_<timestamp>_<aleatorio>` | — | `generateEventId` (`src/domain/entities/EventRecord.ts:31`) |
| `EventRecord.name` | `string` | Tipo del evento custom (`event.type`) | cualquier nombre, no está en el catálogo | — | `toCustomEventRecord` (`src/presentation/ui/CaptureBridge.ts:137`) |
| `EventRecord.eventType` | `'native' \| 'custom'` | Discriminante que separa los grupos del panel | `custom` en este camino | — | `toCustomEventRecord` (`src/presentation/ui/CaptureBridge.ts:138`) |
| `EventRecord.target` | `string` | Selector CSS del primer descriptor (origen del evento) | selector del dialecto único | — | `toCustomEventRecord` (`src/presentation/ui/CaptureBridge.ts:139`) |
| `EventRecord.targetElement` | `Element` | Referencia viva al elemento resuelto | `Element` conectado, o `document.body` como reserva | — | `resolveTargetElement` (`src/presentation/ui/CaptureBridge.ts:106-118`), reserva en `:133` |
| `EventRecord.timestamp` | `number` | Momento de la captura | epoch en ms | milisegundos | `toCustomEventRecord` (`src/presentation/ui/CaptureBridge.ts:141`) |
| `EventRecord.detail` | `unknown` | Payload del `CustomEvent` sin transformar ni validar | cualquiera que la página adjunte | — | La página (`src/page-hook.js:58`); se copia en `src/presentation/ui/CaptureBridge.ts:142` |
| `EventRecord.bubbles` | `boolean` | `bubbles` del evento | `true` / `false` | — | La página (`src/page-hook.js:59`) |
| `EventRecord.composed` | `boolean` | `composed` del evento | `true` / `false` | — | La página (`src/page-hook.js:60`) |
| `EventRecord.composedPathSelectors` | `string[]` | Camino compuesto del evento convertido en selectores | 0..10 selectores | — | `toCustomEventRecord` (`src/presentation/ui/CaptureBridge.ts:143`) |
| `AppState.events` | `EventRecord[]` | Lista del registro, los más recientes primero | — | sin tope de tamaño | `StateStore.addEvent` (`src/infrastructure/store/StateStore.ts:47-49`) |
| `AppState.paused` | `boolean` | Flag de pausa del registro | `true` / `false` | — | `StateStore.togglePaused` (`src/infrastructure/store/StateStore.ts:67-69`) |

## Reglas de conversion de descriptor a selector

El puente no inventa selectores: usa el dialecto único, con esta prioridad (`src/infrastructure/css-selector/CssSelector.ts:15-33`):

1. `#id` si hay `id`.
2. `[data-testid="…"]` si hay `data-testid`.
3. `[data-test="…"]` si hay `data-test`.
4. `tag.clase1.clase2` con las dos primeras clases (excluye las que contienen `event-inspector`).
5. `tag` como último recurso.

`window` y `document` se usan como etiquetas visibles pero se excluyen de la búsqueda del elemento vivo (`src/presentation/ui/CaptureBridge.ts:36,110`).

## Reglas de dinero

No aplica: esta funcionalidad no maneja cantidades ni monedas.

## Retención

Solo memoria. El registro no tiene tope de tamaño (`src/infrastructure/store/StateStore.ts:47-49`), se vacía al cerrar el panel (`src/presentation/entry/content-script.tsx:33`) y se pierde al recargar la página. `chrome.storage.local` solo guarda la configuración, nunca los eventos capturados (`src/infrastructure/store/ConfigStore.ts`).

## Preguntas abiertas

- ¿Debe el registro tener un tope de tamaño para páginas que emiten eventos de forma continua? Sin respuesta en el código: `TBD (owner: TBD)`.
- ¿Debe `detail` validarse o copiarse antes de cruzar el `postMessage`? Sin respuesta en el código: `TBD (owner: TBD)`.
