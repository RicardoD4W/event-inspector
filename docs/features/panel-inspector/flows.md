---
title: Panel de inspección — flujos
owner: TBD
sources:
  - src/presentation/ui/Panel.tsx
  - src/presentation/ui/PanelHost.tsx
  - src/presentation/ui/pages/EventDetail/EventDetail.tsx
  - src/presentation/ui/shared/highlightTarget.ts
verified: 035211c
status: current
---

# Flujos

## Montaje del panel

```mermaid
sequenceDiagram
    autonumber
    participant CS as Content script
    participant Host as PanelHost
    participant Cap as NativeEventCapture
    participant Store as globalEventStore
    participant React as PanelView

    CS->>Host: mountPanel()
    Host->>Host: crea #event-inspector-container (fixed, 0x0, pointer-events none)
    Host->>Cap: setPanelRoot(contenedor)
    Host->>React: createRoot(contenedor).render(<PanelView />)
    React->>Store: getState() y subscribe()
    React->>React: marca window.__eventInspectorPanelReady__
```

El root del panel se registra como zona excluida para que los clics dentro del panel no se capturen como eventos de la página (`src/presentation/ui/PanelHost.tsx:49`, `src/infrastructure/event-capture/NativeEventCapture.ts:48-53`).

## Recepción de un evento en la lista

```mermaid
sequenceDiagram
    autonumber
    participant Cap as Captura
    participant Store as globalEventStore
    participant React as PanelView
    participant Panel as Panel
    participant List as EventList

    Cap->>Store: addEvent(record)
    Store-->>React: estado nuevo (notificación)
    React->>Panel: props events y paused
    Panel->>Panel: separa native y custom
    Panel->>List: render de los dos grupos
    List-->>Panel: fila con nombre, objetivo y hora
```

La lista inserta en cabeza (`addEvent` antepone el registro), así que el evento más reciente aparece primero (`src/infrastructure/store/StateStore.ts:48`).

## Abrir el detalle y resaltar el objetivo

```mermaid
sequenceDiagram
    autonumber
    actor U as Usuario
    participant List as EventList
    participant Panel as Panel
    participant Detail as EventDetail
    participant HL as highlightTarget

    U->>List: clic en una fila
    List->>Panel: onEventClick(event)
    Panel->>Panel: openDetail(event) -> vista detail
    Panel->>Detail: render del evento
    U->>Detail: clic en el objetivo
    Detail->>HL: highlightTarget(targetElement)
    HL->>HL: scrollIntoView y crea el overlay
    HL->>HL: shrink 400 ms -> hold 500 ms -> fade 300 ms
    HL->>HL: elimina el overlay
```

El overlay es un `div` fijo con el borde del color configurado (`src/presentation/ui/shared/highlightTarget.ts:26-40`) y la geometría se recalcula en cada fotograma para seguir al elemento si se desplaza (`:46-47`).

## Cerrar el panel

```mermaid
sequenceDiagram
    autonumber
    actor U as Usuario
    participant Panel as Panel
    participant Cfg as ConfigStore
    participant CS as Content script
    participant Cap as NativeEventCapture
    participant Store as globalEventStore

    U->>Panel: pulsa el botón de cerrar
    Panel->>Cfg: savePanelPosition(posición)
    Panel->>CS: dispatchEvent("event-inspector-close")
    CS->>CS: panelHost.unmount()
    CS->>Store: clearEvents()
    CS->>Store: setPaused(false)
    CS->>CS: elimina el contenedor del DOM
    CS->>Cap: stopCapture()
```

El cierre vacía el registro, reinicia la pausa y retira los escuchadores nativos (`src/presentation/entry/content-script.tsx:30-40`). Los guiones inyectados siguen en la página: la siguiente pulsación del icono vuelve a montar el panel (`togglePanel`, `src/presentation/entry/content-script.tsx:48-58`).
