---
title: Selección de eventos — modelo de datos
owner: TBD
sources:
  - src/features/events/NativeEventInterfaces.ts
  - src/features/events/nativeInterfaceTree.ts
  - src/features/configuration/AppConfig.ts
  - src/features/events/LegacyEventCategories.ts
verified: 035211c
status: current
---

# Modelo de datos

```mermaid
erDiagram
    NATIVE_INTERFACE_DEFINITION ||--o{ NATIVE_INTERFACE_DEFINITION : "parent"
    NATIVE_INTERFACE_DEFINITION ||--o{ NATIVE_INTERFACE_TREE_NODE : "se proyecta en"
    NATIVE_INTERFACE_TREE_NODE ||--o{ NATIVE_INTERFACE_TREE_NODE : "children"
    APP_CONFIG ||--o{ NATIVE_EVENT_TYPE : "enabledEvents"

    NATIVE_INTERFACE_DEFINITION {
        string name PK
        string parent FK "null en la raíz"
        string_array events
    }
    NATIVE_INTERFACE_TREE_NODE {
        string name
        string parent
        string_array events
    }
    APP_CONFIG {
        PanelPosition panelPosition
        string_array enabledEvents
        string highlightColor
    }
    NATIVE_EVENT_TYPE {
        string name PK
    }
```

## Diccionario de datos

| Entidad.campo | Tipo | Significado | Valores válidos | Unidades / precisión | Quién lo escribe |
|---|---|---|---|---|---|
| `NativeInterfaceDefinition.name` | `string` | Nombre de la interfaz del DOM | `Event`, `UIEvent`, `MouseEvent`, `PointerEvent`, `DragEvent`, `FocusEvent`, `KeyboardEvent`, `InputEvent`, `TouchEvent`, `ClipboardEvent`, `AnimationEvent`, `TransitionEvent`, `MessageEvent`, `ErrorEvent`, `StorageEvent`, `PopStateEvent`, `BeforeUnloadEvent`, `SubmitEvent`, `FormDataEvent`, `SecurityPolicyViolationEvent`, `DeviceOrientationEvent`, `DeviceMotionEvent`, `GamepadEvent`, `IDBVersionChangeEvent`, `CloseEvent` | — | Catálogo, a mano (`src/features/events/NativeEventInterfaces.ts:7`) |
| `NativeInterfaceDefinition.parent` | `string \| null` | Interfaz padre; `null` solo en la raíz | Nombre de otra interfaz del catálogo | — | Catálogo |
| `NativeInterfaceDefinition.events` | `readonly string[]` | Nombres de evento que pertenecen a esa interfaz | Nombres de evento DOM | — | Catálogo |
| `NativeInterfaceTreeNode.*` | — | Proyección del catálogo con hijos resueltos | — | — | `buildNativeInterfaceTree` (`src/features/events/nativeInterfaceTree.ts:13`) |
| `AppConfig.enabledEvents` | `string[]` | Nombres de eventos habilitados, ordenados | Subconjunto de `NATIVE_EVENT_TYPES` | — | `saveEnabledEvents` (`src/features/configuration/ConfigStore.ts:103`) |
| `AppConfig.highlightColor` | `string` | Color CSS del resaltado | `#D08770` por defecto | — | `saveHighlightColor` (`src/features/configuration/ConfigStore.ts:111`) |
| `AppConfig.panelPosition` | `{x, y} \| null` | Posición del panel | — | píxeles | `savePanelPosition` (`src/features/configuration/ConfigStore.ts:95`) |
| `LEGACY_CATEGORY_EVENTS` | `Record<string, readonly string[]>` | Catálogo heredado de categorías funcionales, solo para migración | 28 ids | — | `src/features/events/LegacyEventCategories.ts:1` |

## Notas

- El árbol se construye una sola vez por render y se filtra en memoria por la búsqueda (`src/features/panel/hooks/useEventSelection.ts:73-76`).
- `buildNativeInterfaceTree` devuelve la raíz del árbol; si el catálogo quedara vacío devolvería un nodo vacío en lugar de fallar (`src/features/events/nativeInterfaceTree.ts:42`).
- La búsqueda conserva los nodos cuyo nombre coincide y filtra los eventos por nombre; un nodo sin eventos ni hijos coincidentes se descarta (`filterNativeInterfaceTree`, `src/features/events/nativeInterfaceTree.ts:55-86`).

## Retención

La configuración persiste en `chrome.storage.local` hasta que se borra la extensión o se limpia la clave `event-inspector-config`. Los ids heredados se leen una vez y no se vuelven a escribir.
