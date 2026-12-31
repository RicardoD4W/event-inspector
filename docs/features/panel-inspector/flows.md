---
title: Panel de inspección — flujos
owner: TBD
sources:
  - src/features/panel/Panel.tsx
  - src/features/panel/PanelHost.tsx
  - src/features/panel/pages/EventDetail/EventDetail.tsx
  - src/features/panel/pages/EventDetail/EventPath.tsx
  - src/features/panel/shared/frame.ts
  - src/features/panel/shared/highlightTarget.ts
  - src/composition/entry.tsx
  - src/shared/EventStore.ts
verified: 82e3b07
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
    participant Preact as PanelView

    CS->>Host: mountPanel(actions)
    Host->>Host: crea #event-inspector-container (fixed, 0x0, pointer-events none)
    Host->>Preact: render(<PanelView actions />, contenedor)
    Preact->>Store: getState() y subscribe()
    Preact->>Preact: marca window.__eventInspectorPanelReady__
    CS->>Cap: setPanelRoot(contenedor)
    CS->>Cap: applyCaptureFilter(await resolveEnabledEvents())
```

El root del panel se registra como zona excluida para que los clics dentro del panel no se capturen como eventos de la página (`src/composition/entry.tsx:39`, `src/features/capture/NativeCapture.ts:48-53`). El montaje del root Preact ocurre en `mountPanel` (`src/features/panel/PanelHost.tsx:61-76`), y la suscripción al registro, en `PanelView` (`src/features/panel/PanelHost.tsx:27-59`).

## Recepción de un evento en la lista

```mermaid
sequenceDiagram
    autonumber
    participant Cap as Captura
    participant Store as globalEventStore
    participant Preact as PanelView
    participant Panel as Panel
    participant List as EventList
    participant SR as Región viva aria-live

    Cap->>Store: addEvent(record)
    Store-->>Preact: estado nuevo (notificación)
    Preact->>Preact: scheduleFrame() agrupa las notificaciones
    Preact->>Panel: props events y paused
    Panel->>Panel: separa native y custom
    Panel->>List: render de los dos grupos
    List-->>Panel: fila con nombre, objetivo y hora
    Panel->>Panel: useEventAnnouncement (anuncio espaciado)
    Panel-->>SR: región viva: «<nombre> <tipo> event captured on <objetivo>»
```

El registro antepone el evento nuevo (`addEvent`, `src/shared/EventStore.ts:47-49`), así que el evento más reciente es `events[0]` y aparece primero en la lista. El anuncio usa ese mismo registro más reciente y añade el total de eventos capturados (`src/features/panel/shared/eventAnnouncement.ts:10-16`), y se publica en una región `aria-live="polite"` del panel (`src/features/panel/Panel.tsx:202-208`).

El panel no se re-renderiza en cada notificación: `PanelView` agrupa las notificaciones del registro con `scheduleFrame`, de modo que muchas capturas en el mismo fotograma producen un solo render (`src/features/panel/PanelHost.tsx:34-40`, `src/features/panel/shared/frame.ts:8`).

El anuncio no se emite en cada captura: `useEventAnnouncement` lo espacia 700 ms y, dentro de esa ventana, anuncia el evento más reciente al vencer el temporizador (`src/features/panel/hooks/useEventAnnouncement.ts:13,31-44`).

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
    Hook->>Hook: movePanel(±24 px) y clampToViewport()
    Hook->>Hook: setStatusMessage("Panel moved to x, y.")
    Hook-->>SR: mensaje de estado anunciado
```

El arrastre con ratón y el movimiento con teclado comparten el mismo estado de posición (`src/features/panel/hooks/usePanelPosition.ts:108-140`). El movimiento con ratón se inicia sobre el título de la cabecera, que hace de asa del panel (`src/features/panel/hooks/usePanelPosition.ts:159-168`), y sigue al puntero mientras `isDragging` está activo (`src/features/panel/hooks/usePanelPosition.ts:170-180`, con los escuchadores en `src/features/panel/hooks/usePanelPosition.ts:186-195`).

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

Al abrir el detalle el panel crece (de 400 a 440 px de ancho, con un alto máximo de 620 px) y solo se recoloca si no cabe: se desliza a la izquierda o hacia arriba lo justo, y su alto se limita al de la ventana, de modo que el detalle se desplaza dentro del panel en vez de quedar cortado (`fitToViewport`, `src/features/panel/geometry.ts:33-52`). Si cabe, el panel se queda exactamente donde lo dejaste: no hay una posición recordada por vista que lo pueda devolver a un sitio antiguo.

El overlay es un `div` fijo con el borde del color configurado (`src/features/panel/shared/highlightTarget.ts:26-40`) y la geometría se recalcula en cada fotograma para seguir al elemento si se desplaza (`src/features/panel/shared/highlightTarget.ts:46-47`). Las tres fases de la animación tienen duraciones fijas en el código: 400 ms de contracción, 500 ms de mantenimiento y 300 ms de desvanecimiento (`src/features/panel/shared/highlightTarget.ts:8-10`).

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
    Panel->>Cfg: savePanelPosition(base)
    Panel->>CS: dispatchEvent("event-inspector-close")
    CS->>CS: panelHost.unmount()
    CS->>Store: clearEvents()
    CS->>Store: setPaused(false)
    CS->>CS: elimina el contenedor del DOM
    CS->>Cap: stopCapture()
```

El cierre vacía el registro, reinicia la pausa y retira los escuchadores nativos (`src/composition/entry.tsx:41-52`). La posición se persiste justo antes de cerrar, con la posición base del hook (`src/features/panel/Panel.tsx:112-115`).

Los guiones inyectados siguen en la página: la siguiente pulsación del icono vuelve a montar el panel (`togglePanel`, `src/composition/entry.tsx:59-69`). El page hook y el content script se inyectan una sola vez por pestaña y se vuelven a inyectar tras una navegación, porque el service worker borra la pestaña del registro al empezar la carga (`src/background.ts:10,46-50`, inyección en `src/background.ts:52-62`).
