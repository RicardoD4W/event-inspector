---
title: Panel de inspección — propósito y componentes
owner: TBD
sources:
  - src/features/panel/Panel.tsx
  - src/features/panel/PanelHost.tsx
  - src/features/panel/pages/**
  - src/features/panel/shared/**
  - src/features/panel/hooks/**
  - src/features/panel/styles/**
verified: 990e6ef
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
    host["PanelHost<br/>contenedor y root Preact"]
    panel["Panel<br/>estado y composición"]
    nav["useNavigation<br/>vista y evento seleccionado"]
    pos["usePanelPosition<br/>posición, arrastre y teclado"]
    header["Header<br/>limpiar, pausa, minimizar, ajustes, cerrar"]
    list["EventList<br/>grupos native / custom"]
    detail["EventDetail<br/>payload y camino"]
    settings["SettingsPanel<br/>selección y color"]
    hl["highlightTarget<br/>resaltado del objetivo"]
    theme["theme.ts + styles/<br/>tokens y estilos"]
    ann["eventAnnouncement<br/>anuncio en región viva"]

    host --> panel
    panel --> nav
    panel --> pos
    panel --> header
    panel --> list
    panel --> detail
    panel --> settings
    panel --> ann
    detail --> hl
    panel --> theme
```

| Componente | Responsabilidad | Código |
|---|---|---|
| Host del panel | Crea `#event-inspector-container`, monta el root Preact, registra el root como zona excluida de captura y se suscribe al registro | `src/features/panel/PanelHost.tsx` |
| Panel | Compone cabecera y vista activa; carga la configuración y delega la posición | `src/features/panel/Panel.tsx:35` |
| Posición del panel | Hook con la posición, el arrastre con ratón, el movimiento con teclado (flechas, 24 px por pulsación) y el mensaje de estado del movimiento | `src/features/panel/hooks/usePanelPosition.ts:22` |
| Navegación | Mantiene la vista activa (`list`, `detail`, `settings`), el evento seleccionado y el estado minimizado | `src/features/panel/hooks/useNavigation.ts` |
| Cabecera | Acciones: limpiar, pausar/reanudar, minimizar, ajustes, inicio y cerrar; el título es un botón que mueve el panel con las flechas | `src/features/panel/shared/Header.tsx:109` |
| Lista de eventos | Dos grupos colapsables (native y custom) con desplazamiento | `src/features/panel/pages/EventList/EventList.tsx` |
| Detalle de evento | Datos del evento, payload formateado y camino de propagación | `src/features/panel/pages/EventDetail/EventDetail.tsx` |
| Panel de ajustes | Búsqueda, árbol de interfaces nativas y color de resaltado | `src/features/panel/SettingsPanel.tsx` |
| Resaltado | Superpone una animación sobre el elemento objetivo | `src/features/panel/shared/highlightTarget.ts` |
| Fila desplegable | Botón nativo único con `aria-expanded` y `aria-controls`; los controles anidados van en `headerControls` | `src/features/panel/shared/CollapsibleRow.tsx` |
| Anuncio de eventos | Formatea el texto que la región viva del panel anuncia al capturar un evento | `src/features/panel/shared/eventAnnouncement.ts:10` |

## Depende de / lo usan

- Usa: el registro de eventos, la configuración persistida y el DOM de la página.
- Lo usan: el service worker (que lo abre y cierra) y el puente de captura (que aplica el filtro y la pausa).

## Accesibilidad

- Cada fila desplegable es un `<button>` nativo con `aria-expanded` y `aria-controls`; el checkbox anidado se renderiza en `headerControls` para que siga en el árbol de accesibilidad (`AGENTS.md`, § disclosure rows).
- El checkbox de interfaz lleva `aria-label` con el nombre de la interfaz (`src/features/panel/pages/Settings/InterfaceTree.tsx:127`).
- El campo de búsqueda tiene `aria-label` (`src/features/panel/SettingsPanel.tsx:74`).
- El panel es una `region` con `aria-label="Event Inspector"` (`src/features/panel/Panel.tsx:172-173`) y contiene dos regiones vivas `aria-live="polite"`: una anuncia el último evento capturado y el total (`src/features/panel/Panel.tsx:41,181-187`) y la otra el movimiento del panel (`src/features/panel/Panel.tsx:188-195`).
- Las reglas de foco se inyectan como hoja de estilos acotada al contenedor `#event-inspector-container`, porque los componentes aplican estilos en línea y no pueden declarar pseudo-clases (`src/features/panel/styles/focus.ts:12-28`).
- Las listas usan `role="list"` y `role="listitem"` (`src/features/panel/shared/ScrollList.tsx:27,30`).
- El resumen del evento en el detalle es un `<button>` nativo (antes era un `div` con `role="button"`), así que ya no necesita `tabIndex` ni manejador de teclado propio (`src/features/panel/pages/EventDetail/EventDetail.tsx:48-55`).

## Ver también

- [Estados](states.md) · [Flujos](flows.md) · [Captura de eventos](../event-capture/README.md) · [Selección de eventos](../settings-selection/README.md)
