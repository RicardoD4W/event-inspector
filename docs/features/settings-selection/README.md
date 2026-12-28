---
title: Selección de eventos — propósito y componentes
owner: TBD
sources:
  - src/features/events/NativeEventInterfaces.ts
  - src/features/events/nativeInterfaceTree.ts
  - src/features/events/LegacyEventCategories.ts
  - src/features/configuration/AppConfig.ts
  - src/features/configuration/ConfigStore.ts
  - src/features/panel/hooks/useEventSelection.ts
  - src/features/panel/pages/Settings/InterfaceTree.tsx
  - src/features/panel/SettingsPanel.tsx
verified: 82e3b07
status: current
---

# Selección de eventos

La vista de Ajustes decide qué eventos se capturan. Los eventos nativos se agrupan según la interfaz del DOM a la que pertenecen (MDN), formando un árbol que sigue la cadena de herencia de las interfaces (`Event > UIEvent > MouseEvent > PointerEvent`).

El [catálogo de interfaces nativas](../../glossary.md#interfaz-nativa) es la única fuente de verdad de esa agrupación: 25 interfaces y 109 nombres de evento (`NATIVE_INTERFACES`, `src/features/events/NativeEventInterfaces.ts:7`; `NATIVE_EVENT_TYPES`, `src/features/events/NativeEventInterfaces.ts:170`).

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
        tree["nativeInterfaceTree.ts<br/>árbol, subárbol, filtro"]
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
| Catálogo de interfaces | Única fuente de verdad de la taxonomía: cada interfaz declara su padre y sus eventos | `src/features/events/NativeEventInterfaces.ts:7` |
| Constructor del árbol | Arma el árbol a partir del catálogo, recoge los eventos de un subárbol y filtra por búsqueda | `src/features/events/nativeInterfaceTree.ts:13,45,55` |
| Árbol de interfaces | Renderiza las filas desplegables, el checkbox por interfaz, el estado indeterminado y el contador `seleccionados/total`, coloreado según el estado de la selección | `src/features/panel/pages/Settings/InterfaceTree.tsx:73` (`InterfaceGroup`) |
| Hook de selección | Mantiene el conjunto de eventos seleccionados, persiste el cambio y filtra el árbol por la búsqueda | `src/features/panel/hooks/useEventSelection.ts:18` (`useEventSelection`) |
| Panel de ajustes | Toolbar con búsqueda, árbol de eventos y color de resaltado; guarda en cada cambio | `src/features/panel/SettingsPanel.tsx:27` (`SettingsPanel`) |
| Almacén de configuración | Persiste `enabledEvents` (nombres de eventos, ordenados) en `chrome.storage.local` | `src/features/configuration/ConfigStore.ts:11,103` (`saveEnabledEvents`) |
| Catálogo heredado | Ids de categorías funcionales que solo sobreviven para migrar configuraciones antiguas | `src/features/events/LegacyEventCategories.ts:1` (`LEGACY_CATEGORY_EVENTS`) |

## Depende de / lo usan

- Usa: el catálogo de interfaces nativas, el árbol que se deriva de él y el almacén de configuración.
- Lo usan: el filtro de captura (`applyCaptureFilter`, `src/features/capture/CaptureBridge.ts:38`), que es quien enlaza un escuchador por cada nombre de evento habilitado, y con ello toda la [captura de eventos](../event-capture/README.md).

## Reglas del modelo de selección

- El checkbox de una interfaz alterna todos los eventos de su subárbol (`collectSubtreeEvents`, `src/features/events/nativeInterfaceTree.ts:45`; `toggleGroup`, `src/features/panel/hooks/useEventSelection.ts:41-56`) y deja fijados los nombres de esa rama, incluidas las excepciones individuales (`src/features/panel/hooks/useEventSelection.ts:45-51`); los checkboxes de eventos individuales conservan su propio estado, sin derivarlo de la casilla de la interfaz (`toggleEvent`, `src/features/panel/hooks/useEventSelection.ts:58-71`; `InterfaceEventRow`, `src/features/panel/pages/Settings/InterfaceTree.tsx:34-69`).
- La casilla de interfaz muestra estado indeterminado cuando la selección es parcial (`src/features/panel/pages/Settings/InterfaceTree.tsx:98-99,131-137`).
- El color del contador distingue los tres estados: verde si están todos los eventos de la rama, naranja suave si están algunos y gris si no hay ninguno (`selectionColor`, `src/features/panel/pages/Settings/InterfaceTree.tsx:10-13`; paleta en `src/features/panel/theme.ts:18,22,25`).
- Los mismos nombres alimentan el filtro de captura y la configuración guardada: no hay dos listas distintas. Lo persistido es `AppConfig.enabledEvents` (`src/features/configuration/AppConfig.ts:19`) y `applyCaptureFilter` pasa esa lista tal cual a `startCapture` (`src/features/capture/CaptureBridge.ts:38-41`, `src/features/capture/NativeCapture.ts:75-92`).
- La configuración guardada contiene nombres de evento, nunca ids de categoría. El formato heredado se migra al cargar la configuración (`normalizeConfig`, `src/features/configuration/ConfigStore.ts:24-36`) y los ids heredados no se vuelven a escribir (`src/features/configuration/ConfigStore.ts:20-22,81-90`).

## Ver también

- [Modelo de datos](data.md) · [Flujos](flows.md) · [Glosario](../../glossary.md) · ADR: [0003](../../adr/0003-taxonomia-por-interfaces-nativas.md)
