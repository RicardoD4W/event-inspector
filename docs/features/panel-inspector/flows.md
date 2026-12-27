---
title: Panel de inspección — flujos
owner: TBD
sources:
  - src/presentation/ui/Panel.tsx
  - src/presentation/ui/PanelHost.tsx
  - src/presentation/ui/pages/EventDetail/EventDetail.tsx
  - src/presentation/ui/shared/highlightTarget.ts
verified: 990e6ef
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
    participant SR as Región viva aria-live

    Cap->>Store: addEvent(record)
    Store-->>React: estado nuevo (notificación)
    React->>Panel: props events y paused
    Panel->>Panel: separa native y custom
    Panel->>Panel: formatEventAnnouncement(events)
    Panel->>List: render de los dos grupos
    List-->>Panel: fila con nombre, objetivo y hora
    Panel-->>SR: región viva: «<nombre> <tipo> event captured on <objetivo>»
```

La lista inserta en cabeza (`addEvent` antepone el registro), así que el evento más reciente aparece primero (`src/infrastructure/store/StateStore.ts:48`). El anuncio usa el registro más reciente, que es el último del array (`src/presentation/ui/shared/eventAnnouncement.ts:10-16`), y se publica en una región `aria-live="polite"` del panel (`src/presentation/ui/Panel.tsx:41,181-187`).

## Mover el panel con el teclado

```mermaid
sequenceDiagram
    autonumber
    actor U as Usuario
    participant Title as Título de la cabecera
    participant Hook as usePanelPosition
    participant SR as Región viva role=status

    U->>Title: enfoca el título y pulsa una flecha
    Title->>Hook: onKeyDown (ArrowLeft/Right/Up/Down)
    Hook->>Hook: movePanel(±24 px) y clampPosition()
    Hook->>Hook: setStatusMessage("Panel moved to x, y")
    Hook-->>SR: mensaje de estado anunciado
```

El arrastre con ratón y el movimiento con teclado comparten el mismo estado de posición (`src/presentation/ui/hooks/usePanelPosition.ts:22-31`). El movimiento con ratón se inicia sobre la cabecera, excepto sobre un botón (`src/presentation/ui/hooks/usePanelPosition.ts:33-44`), y sigue al puntero mientras `isDragging` está activo (`src/presentation/ui/hooks/usePanelPosition.ts:45-80`).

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

El cierre vacía el registro, reinicia la pausa y retira los escuchadores nativos (`src/presentation/entry/content-script.tsx:30-40`). La posición se persiste justo antes de cerrar, con la posición vigente del hook (`src/presentation/ui/Panel.tsx:76-78`). Los guiones inyectados siguen en la página: la siguiente pulsación del icono vuelve a montar el panel (`togglePanel`, `src/presentation/entry/content-script.tsx:48-58`).
