# SPECS: Clean Architecture Refactor

## Change: Reorganizar estructura de archivos

---

## Target Structure

Actualizado: 2026-12-17 (refactor estructural T1-T6).

```text
src/
├── domain/entities/          # AppConfig, EventCategories, EventRecord (sin dependencias)
├── application/               # categories.ts (mapeo categoría <-> evento)
├── infrastructure/
│   ├── css-selector/          # CssSelector.ts (un único dialecto de selectores)
│   ├── event-capture/         # NativeEventCapture.ts, CustomEventInterceptor.ts
│   └── store/                 # ConfigStore.ts, StateStore.ts
├── presentation/
│   ├── entry/                 # content-script.tsx
│   └── ui/
│       ├── Panel.tsx          # Vista principal del panel
│       ├── PanelHost.tsx      # Contenedor, root React y suscripción al store
│       ├── SettingsPanel.tsx  # Vista de ajustes
│       ├── CaptureBridge.ts   # Puente entre captura, page hook y panel
│       ├── pages/EventDetail/ # EventDetail.tsx, EventPath.tsx, formatDetail.ts
│       ├── pages/EventList/   # EventList.tsx, EventListItem.tsx
│       ├── shared/            # BackButton, CollapsibleRow, Header, HighlightHint,
│       │                      # ScrollList, formatTime, highlightGeometry, highlightTarget
│       ├── hooks/             # useCategorySelection, useNavigation, useViewTransition
│       ├── styles/            # components.ts (estilos agrupados), layout.ts (constantes)
│       └── theme.ts           # Tokens de tema
├── icons/                     # Iconos importados por los componentes
├── background.ts              # Service worker
├── bootstrap.ts               # Precarga de fuentes
└── page-hook.js               # Hook en el contexto de la página
```

La dirección de dependencias es hacia dentro: `presentation` ->
`infrastructure` -> `application` -> `domain`. El dominio no importa nada del
resto.

---

## Acceptance Criteria

- [x] Estructura de carpetas correcta (capas domain -> application -> infrastructure -> presentation)
- [x] Cada page en su carpeta (pages/EventDetail, pages/EventList); los estilos viven centralizados en `styles/components.ts`
- [x] Componentes shared en /shared
- [x] Imports actualizados
- [x] Build passing