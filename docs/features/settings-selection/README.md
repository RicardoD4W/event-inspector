---
title: Selección de eventos — propósito y componentes
owner: TBD
sources:
  - src/features/events/NativeEventInterfaces.ts
  - src/features/events/nativeInterfaceTree.ts
  - src/features/panel/hooks/useEventSelection.ts
  - src/features/panel/pages/Settings/InterfaceTree.tsx
  - src/features/panel/SettingsPanel.tsx
verified: 990e6ef
status: current
---

# Selección de eventos

La vista de Ajustes decide qué eventos se capturan. Los eventos nativos se agrupan según la interfaz del DOM a la que pertenecen (MDN), formando un árbol que sigue la cadena de herencia de las interfaces (`Event > UIEvent > MouseEvent > PointerEvent`).

Casos de uso principales:

- Activar o desactivar un evento concreto.
- Activar o desactivar de golpe toda la rama de una interfaz (por ejemplo, todos los eventos de `PointerEvent`).
- Buscar un evento por nombre o por interfaz sin recorrer el árbol entero.

## Componentes (C4 nivel 3)

```mermaid
flowchart TB
    subgraph domain["Dominio"]
        cat["NativeEventInterfaces.ts<br/>catálogo: interfaz, padre, eventos"]
    end
    subgraph app["Aplicación"]
        tree["nativeInterfaces.ts<br/>árbol, subárbol, filtro"]
    end
    subgraph pres["Presentación"]
        panel["SettingsPanel<br/>búsqueda y color"]
        ui["InterfaceTree<br/>checkboxes y contadores"]
        hook["useEventSelection<br/>selección y persistencia"]
    end
    subgraph infra["Infraestructura"]
        cfg["ConfigStore<br/>enabledEvents"]
    end
    cat --> tree
    tree --> ui
    ui --> hook
    hook --> cfg
    panel --> hook
```

| Componente | Responsabilidad | Código |
|---|---|---|
| Catálogo de interfaces | Única fuente de verdad de la taxonomía: cada interfaz declara su padre y sus eventos | `src/features/events/NativeEventInterfaces.ts` |
| Constructor del árbol | Arma el árbol a partir del catálogo, recoge los eventos de un subárbol y filtra por búsqueda | `src/features/events/nativeInterfaceTree.ts` |
| Árbol de interfaces | Renderiza las filas desplegables, el checkbox por interfaz, el estado indeterminado y el contador `seleccionados/total`, coloreado según el estado de la selección | `src/features/panel/pages/Settings/InterfaceTree.tsx:190` |
| Hook de selección | Mantiene el conjunto de eventos seleccionados, persiste el cambio y filtra el árbol por la búsqueda | `src/features/panel/hooks/useEventSelection.ts` |
| Panel de ajustes | Toolbar con búsqueda, árbol de eventos y color de resaltado; guarda en cada cambio | `src/features/panel/SettingsPanel.tsx` |
| Almacén de configuración | Persiste `enabledEvents` (nombres de eventos, ordenados) en `chrome.storage.local` | `src/features/configuration/ConfigStore.ts` |

## Depende de / lo usan

- Usa: el catálogo de interfaces nativas y el almacén de configuración.
- Lo usan: el filtro de captura (`src/features/panel/CaptureBridge.ts:38`) y, con ello, toda la [captura de eventos](../event-capture/README.md).

## Reglas del modelo de selección

- El checkbox de una interfaz alterna todos los eventos de su subárbol; los checkboxes de eventos individuales conservan su propio estado (`src/features/panel/hooks/useEventSelection.ts:41-56`).
- La casilla de interfaz muestra estado indeterminado cuando la selección es parcial (`src/features/panel/pages/Settings/InterfaceTree.tsx:125-133`).
- El color del contador distingue los tres estados: verde si están todos los eventos de la rama, naranja suave si están algunos y gris si no hay ninguno (`src/features/panel/pages/Settings/InterfaceTree.tsx:10-13,150`).
- Los mismos nombres alimentan el filtro de captura y la configuración guardada: no hay dos listas distintas (`AGENTS.md`, § One selection model).
- Los identificadores de categoría heredados no se persisten: la configuración guarda nombres de evento (`src/features/configuration/ConfigStore.ts:103-106`).

## Ver también

- [Modelo de datos](data.md) · [Flujos](flows.md) · ADR: [0003](../../adr/0003-taxonomia-por-interfaces-nativas.md)
