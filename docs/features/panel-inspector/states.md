---
title: Panel de inspección — estados
owner: TBD
sources:
  - src/presentation/ui/hooks/useNavigation.ts
  - src/presentation/ui/Panel.tsx
  - src/presentation/ui/PanelHost.tsx
verified: 990e6ef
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
| — | `list` | Montaje inicial del panel | — | `useNavigation('list')` (`src/presentation/ui/hooks/useNavigation.ts:6`) |
| `list` | `detail` | Clic en una fila de la lista | Hay un `EventRecord` seleccionado | `openDetail` (`src/presentation/ui/hooks/useNavigation.ts:11`) |
| `list` | `settings` | Botón de ajustes de la cabecera | — | `openSettings` (`src/presentation/ui/hooks/useNavigation.ts:17`) |
| `detail` / `settings` | `list` | Botón de volver | Se descarta el evento seleccionado | `goBack` (`src/presentation/ui/hooks/useNavigation.ts:22`) |
| cualquiera | `Minimizado` | Botón de minimizar | — | `toggleMinimize` (`src/presentation/ui/hooks/useNavigation.ts:28`) |
| `Minimizado` | vista anterior | Botón de restaurar | Se conserva la vista y el evento seleccionado | Ídem |

## Hallazgos

- **La animación de «volver» retrasa el cambio de vista**: `handleBack` espera `EXIT_DELAY_MS` antes de llamar a `goBack` (`src/presentation/ui/Panel.tsx:92-98`). Durante ese intervalo la vista sigue siendo `detail` o `settings` con la animación de salida aplicada.
- **Minimizar no cancela la captura**: el contenido se oculta pero la captura sigue activa y el registro sigue creciendo (`src/presentation/ui/Panel.tsx:211`).
- **`detail` sin evento seleccionado no renderiza nada**: `renderActiveView` devuelve `null` si `selectedEvent` es `null` (`src/presentation/ui/Panel.tsx:150`). El estado es alcanzable solo por una transición interna, no desde la UI.
- **La posición del panel no se guarda al moverlo**: la posición vive en el hook `usePanelPosition` y solo se persiste al cerrar el panel (`savePanelPosition` en `handleClose`, `src/presentation/ui/Panel.tsx:76-78`).
- **La posición se recalcula al cambiar el tamaño de la ventana**: el hook vuelve a aplicar los límites al recibir un `resize` (`src/presentation/ui/hooks/usePanelPosition.ts:120-128`); el resultado no se persiste hasta el cierre.

## Movimiento del panel

```mermaid
stateDiagram-v2
    [*] --> ConFoco
    ConFoco --> Moviendo: flecha en el título (24 px)
    Moviendo --> ConFoco: fin del manejador
    ConFoco --> Arrastrando: mousedown sobre la cabecera
    Arrastrando --> ConFoco: mouseup
```

El movimiento con teclado solo está disponible con el título de la cabecera enfocado: el título es un `<button>` cuyo `onKeyDown` llama a `handleMoveKeyDown` (`src/presentation/ui/shared/Header.tsx:141`, `src/presentation/ui/Panel.tsx:202`). Cada flecha mueve el panel 24 px y escribe un mensaje de estado («Panel moved to x, y») en la región viva del panel (`src/presentation/ui/hooks/usePanelPosition.ts:5,81-95`).

## Anuncio de eventos

La captura no cambia de estado, pero el panel anuncia cada evento en una región `aria-live="polite"`: el texto se compone con el nombre, el tipo, el objetivo y el total de eventos capturados (`src/presentation/ui/shared/eventAnnouncement.ts:10-16`, `src/presentation/ui/Panel.tsx:41,181-187`). El mensaje se vacía cuando no hay eventos, de modo que el anuncio no se repite al vaciar la lista.
