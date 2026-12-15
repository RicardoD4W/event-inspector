# SPECS: Settings Panel - Fixes

## Change: Ajustes finales

---

## Requirements

### 1. Título cuando minimized
- Mostrar: **"Event Inspector ⚡"** (no solo "⚡")
- Formato completo incluso cuando el panel está contraído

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
| `SPECS/settings-fixes.md` | CREATE - this spec |
| `src/presentation/ui/Panel.tsx` | Fix title + add minimize in settings |
| `src/presentation/ui/SettingsPanel.tsx` | Fix BackButton width |
| `src/presentation/ui/BackButton.tsx` | Add inline prop |

---

## Acceptance Criteria

- [ ] Title shows "Event Inspector ⚡" when minimized
- [ ] BackButton in Settings fits content only, not full width
- [ ] Settings has minimize button in header