# SPECS: Settings Panel - Enhanced Event Selection

## Change: Enhanced Settings with granular event selection

### Summary
Agregar selección granular de eventos por categoría con:
- Categorías desplegables (colapsadas por defecto)
- Selección individual de eventos
- Contador "X/Y" en vez de cantidad total
- Auto-guardado de posición al cerrar panel

---

## Requirements

### 1. Categorías Desplegables (Expand/Collapse)

- Cada categoría tiene un chevron/expand icon a la izquierda
- **Por defecto: todas las categorías colapsadas**
- Click en la fila completa o en el chevron → expande/colapsa

### 2. Selección Granular de Eventos

**Lógica de selección:**

| Acción | Resultado |
|--------|-----------|
| Checkbox de categoría marcado | Todos los eventos de esa categoría se marcan |
| Checkbox de categoría desmarcado | Todos los eventos de esa categoría se desmarcan |
| Checkbox en evento individual (desde categoría desmarcada) | Solo ese evento queda marcado |
| Desmarcar evento individual (desde categoría marcada) | La categoría principal también se desmarca |
| Seleccionar todos los eventos individuales de una categoría | La categoría principal se marca automáticamente |

**Semántica:**
- Categoría marcada = "todos los eventos seleccionados" (X/Y = Y/Y)
- Categoría desmarcada = "selección parcial o ninguno" (X/Y < Y/Y)

### 3. Contador de Eventos

- Formato: **"X/Y"** donde:
  - **X** = cantidad de eventos marcados en esa categoría
  - **Y** = total de eventos en esa categoría
- Ejemplos: `"0/6"`, `"4/6"`, `"6/6"`

### 4. Auto-guardado de Posición

- **Eliminar** el botón "Save Current Position"
- **Guardar automáticamente** al hacer click en **X** (cerrar panel)
- No hay acción del usuario necesaria

### 5. Sin Botón Save

- **Eliminar** el botón "Save Settings"
- Guardar **inmediatamente** al marcar/desmarcar cualquier checkbox
- Feedback visual: cambiar color del checkbox brevemente

### 6. Categorías Habilitadas por Defecto

Las siguientes categorías vienen **marcadas** pero **colapsadas**:

```typescript
const DEFAULT_ENABLED_CATEGORIES: EventCategory[] = [
  "mouse_action_events",   // 6 eventos
  "keyboard_events",    // 3 eventos
  "form_events",       // 7 eventos
  "drag_and_drop_events", // 7 eventos
  "focus_events",     // 4 eventos
];
```

---

## Architecture

### Files to Create/Modify

| File | Action |
|------|--------|
| `SPECS/settings-enhanced.md` | CREATE - this spec |
| `src/presentation/ui/SettingsPanel.tsx` | MODIFY - full rework |
| `src/presentation/ui/Panel.tsx` | MODIFY - remove save button, add auto-save on close |
| `src/infrastructure/store/ConfigStore.ts` | MODIFY - add save on close handler |

---

## UI/UX Specification

### Category Row (Collapsed)

```
[▶] [checkbox] [Category Label...............] [X/Y]
```

- ▶ = chevron right/expand icon (cambia a ▼ cuando expandido)
- Checkbox = marca/desmarca toda la categoría
- X/Y = "0/6", "4/6", "6/6"

### Category Row (Expanded)

```
[▼] [checkbox] [Category Label...............] [X/Y]
├── [checkbox] event1
├── [checkbox] event2
├── [checkbox] event3
└── [checkbox] event4
```

### Behavior Flow

```
User clicks category checkbox
  ├── → mark/unmark ALL events in category
  ├── → update counter X/Y
  └── → save immediately to chrome.storage

User clicks individual event
  ├── → mark/unmark ONLY that event
  ├── → update counter X/Y
  ├── → IF event marked AND all in category marked → keep category checked
  ├── → IF event unmarked AND category was fully marked → unmark category
  └── → save immediately to chrome.storage
```

---

## Acceptance Criteria

- [ ] Todas las categorías inician colapsadas
- [ ] Click en categoría marca/desmarca todos sus eventos
- [ ] Contador muestra "X/Y" formato correcto
- [ ] Selección individual actualiza contador correctamente
- [ ] Desmarcar 1 evento desde categoría completa desmarca la categoría
- [ ] Cambios se guardan automáticamente en storage
- [ ] No hay botón "Save Settings" visible
- [ ] Posición se guarda al hacer click en X (cerrar)
- [ ] Categorías por defecto: mouse_action, keyboard, form, drag_and_drop, focus

---

## Questions Answered

1. ✅ Guardar posición: **al cerrar panel (click en X)**
2. ✅ Categorías por defecto: **colapsadas**, con las 5 categorías marcadas
3. ✅ Persistencia: **inmediata** al marcar/desmarcar
4. ✅ Posición: **al cerrar panel**, no en drag