---
title: Selección de eventos — flujos
owner: TBD
sources:
  - src/features/panel/hooks/useEventSelection.ts
  - src/features/panel/pages/Settings/InterfaceTree.tsx
  - src/features/panel/SettingsPanel.tsx
  - src/features/panel/Panel.tsx
  - src/features/configuration/AppConfig.ts
  - src/features/configuration/ConfigStore.ts
  - src/features/capture/CaptureBridge.ts
  - src/composition/entry.tsx
verified: 82e3b07
status: current
---

# Flujos

## Alternar una interfaz completa

```mermaid
sequenceDiagram
    autonumber
    actor U as Usuario
    participant Tree as InterfaceTree
    participant Hook as useEventSelection
    participant Cfg as ConfigStore
    participant Store as chrome.storage.local
    participant App as entry.tsx
    participant Cap as Captura

    U->>Tree: marca el checkbox de MouseEvent
    Tree->>Tree: collectSubtreeEvents(nodo)
    Tree->>Hook: toggleGroup(eventos, checked)
    Hook->>Hook: añade o quita cada nombre del conjunto
    Hook->>Cfg: saveEnabledEvents(eventos ordenados)
    Cfg->>Store: set(event-inspector-config)
    Hook-->>Tree: estado local actualizado
    Store-->>Cfg: onChanged con el valor nuevo
    Cfg-->>App: config normalizada
    App->>Cap: applyCaptureFilter(enabledEvents)
    Cap->>Cap: startCapture(nuevos nombres)
```

- La casilla de la interfaz llama a `handleGroupChange`, que entrega a `toggleGroup` los eventos del subárbol (`collectSubtreeEvents`, `src/features/events/nativeInterfaceTree.ts:45`; `src/features/panel/pages/Settings/InterfaceTree.tsx:105-110`).
- `toggleGroup` calcula un conjunto nuevo a partir del actual y lo persiste (`src/features/panel/hooks/useEventSelection.ts:41-56`); `persist` ordena los nombres, los guarda y avisa al panel (`src/features/panel/hooks/useEventSelection.ts:31-39`).
- El aviso al panel (`onSaveEnabledEvents`) solo actualiza el estado local del panel (`handleSaveEnabledEvents`, `src/features/panel/Panel.tsx:111-113`): el filtro de captura no se aplica desde ahí, sino al recibir el cambio de almacenamiento.
- La casilla refleja el estado del subárbol: marcada si están todos los eventos, indeterminate si están algunos, desmarcada si no está ninguno (`src/features/panel/pages/Settings/InterfaceTree.tsx:94-99,131-137`).

## Alternar un evento individual

La casilla de un evento llama a `toggleEvent(eventName, checked)`, que actualiza el conjunto, persiste y propaga el cambio por la misma cadena que el flujo anterior (`src/features/panel/hooks/useEventSelection.ts:58-71`).

El estado individual de un evento es independiente del resto: la casilla del evento refleja su propio nombre (`selectedEvents.has(eventName)`, `src/features/panel/pages/Settings/InterfaceTree.tsx:34-69`) y la de la interfaz resume el agregado de su subárbol.

> Corrección: antes este documento decía que el estado individual sobrevivía a los cambios del padre. No es así: marcar o desmarcar una interfaz sobrescribe los nombres de todo su subárbol, incluidas las excepciones individuales (`toggleGroup`, `src/features/panel/hooks/useEventSelection.ts:45-51`). Lo que se conserva es el estado individual frente a las demás ramas.

## Búsqueda

```mermaid
sequenceDiagram
    autonumber
    actor U as Usuario
    participant Panel as SettingsPanel
    participant Hook as useEventSelection
    participant Tree as nativeInterfaceTree

    U->>Panel: escribe en el campo de búsqueda
    Panel->>Hook: setSearch(texto)
    Hook->>Tree: buildNativeInterfaceTree()
    Tree-->>Hook: árbol completo
    Hook->>Tree: filterNativeInterfaceTree(árbol, texto)
    Tree-->>Hook: árbol filtrado
    Hook-->>Panel: render del árbol filtrado
```

