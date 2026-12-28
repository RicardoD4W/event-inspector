---
title: Selección de eventos — modelo de datos
owner: TBD
sources:
  - src/features/events/NativeEventInterfaces.ts
  - src/features/events/nativeInterfaceTree.ts
  - src/features/events/LegacyEventCategories.ts
  - src/features/configuration/AppConfig.ts
  - src/features/configuration/ConfigStore.ts
verified: 82e3b07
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
        NATIVE_INTERFACE_TREE_NODE_array children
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

El catálogo (`NATIVE_INTERFACES`, `src/features/events/NativeEventInterfaces.ts:7`) es una lista plana de 25 definiciones; el árbol (`NativeInterfaceTreeNode`, `src/features/events/nativeInterfaceTree.ts:6`) es la proyección en memoria que cuelga cada nodo de su padre declarado.

## Diccionario de datos

| Entidad.campo | Tipo | Significado | Valores válidos | Unidades / precisión | Quién lo escribe |
|---|---|---|---|---|---|
| `NativeInterfaceDefinition.name` | `string` | Nombre de la interfaz del DOM | `Event`, `UIEvent`, `MouseEvent`, `PointerEvent`, `DragEvent`, `FocusEvent`, `KeyboardEvent`, `InputEvent`, `TouchEvent`, `ClipboardEvent`, `AnimationEvent`, `TransitionEvent`, `MessageEvent`, `ErrorEvent`, `StorageEvent`, `PopStateEvent`, `BeforeUnloadEvent`, `SubmitEvent`, `FormDataEvent`, `SecurityPolicyViolationEvent`, `DeviceOrientationEvent`, `DeviceMotionEvent`, `GamepadEvent`, `IDBVersionChangeEvent`, `CloseEvent` (25 en total) | — | Catálogo, a mano (`src/features/events/NativeEventInterfaces.ts:7`) |
| `NativeInterfaceDefinition.parent` | `string \| null` | Interfaz padre; `null` solo en la raíz (`Event`) | Nombre de otra interfaz del catálogo | — | Catálogo, a mano |
| `NativeInterfaceDefinition.events` | `readonly string[]` | Nombres de evento que pertenecen a esa interfaz | 109 nombres en total; `UIEvent` es la única interfaz sin eventos propios | — | Catálogo, a mano |
| `NativeInterfaceTreeNode.*` | `{ name, parent, events, children }` | Proyección del catálogo con los hijos resueltos | — | — | `buildNativeInterfaceTree` (`src/features/events/nativeInterfaceTree.ts:13-43`) |
| `AppConfig.panelPosition` | `PanelPosition \| null` | Posición del panel en la página; `null` si nunca se movió | `{ x, y }` | píxeles | `savePanelPosition` (`src/features/configuration/ConfigStore.ts:95-98`) |
| `AppConfig.enabledEvents` | `string[]` | Nombres de eventos habilitados, ordenados alfabéticamente | Subconjunto de `NATIVE_EVENT_TYPES`; por defecto, los 43 nombres de `DEFAULT_ENABLED_EVENTS` | — | `saveEnabledEvents` (`src/features/configuration/ConfigStore.ts:103-106`) |
| `AppConfig.highlightColor` | `string` | Color CSS del resaltado | `#D08770` por defecto (`DEFAULT_HIGHLIGHT_COLOR`) | — | `saveHighlightColor` (`src/features/configuration/ConfigStore.ts:111-114`) |
| `StoredConfig.enabledCategories` | `string[]` (opcional) | Formato heredado: ids de categorías funcionales; solo se lee al cargar | Los 28 ids de `LEGACY_CATEGORY_EVENTS` | — | Nadie: es de lectura (`normalizeConfig`, `src/features/configuration/ConfigStore.ts:24-36`) |
| `LEGACY_CATEGORY_EVENTS` | `Readonly<Record<string, readonly string[]>>` | Catálogo heredado de categorías funcionales, solo para migración | 28 ids: `document_events`, `mouse_action_events`, `movement_events`, `hover_events`, `scroll_events`, `error_events`, `pointer_action_events`, `touch_events`, `keyboard_events`, `form_events`, `focus_events`, `drag_and_drop_events`, `viewport_events`, `media_events`, `network_events`, `storage_events`, `animation_events`, `transition_events`, `clipboard_events`, `security_events`, `websocket_events`, `worker_events`, `gamepad_events`, `history_events`, `indexeddb_events`, `sensor_events`, `selection_events`, `print_events` | — | `src/features/events/LegacyEventCategories.ts:1-116` |
| `LEGACY_DEFAULT_CATEGORY_IDS` | `readonly string[]` | Ids heredados que generan la lista de eventos por defecto (9): `document_events`, `mouse_action_events`, `keyboard_events`, `form_events`, `focus_events`, `drag_and_drop_events`, `hover_events`, `scroll_events`, `error_events` | 9 ids | — | `src/features/events/LegacyEventCategories.ts:118-128` |

