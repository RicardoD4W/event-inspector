---
title: Panel de inspección — propósito y componentes
owner: TBD
sources:
  - src/presentation/ui/Panel.tsx
  - src/presentation/ui/PanelHost.tsx
  - src/presentation/ui/pages/**
  - src/presentation/ui/shared/**
  - src/presentation/ui/hooks/**
verified: 035211c
status: current
---

# Panel de inspección

Panel superpuesto en la página que muestra los eventos capturados, el detalle de cada uno y los ajustes de captura. Es la única superficie visible del producto.

Casos de uso principales:

- Consultar la lista de eventos en tiempo real, agrupada en nativos y custom.
- Abrir el detalle de un evento y ver su objetivo, su payload y su camino de propagación.
- Resaltar en la página el elemento que originó el evento.

## Componentes (C4 nivel 3)

```mermaid
flowchart TB
    host["PanelHost<br/>contenedor y root React"]
    panel["Panel<br/>estado y composición"]
    nav["useNavigation<br/>vista y evento seleccionado"]
    header["Header<br/>limpiar, pausa, minimizar, ajustes, cerrar"]
    list["EventList<br/>grupos native / custom"]
    detail["EventDetail<br/>payload y camino"]
    settings["SettingsPanel<br/>selección y color"]
    hl["highlightTarget<br/>resaltado del objetivo"]
    theme["theme.ts + styles/<br/>tokens y estilos"]

    host --> panel
    panel --> nav
    panel --> header
    panel --> list
    panel --> detail
    panel --> settings
    detail --> hl
    panel --> theme
```

| Componente | Responsabilidad | Código |
|---|---|---|
| Host del panel | Crea `#event-inspector-container`, monta el root React, registra el root como zona excluida de captura y se suscribe al registro | `src/presentation/ui/PanelHost.tsx` |
| Panel | Compone cabecera y vista activa; gestiona posición, arrastre y configuración cargada | `src/presentation/ui/Panel.tsx` |
| Navegación | Mantiene la vista activa (`list`, `detail`, `settings`), el evento seleccionado y el estado minimizado | `src/presentation/ui/hooks/useNavigation.ts` |
| Cabecera | Acciones: limpiar, pausar/reanudar, minimizar, ajustes, inicio y cerrar | `src/presentation/ui/shared/Header.tsx` |
| Lista de eventos | Dos grupos colapsables (native y custom) con desplazamiento | `src/presentation/ui/pages/EventList/EventList.tsx` |
| Detalle de evento | Datos del evento, payload formateado y camino de propagación | `src/presentation/ui/pages/EventDetail/EventDetail.tsx` |
| Panel de ajustes | Búsqueda, árbol de interfaces nativas y color de resaltado | `src/presentation/ui/SettingsPanel.tsx` |
| Resaltado | Superpone una animación sobre el elemento objetivo | `src/presentation/ui/shared/highlightTarget.ts` |
| Fila desplegable | Botón nativo único con `aria-expanded` y `aria-controls`; los controles anidados van en `headerControls` | `src/presentation/ui/shared/CollapsibleRow.tsx` |

## Depende de / lo usan

- Usa: el registro de eventos, la configuración persistida y el DOM de la página.
- Lo usan: el service worker (que lo abre y cierra) y el puente de captura (que aplica el filtro y la pausa).

## Accesibilidad

- Cada fila desplegable es un `<button>` nativo con `aria-expanded` y `aria-controls`; el checkbox anidado se renderiza en `headerControls` para que siga en el árbol de accesibilidad (`AGENTS.md`, § disclosure rows).
- El checkbox de interfaz lleva `aria-label` con el nombre de la interfaz (`src/presentation/ui/pages/Settings/InterfaceTree.tsx:121`).
- El campo de búsqueda tiene `aria-label` (`src/presentation/ui/SettingsPanel.tsx:74`).

## Ver también

- [Estados](states.md) · [Flujos](flows.md) · [Captura de eventos](../event-capture/README.md) · [Selección de eventos](../settings-selection/README.md)
