---
title: Panel de inspección — estados
owner: TBD
sources:
  - src/features/panel/hooks/useNavigation.ts
  - src/features/panel/hooks/useEventAnnouncement.ts
  - src/features/panel/hooks/usePanelPosition.ts
  - src/features/panel/shared/eventAnnouncement.ts
  - src/features/panel/Panel.tsx
  - src/features/panel/PanelHost.tsx
  - src/features/panel/pages/EventList/EventList.tsx
  - src/features/panel/shared/Header.tsx
verified: 82e3b07
status: current
---

# Estados

## Vista activa del panel

```mermaid
stateDiagram-v2
    [*] --> list
    list --> detail: clic en un evento
    list --> settings: botón de ajustes
    detail --> list: volver (goBack)
    settings --> list: volver (goBack)
    list --> Minimizado: botón de minimizar
    detail --> Minimizado: botón de minimizar
    settings --> Minimizado: botón de minimizar
    Minimizado --> list: restaurar
    Minimizado --> detail: restaurar
    Minimizado --> settings: restaurar
    detail --> [*]: cierre del panel
    settings --> [*]: cierre del panel
    list --> [*]: cierre del panel
```

| Desde | Hasta | Disparador | Guarda | Código |
|---|---|---|---|---|
| — | `list` | Montaje inicial del panel | — | `useNavigation('list')` (`src/features/panel/hooks/useNavigation.ts:6`) |
| `list` | `detail` | Clic en una fila de la lista | Hay un `EventRecord` seleccionado | `openDetail` (`src/features/panel/hooks/useNavigation.ts:11`) |
| `list` | `settings` | Botón de ajustes de la cabecera | — | `openSettings` (`src/features/panel/hooks/useNavigation.ts:17`) |
| `detail` / `settings` | `list` | Botón de volver | Se descarta el evento seleccionado | `goBack` (`src/features/panel/hooks/useNavigation.ts:22`) |
| cualquiera | `Minimizado` | Botón de minimizar | — | `toggleMinimize` (`src/features/panel/hooks/useNavigation.ts:28`) |
| `Minimizado` | vista anterior | Botón de restaurar | Se conservan la vista y el evento seleccionado | `toggleMinimize` (`src/features/panel/hooks/useNavigation.ts:28-30`) |

Minimizar solo oculta el contenido de la vista: la cabecera sigue visible y el panel se renderiza igualmente (`src/features/panel/Panel.tsx:232`). Abrir el detalle o los ajustes-desde-minimizado reactiva el panel, porque `openDetail`, `openSettings` y `goBack` ponen `minimized` a `false` (`src/features/panel/hooks/useNavigation.ts:11-26`).

## Grupos de la lista de eventos

Cada grupo de la lista tiene su propio estado de plegado, independiente de la vista activa.

```mermaid
stateDiagram-v2
    [*] --> native: montaje
    [*] --> custom: montaje
    native --> native: plegar o desplegar
    custom --> custom: plegar o desplegar
```

| Grupo | Estado inicial | Guarda | Código |
|---|---|---|---|
| Native | Plegado | `nativeCollapsed = true` | `src/features/panel/Panel.tsx:54` |
| Custom | Desplegado | `customCollapsed = false` | `src/features/panel/Panel.tsx:55` |

El plegado se alterna con `handleToggleNative` y `handleToggleCustom` (`src/features/panel/Panel.tsx:133-141`), y cada grupo se pinta como una fila desplegable con su contador de eventos (`src/features/panel/pages/EventList/EventList.tsx:18-58`).

> El código y la guía del proyecto coinciden: el grupo «Custom» arranca expandido (`customCollapsed` es `false`) y el grupo «Native» arranca plegado. El [glosario](../../glossary.md) recoge el mismo estado para «Grupo «Custom»».

## Movimiento del panel

```mermaid
stateDiagram-v2
    [*] --> ConFoco
    ConFoco --> Moviendo: flecha en el título (24 px)
    Moviendo --> ConFoco: fin del manejador
    ConFoco --> Arrastrando: mousedown sobre el título
    Arrastrando --> ConFoco: mouseup
```

El movimiento con teclado solo está disponible con el título de la cabecera enfocado: el título es un `<button>` cuyo `onKeyDown` llama a `handleMoveKeyDown` (`src/features/panel/shared/Header.tsx:152-160`, `src/features/panel/Panel.tsx:223`). Cada flecha mueve el panel 24 px (`MOVE_STEP`, `src/features/panel/hooks/usePanelPosition.ts:19`) y escribe un mensaje de estado («Panel moved to x, y.») en la región viva del panel (`src/features/panel/hooks/usePanelPosition.ts:211`).

