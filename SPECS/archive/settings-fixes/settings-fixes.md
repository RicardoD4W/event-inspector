# SPECS: Settings Panel - Fixes

## Change: Ajustes finales

---

## Requirements

### 1. Título del panel

- Título completo siempre visible: **"Event Inspector"**, **"Event Detail"**, **"Settings"**
- Sin emojis en los títulos
- El título **no cambia** al contraer ni al expandir: el estado lo comunica el
  icono del botón (contraer/expandir)

### 2. BackButton en Settings

- NO debe ocupar todo el ancho
- Debe ocupar solo lo que ocupe su contenido
- Estilo: inline-block, no stretch

### 3. Botón minimize en Settings

- **Agregar** botón de maximizar/minimizar en la screen de Settings
- Mismo comportamiento que en Event List

---

## Files to Modify

| File | Action |
|------|--------|
| `SPECS/archive/settings-fixes/settings-fixes.md` | CREATE - this spec |
| `src/presentation/ui/Panel.tsx` | Fix title + add minimize in settings |
| `src/presentation/ui/SettingsPanel.tsx` | Fix BackButton width |
| `src/presentation/ui/BackButton.tsx` | Add inline prop |

---

## Acceptance Criteria

- [x] Title stays "Event Inspector" when minimized (no emoji)
- [x] BackButton in Settings fits content only, not full width
- [x] Settings has minimize button in header

## Estado (verificado)

- El boton de minimizar/contraer de la cabecera contrae **la vista actual** en las
  tres vistas (lista, detalle y settings): queda solo la cabecera.
- El **titulo no cambia** al contraer ni al expandir (`Event Inspector`,
  `Event Detail`, `Settings`) y **no lleva emojis**: el estado se comunica con el
  icono del boton (contraer/expandir).
- Al contraer, la cabecera pierde su `border-bottom`: sin contenido debajo, esa
  linea se ve como un borde suelto en la base de la píldora.
- Al cambiar de vista (abrir settings, abrir un evento, volver a la lista) el
  estado de collapse se reinicia: la vista nueva se muestra desplegada.
- Cobertura automatica: `pnpm test` (39 checks en jsdom) verifica el colapso y
  la expansion en las tres vistas.
