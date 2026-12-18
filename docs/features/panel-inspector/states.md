---
title: Panel de inspección — estados
owner: TBD
sources:
  - src/presentation/ui/hooks/useNavigation.ts
  - src/presentation/ui/Panel.tsx
  - src/presentation/ui/PanelHost.tsx
verified: 035211c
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

- **La animación de «volver» retrasa el cambio de vista**: `handleBack` espera `EXIT_DELAY_MS` antes de llamar a `goBack` (`src/presentation/ui/Panel.tsx:134-140`). Durante ese intervalo la vista sigue siendo `detail` o `settings` con la animación de salida aplicada.
- **Minimizar no cancela la captura**: el contenido se oculta pero la captura sigue activa y el registro sigue creciendo (`src/presentation/ui/Panel.tsx:234`).
- **`detail` sin evento seleccionado no renderiza nada**: `renderActiveView` devuelve `null` si `selectedEvent` es `null` (`src/presentation/ui/Panel.tsx:192`). El estado es alcanzable solo por una transición interna, no desde la UI.
- **La posición del panel no se guarda al moverlo**: solo se persiste al cerrar el panel (`savePanelPosition` en `handleClose`, `src/presentation/ui/Panel.tsx:118-121`).
