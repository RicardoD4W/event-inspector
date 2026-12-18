# SPECS: Settings Panel - Enhanced Event Selection

> **Estado: SUPERADA por la taxonomía de interfaces nativas.**
>
> La agrupación funcional por categorías (`mouse_action_events`, `keyboard_events`,
> `form_events`…) ya no existe: los eventos nativos de Settings se agrupan por la
> interfaz DOM del evento, siguiendo la cadena de herencia
> (`Event > UIEvent > MouseEvent > PointerEvent`).
>
> Contrato vigente: [`SPEC.md`](./SPEC.md) → «Taxonomía de interfaces nativas» y
> «Contrato de configuración». Plan de la feature:
> `odd/tasks/native-event-interface-taxonomy.md`.
>
> Este documento se conserva como registro de las decisiones de la selección
> granular que siguen vigentes (auto-guardado, contador, sin botón de guardar).
> La lista de criterios de aceptación del final es histórica: describe el
> contrato de la agrupación funcional, ya sustituida, y no se vuelve a
> verificar contra la implementación actual.

## Change: Enhanced Settings with granular event selection

### Summary

Agregar selección granular de eventos por grupo, con:

- Filas desplegables (una por interfaz del árbol)
- Selección individual de eventos
- Contador "X/Y" en vez de cantidad total
- Auto-guardado de posición al cerrar panel

---

## Requirements

### 1. Filas Desplegables (Expand/Collapse)

- Cada interfaz del árbol tiene un chevron/expand icon a la izquierda
- **Por defecto: la interfaz raíz (`Event`) expandida, las anidadas colapsadas**
- Click en la fila completa o en el chevron → expande/colapsa
- La fila de interfaz muestra su interfaz padre como `extends <parent>`

### 2. Selección Granular de Eventos

**Lógica de selección:**

| Acción | Resultado |
| --- | --- |
| Casilla de interfaz marcada | Todos los eventos de su subárbol se marcan |
| Casilla de interfaz desmarcada | Todos los eventos de su subárbol se desmarcan |
| Casilla en evento individual | Solo ese evento queda marcado o desmarcado |
| Desmarcar un evento de un subárbol completo | La casilla de la interfaz queda en estado indeterminado (selección parcial) |

**Semántica:**

- Interfaz marcada = "todos los eventos del subárbol seleccionados" (X/Y = Y/Y)
- Interfaz desmarcada = "selección parcial o ninguno" (X/Y < Y/Y)

### 3. Contador de Eventos

- Formato: **"X/Y"** donde:
  - **X** = cantidad de eventos marcados en el subárbol de la interfaz
  - **Y** = total de eventos del subárbol
- Ejemplos: `"0/6"`, `"4/6"`, `"6/6"`

### 4. Auto-guardado de Posición

- **Eliminar** el botón "Save Current Position"
- **Guardar automáticamente** al hacer click en **X** (cerrar panel)
- No hay acción del usuario necesaria

### 5. Sin Botón Save

- **Eliminar** el botón "Save Settings"
- Guardar **inmediatamente** al marcar/desmarcar cualquier checkbox
- Feedback visual: cambiar color del checkbox brevemente

### 6. Eventos Habilitados por Defecto

Los valores por defecto se guardan por **nombre de evento**, no por identificador
de grupo: `DEFAULT_ENABLED_EVENTS` en `src/domain/entities/AppConfig.ts` los
deriva de los grupos heredados por defecto
(`LEGACY_DEFAULT_CATEGORY_IDS`, en `src/domain/entities/LegacyEventCategories.ts`)
y los persiste ya resueltos como nombres de evento.

---

## Architecture

### Files to Create/Modify

| File | Action |
| --- | --- |
| `SPECS/archive/settings-enhanced/settings-enhanced.md` | CREATE - this spec (SUPERADA) |
| `src/domain/entities/NativeEventInterfaces.ts` | CREATE - catálogo de interfaces nativas (MDN), única fuente de verdad del agrupamiento |
| `src/application/nativeInterfaces.ts` | CREATE - constructor del árbol, coleta del subárbol y filtro de búsqueda |
| `src/presentation/ui/pages/Settings/InterfaceTree.tsx` | CREATE - árbol anidado de filas desplegables |
| `src/presentation/ui/SettingsPanel.tsx` | MODIFY - sección «Native Events» con el árbol |
| `src/presentation/ui/Panel.tsx` | MODIFY - remove save button, add auto-save on close |
| `src/infrastructure/store/ConfigStore.ts` | MODIFY - persistencia por nombre de evento y migración heredada |

---

## UI/UX Specification

### Interface Row (Collapsed)

```text
[▶] [checkbox] [Interface Label...............] [extends Parent] [X/Y]
```

- ▶ = chevron right/expand icon (cambia a ▼ cuando expandido)
- Checkbox = marca/desmarca todo el subárbol de la interfaz
- `extends Parent` = interfaz padre, ausente en la raíz
- X/Y = "0/6", "4/6", "6/6"

### Interface Row (Expanded)

```text
[▼] [checkbox] [Interface Label...............] [extends Parent] [X/Y]
├── [▶] [checkbox] [Child Interface..........] [X/Y]
├── [checkbox] event1
├── [checkbox] event2
├── [checkbox] event3
└── [checkbox] event4
```

### Behavior Flow

```text
User clicks interface checkbox
  ├── → mark/unmark ALL events of the subtree
  ├── → update counters X/Y (the subtree and its ancestors)
  └── → save immediately to chrome.storage

User clicks individual event
  ├── → mark/unmark ONLY that event
  ├── → update counters X/Y
  ├── → the interface checkbox becomes indeterminate when the selection is partial
  └── → save immediately to chrome.storage
```

---

## Acceptance Criteria

- [ ] La interfaz raíz empieza expandida y las anidadas colapsadas
- [ ] Click en una interfaz marca/desmarca todos los eventos de su subárbol
- [ ] Contador muestra "X/Y" formato correcto, sobre el subárbol
- [ ] Selección individual actualiza el contador correctamente
- [ ] Una selección parcial deja la casilla de la interfaz indeterminate
- [ ] La fila de interfaz muestra `extends <interfaz padre>`
- [ ] La búsqueda filtra por nombre de interfaz o de evento
- [ ] Cambios se guardan automáticamente en storage
- [ ] No hay botón "Save Settings" visible
- [ ] Posición se guarda al hacer click en X (cerrar)
- [ ] La configuración persistida guarda nombres de evento

---

## Questions Answered

1. ✅ Guardar posición: **al cerrar panel (click en X)**
2. ✅ Estado inicial: **la raíz expandida, las anidadas colapsadas**
3. ✅ Persistencia: **inmediata** al marcar/desmarcar
4. ✅ Posición: **al cerrar panel**, no en drag
5. ✅ Agrupación: la taxonomía funcional de categorías queda **superada** por la
   taxonomía de interfaces nativas (`SPEC.md`)