## La configuración persistida guarda nombres de evento

`AppConfig` tiene tres campos: posición del panel, eventos habilitados y color de resaltado (`src/features/configuration/AppConfig.ts:17-21`). Los [eventos habilitados](../../glossary.md#eventos-habilitados) son nombres de evento, no ids de grupo: el formato heredado `enabledCategories` no se persiste.

- **Por defecto**: `DEFAULT_ENABLED_EVENTS` son los 43 nombres que se obtienen al resolver los 9 ids de `LEGACY_DEFAULT_CATEGORY_IDS` (`src/features/configuration/AppConfig.ts:23-25`).
- **Al cargar**: `normalizeConfig` toma `stored.enabledEvents` si existe; si no, y hay `stored.enabledCategories`, migra esos ids a nombres de evento con `migrateLegacyCategories` (`src/features/configuration/ConfigStore.ts:20-22,24-36`); si no hay nada guardado, `readConfigFromStorage` escribe `DEFAULT_CONFIG` y lo usa (`src/features/configuration/ConfigStore.ts:41-58`).
- **Al escribir**: `saveConfig` normaliza y guarda siempre el formato nuevo, de modo que `enabledCategories` desaparece del almacenamiento en la siguiente escritura (`src/features/configuration/ConfigStore.ts:81-90`).
- **Al cambiar en otra pestaña**: `subscribeToConfigChanges` normaliza el valor nuevo que llega de `chrome.storage.onChanged` antes de entregárselo al suscriptor (`src/features/configuration/ConfigStore.ts:119-129`).

> Inferred: la migración no se persiste en el momento de leer; si el usuario no cambia nada, el almacenamiento conserva el objeto heredado y cada carga vuelve a migrarlo en memoria. El formato heredado deja de existir en cuanto se guarda cualquier ajuste (`src/features/configuration/ConfigStore.ts:47-57,81-90`).

## Notas

- El árbol se construye y se filtra en memoria, memorizado por el texto de búsqueda: se reconstruye cuando la búsqueda cambia, no en cada render (`src/features/panel/hooks/useEventSelection.ts:73-76`).
- `buildNativeInterfaceTree` devuelve la raíz del árbol (`roots[0]`); si el catálogo quedara vacío devolvería un nodo vacío en lugar de fallar (`src/features/events/nativeInterfaceTree.ts:42`).
- La búsqueda conserva los nodos cuyo nombre coincide y filtra los eventos por nombre; un nodo sin eventos ni hijos coincidentes se descarta (`filterNativeInterfaceTree`, `src/features/events/nativeInterfaceTree.ts:55-86`).
- `legacyCategoriesToEvents` resuelve ids desconocidos a lista vacía: un id heredado que no exista en el catálogo no aporta ningún evento (`src/features/events/LegacyEventCategories.ts:130-142`).

## Retención

La configuración persiste en `chrome.storage.local` bajo la clave `event-inspector-config` (`src/features/configuration/ConfigStore.ts:11`) hasta que se borra la extensión o se limpien los datos del sitio. No hay caducidad ni versionado del formato en el propio almacenamiento. Los ids heredados nunca se vuelven a escribir: solo se leen al normalizar la configuración cargada.

## Importes (dinero)

No aplica: el producto no maneja cantidades monetarias.
