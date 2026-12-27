---
title: Selección de eventos — flujos
owner: TBD
sources:
  - src/presentation/ui/hooks/useEventSelection.ts
  - src/presentation/ui/pages/Settings/InterfaceTree.tsx
  - src/presentation/ui/SettingsPanel.tsx
  - src/infrastructure/store/ConfigStore.ts
  - src/presentation/ui/CaptureBridge.ts
verified: 990e6ef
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
    participant Cap as Captura

    U->>Tree: marca el checkbox de MouseEvent
    Tree->>Tree: collectSubtreeEvents(nodo)
    Tree->>Hook: toggleGroup(eventos, checked)
    Hook->>Hook: añade o quita cada nombre del conjunto
    Hook->>Cfg: saveEnabledEvents(eventos ordenados)
    Cfg-->>Hook: chrome.storage.local
    Hook-->>Tree: estado local actualizado
    Hook->>Cap: onSaveEnabledEvents -> applyCaptureFilter
    Cap->>Cap: startCapture(nuevos nombres)
```

La casilla refleja el estado del subárbol: marcada si están todos los eventos, indeterminate si están algunos, desmarcada si no está ninguno (`src/presentation/ui/pages/Settings/InterfaceTree.tsx:90-95,125-133`).

## Alternar un evento individual

La casilla de un evento llama a `toggleEvent(eventName, checked)`, que actualiza el conjunto, persiste y propaga el cambio (`src/presentation/ui/hooks/useEventSelection.ts:58-71`). El estado individual sobrevive a los cambios del padre: al recalcular el subárbol se respeta la selección existente, salvo que el propio usuario vuelva a marcar la interfaz.

## Búsqueda

```mermaid
sequenceDiagram
    autonumber
    actor U as Usuario
    participant Panel as SettingsPanel
    participant Hook as useEventSelection
    participant App as nativeInterfaces

    U->>Panel: escribe en el campo de búsqueda
    Panel->>Hook: setSearch(texto)
    Hook->>App: buildNativeInterfaceTree()
    App-->>Hook: árbol completo
    Hook->>App: filterNativeInterfaceTree(árbol, texto)
    App-->>Hook: árbol filtrado
    Hook-->>Panel: render del árbol filtrado
```

Al buscar, las ramas se despliegan automáticamente (`searching` fuerza la expansión, `src/presentation/ui/pages/Settings/InterfaceTree.tsx:88`) y las filas sin coincidencia se eliminan. Al salir de la búsqueda, el estado de expansión manual se descarta y vuelve a derivarse de la profundidad (`src/presentation/ui/pages/Settings/InterfaceTree.tsx:82-86`).

## Propagación a la captura

El cambio de la selección se guarda y, en el mismo contexto, se aplica al filtro de captura (`src/presentation/ui/CaptureBridge.ts:38-41`). Además, `chrome.storage.onChanged` notifica a los demás contextos de la extensión, que vuelven a aplicar el filtro (`src/infrastructure/store/ConfigStore.ts:119-128`, `src/presentation/entry/content-script.tsx:71-74`). Así, cambiar los ajustes en una pestaña afecta a las demás pestañas con el panel abierto.

## Cambio del color de resaltado

El selector de color guarda el valor en cada cambio (`src/presentation/ui/SettingsPanel.tsx:44-50`), que llega al resaltado a través de `getHighlightColor()` (`src/presentation/ui/shared/highlightTarget.ts:33`).