El panel nunca se sale de la pantalla, pero tampoco se muda de sitio por nada. La posición que eliges arrastrando es la **base**, y solo se corrige cuando el panel no cabe: el ancho de la vista (400 px en la lista, 440 px en el detalle) y el alto medido del host con un `ResizeObserver` (`src/features/panel/hooks/usePanelPosition.ts:55-91`) se comparan con el viewport, dejando 20 px de margen a la izquierda y arriba y 30 px a la derecha (`LAYOUT.edgeMargin`, `LAYOUT.rightMargin`). Si no cabe, se desliza a la izquierda o hacia arriba lo justo (`fitToViewport`, `src/features/panel/geometry.ts:33-52`); si cabe, se queda exactamente donde lo pusiste. Hay **una sola base** para todas las vistas: no se recuerda una posición por vista, de modo que el panel no puede saltar a un sitio antiguo al abrir o cerrar el detalle (`src/features/panel/hooks/usePanelPosition.ts:122-140`). El ancho y el alto máximos se limitan además al viewport (`computeMetrics`, `src/features/panel/hooks/usePanelPosition.ts:42-53`), así que en una ventana pequeña el detalle se desplaza dentro del panel en lugar de quedar cortado.

## Anuncio de eventos

La captura no cambia de estado, pero el panel anuncia los eventos capturados en una región `aria-live="polite"`. El anuncio está espaciado: no se anuncia cada captura, solo la más reciente de cada ventana.

```mermaid
stateDiagram-v2
    [*] --> Silencio
    Silencio --> Anunciado: evento capturado y han pasado 700 ms desde el último anuncio
    Anunciado --> Pendiente: evento capturado dentro de la ventana
    Pendiente --> Anunciado: vence el temporizador (700 ms menos lo transcurrido)
    Anunciado --> Silencio: pasa la ventana sin capturas
    Silencio --> Silencio: no hay eventos (el anuncio se vacía)
```

| Desde | Hasta | Disparador | Guarda | Código |
|---|---|---|---|---|
| — | `Silencio` | Montaje inicial del panel | `announcement = ""` | `useEventAnnouncement` (`src/features/panel/hooks/useEventAnnouncement.ts:15-16`) |
| `Silencio` | `Anunciado` | Evento capturado | Han pasado 700 ms desde el último anuncio | `src/features/panel/hooks/useEventAnnouncement.ts:31-35` |
| `Anunciado` | `Pendiente` | Evento capturado dentro de la ventana | — | `src/features/panel/hooks/useEventAnnouncement.ts:37-44` |
| `Pendiente` | `Anunciado` | Vence el temporizador | Se anuncia el evento más reciente de la ventana | `src/features/panel/hooks/useEventAnnouncement.ts:40-43` |
| cualquiera | `Silencio` | El registro queda vacío | — | `src/features/panel/hooks/useEventAnnouncement.ts:23-26` |

El texto se compone con el nombre, el tipo, el objetivo y el total de eventos capturados (`src/features/panel/shared/eventAnnouncement.ts:10-16`), y se publica en la región viva del panel (`src/features/panel/Panel.tsx:202-208`). El registro mantiene el evento más reciente en cabeza, así que el anuncio usa `events[0]` (`src/features/panel/shared/eventAnnouncement.ts:13`, `src/shared/EventStore.ts:47-49`).

## Hallazgos

- **La animación de «volver» retrasa el cambio de vista**: `handleBack` espera `EXIT_DELAY_MS` antes de llamar a `goBack` (`src/features/panel/Panel.tsx:103-109`). `EXIT_DELAY_MS` es el tiempo de salida declarado en el tema, 200 ms (`src/features/panel/theme.ts:46,49`). Durante ese intervalo la vista sigue siendo `detail` o `settings` con la animación de salida aplicada.
- **Minimizar no cancela la captura**: el contenido se oculta pero la captura sigue activa y el registro sigue creciendo (`src/features/panel/Panel.tsx:232`).
- **`detail` sin evento seleccionado no renderiza nada**: `renderActiveView` devuelve `null` si `selectedEvent` es `null` (`src/features/panel/Panel.tsx:171`). El estado es alcanzable solo por una transición interna, no desde la UI.
- **La posición del panel no se guarda al moverlo**: la posición vive en el hook `usePanelPosition` y solo se persiste al cerrar el panel (`savePanelPosition` en `handleClose`, `src/features/panel/Panel.tsx:112-115`). Lo que se guarda es la **base** —la que eleges arrastrando—, no la posición corregida de la vista que estaba abierta.
- **La posición se recalcula al cambiar el tamaño de la ventana**: el hook vuelve a aplicar los límites al recibir un `resize` (`src/features/panel/hooks/usePanelPosition.ts:153-157`); el resultado no se persiste hasta el cierre.
- **El plegado de los grupos no se persiste**: `nativeCollapsed` y `customCollapsed` viven en el estado del panel y vuelven a su valor inicial en cada montaje (`src/features/panel/Panel.tsx:54-55`).

## Preguntas abiertas

- ¿Debe el estado plegado de los grupos conservarse entre aperturas del panel? Hoy no se guarda en la configuración (`src/features/panel/Panel.tsx:54-55`). `TBD (owner: producto)`.
- ¿Debe el anuncio de eventos espaciado seguir al total de eventos capturados o al total de los ya anunciados? El texto usa el total del registro (`src/features/panel/shared/eventAnnouncement.ts:15`). `TBD (owner: producto)`.
