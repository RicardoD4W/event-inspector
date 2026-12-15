# SPECS: Clean Architecture Refactor

## Change: Reorganizar estructura de archivos

---

## Target Structure

```
src/presentation/ui/
├── theme.ts                    # Theme centralizado
├── styles/
│   └── components.ts        # Estilos base
├── hooks/
│   └── useNavigation.ts     # Hook navegación
├── shared/                   # Componentes compartidos
│   ├── Header.tsx
│   └── BackButton.tsx
├── pages/                    # Pages de la app
│   ├── EventList/
│   │   ├── EventList.tsx
│   │   └── styles.ts
│   ├── EventDetail/
│   │   ├── EventDetail.tsx
│   │   └── styles.ts
│   └── Settings/
│       ├── Settings.tsx
│       └── styles.ts
└── components/              # Componentes reutilizables
    └── VirtualScroll.tsx
```

---

## Acceptance Criteria

- [ ] Estructura de carpetas correcta
- [ ] Cada page en su carpeta con estilos separados
- [ ] Componentes shared en /shared
- [ ] Imports actualizados
- [ ] Build passing