Al buscar, las ramas se despliegan automáticamente (`isExpanded` fuerza la expansión mientras hay búsqueda, `src/features/panel/pages/Settings/InterfaceTree.tsx:91`) y el estado de expansión manual se descarta al entrar o salir de la búsqueda (`src/features/panel/pages/Settings/InterfaceTree.tsx:83-89`). Las filas sin coincidencia se eliminan del árbol y, si no queda ninguna, el panel lo indica con «No events match» (`src/features/panel/pages/Settings/InterfaceTree.tsx:34-69`, `src/features/panel/SettingsPanel.tsx:93-97`).

El árbol completo se reconstruye y se filtra en memoria cada vez que cambia el texto de la búsqueda; el resto de renders no lo tocan (`src/features/panel/hooks/useEventSelection.ts:73-76`).

## Propagación a la captura

El cambio de la selección se guarda en `chrome.storage.local` y llega a la captura por el evento de cambio del almacenamiento, no por el retorno de la vista de Ajustes:

- `chrome.storage.onChanged` lo recoge `subscribeToConfigChanges`, que normaliza el valor nuevo y lo entrega al suscriptor (`src/features/configuration/ConfigStore.ts:119-129`).
- La raíz de composición es ese suscriptor: si hay un panel activo, aplica el filtro con la lista de eventos habilitados (`src/composition/entry.tsx:82-85`).
- `applyCaptureFilter` pasa la lista a `startCapture`, que retira los escuchadores de los nombres que ya no están seleccionados y añade los nuevos (`src/features/capture/CaptureBridge.ts:38-41`, `src/features/capture/NativeCapture.ts:75-92`).

Como el evento de almacenamiento lo reciben todos los contextos de la extensión, cambiar los ajustes en una pestaña afecta a las demás pestañas **con el panel abierto**; en una pestaña sin panel activo la suscripción se detiene antes de aplicar el filtro (`src/composition/entry.tsx:83`). El filtro también se aplica al crear el panel, con los eventos habilitados que hay en ese momento (`resolveEnabledEvents`, `src/features/capture/CaptureBridge.ts:43-50`; `src/composition/entry.tsx:54`).

## Carga inicial y migración del formato heredado

```mermaid
sequenceDiagram
    autonumber
    participant Entrada as entry.tsx
    participant Cap as CaptureBridge
    participant Cfg as ConfigStore
    participant Store as chrome.storage.local

    Entrada->>Cap: resolveEnabledEvents()
    Cap->>Cfg: loadConfig()
    Cfg->>Store: get(event-inspector-config)
    alt no hay nada guardado
        Store-->>Cfg: vacío
        Cfg->>Store: set(DEFAULT_CONFIG)
        Cfg-->>Cap: enabledEvents por defecto (43 nombres)
    else guardado con enabledCategories
        Store-->>Cfg: { enabledCategories: [...] }
        Cfg->>Cfg: normalizeConfig -> ids a nombres de evento
        Cfg-->>Cap: enabledEvents migrados
    else guardado con enabledEvents
        Store-->>Cfg: { enabledEvents: [...] }
        Cfg-->>Cap: enabledEvents tal cual
    end
    Cap->>Cap: applyCaptureFilter(enabledEvents)
```

- La carga ocurre una sola vez por contexto de content script: `loadConfig` memoiza la promesa (`src/features/configuration/ConfigStore.ts:63-69`).
- La migración del formato heredado ocurre al normalizar lo leído, no al escribir: `normalizeConfig` resuelve cada id de categoría a sus nombres de evento (`migrateLegacyCategories`, `src/features/configuration/ConfigStore.ts:20-22,24-36`; `legacyCategoriesToEvents`, `src/features/events/LegacyEventCategories.ts:130-142`).
- El valor heredado no se vuelve a escribir: la siguiente escritura de la configuración guarda siempre el formato nuevo (`saveConfig`, `src/features/configuration/ConfigStore.ts:81-90`).

## Cambio del color de resaltado

El selector de color guarda el valor en cada cambio (`handleSaveColor`, `src/features/panel/SettingsPanel.tsx:45-51`), que llega al panel y al almacén (`handleSaveHighlightColor`, `src/features/panel/Panel.tsx:115-118`; `saveHighlightColor`, `src/features/configuration/ConfigStore.ts:111-114`). El resaltado lo lee con `getHighlightColor` (`src/features/panel/shared/highlightTarget.ts:33`), que devuelve el color de la configuración en memoria (`src/features/configuration/ConfigStore.ts:74-76`).
