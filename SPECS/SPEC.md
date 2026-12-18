# Event Inspector — SPEC.md

Generated: 2026-04-23
Last Updated: 2026-12-17
Status: `in-progress`

---

## Overview

Chrome Extension que captura y muestra eventos DOM en tiempo real. Panel DevTools-style con paleta Nord-inspired.

---

## Changes

### Change: `structural-simplification` ✅ COMPLETED

**Fecha:** 2026-12-17

Plan, specs y evidencia: `odd/tasks/structure-simplification.md`.

#### Tasks

| # | Task | Status |
|---|------|--------|
| 1 | T1 — Andamiaje muerto, exports sin uso, categorías derivadas del catálogo | ✅ |
| 2 | T2 — Una sola fuente de verdad del build | ✅ |
| 3 | T3 — Separación de responsabilidades de la UI | ✅ |
| 4 | T4 — El filtro de categorías filtra de verdad la captura | ✅ |
| 5 | T5 — Un solo highlight, un solo dialecto de selectores, puerto muerto eliminado | ✅ |
| 6 | T6 — Cierre documental (`SPECS/VERIFICATION.md`, `SPECS/SPEC.md`, `AGENTS.md`) | ✅ |
| 7 | T7 — El store es el único dueño de los eventos capturados | ✅ |
| 8 | T8 — El page hook se reinyecta al navegar; interceptor muerto eliminado | ✅ |
| 9 | T9 — Color en una sola fuente, estilos muertos fuera, banco y demo al día | ✅ |

#### Cambios de comportamiento

- La selección de categorías de Settings filtra qué eventos se capturan
  (antes solo cambiaba la etiqueta).
- El highlight del objetivo usa el color configurado en Settings.
- Los selectores mostrados en el panel usan una sola gramática, la misma que
  genera la captura nativa y la de los eventos custom.
- Tras navegar en la pestaña, los eventos custom se vuelven a capturar: el
  page hook se reinstala en el siguiente click en el icono.
- Cerrar el panel reinicia la pausa, de modo que reabrirlo vuelve a capturar.
- Los eventos custom se capturan solo a través del page hook, que corre en el
  contexto de la página.

#### Pendientes a decisión

- La entidad de dominio depende del DOM y del dialecto de selectores.
- El mapeo categoría↔evento es con pérdida: desmarcar un evento deshabilita la
  categoría entera.
- Los eventos dentro de un iframe no se capturan (el hook se inyecta solo en el
  frame principal).

---

### Change: `event-detail-panel` ✅ COMPLETED

Ver archivo `DESIGN.md` para detalles.

---

### Change: `panel-polish` ✅ COMPLETED

**Fecha:** 2026-04-23

#### Tasks

| # | Task | Status |
|---|------|--------|
| 1 | Remover borde de event items | ✅ |
| 2 | Corregir sizing del Native group | ✅ |
| 3 | Agregar animación expand/collapse al panel | ✅ |
| 4 | Agregar botón `(-)` en EventDetailView | ✅ |
| 5 | Agregar animación a botones `(-)` | ✅ |
| 6 | Reducir spacing en Event Path tree | ✅ |

---

### Change: `frontend-design` ✅ COMPLETED

**Fecha:** 2026-04-23

#### Design Decisions

| Aspecto | Valor |
|---------|-------|
| **Paleta** | Nord-inspired |
| **Background** | `#2E3440` |
| **Background Light** | `#3B4252` |
| **Accent** | `#88C0D0` (cyan) |
| **Native / Custom Badge** | native `#A3BE8C` (green), custom `#81A1C1` (blue), same letter color `#1D2430` |
| **Highlight** | `#D08770` (orange) |
| **Danger** | `#BF616A` (red) |
| **Font Mono** | JetBrains Mono, Fira Code |
| **Font UI** | Inter, system-ui |
| **Timing Fast** | 150ms |
| **Timing Normal** | 250ms |
| **Timing Slow** | 400ms |
| **Easing** | cubic-bezier(0.16, 1, 0.3, 1) |

#### Component Specifications

| Component | Height | Padding | Notes |
|-----------|--------|---------|-------|
| EventItem | 32px | 6px 10px | Removido borde |
| GroupHeader | auto | 6px 10px | 6px → alignment |
| EVENT_ITEM_HEIGHT | 32px | - | Virtual scroll |
| ITEM_HEIGHT (tree) | 22px | - | DomTree |
| Tree lineHeight | 1.4 | - | Reducido de 1.8 |
| Panel | 400px | - | expand: 620px |
| VirtualScroll Native | 180px max | - | EventListView |
| VirtualScroll Tree | 280px max | - | DomTree |

#### Animations

| Element | Animation | Trigger |
|---------|-----------|---------|
| Panel expand | max-height + opacity | isExpanded change |
| Detail view enter | translateY + opacity | visible state |
| Detail view exit | translateY + opacity | isExiting state |
| Botón `-` hover | scale(1.1) + shadow | mouseEnter |
| Botón Back hover | translateX(-2px) + shadow | mouseEnter |
| Botón Back leave | translateX(0) | mouseLeave |
| Event Summary hover | borderColor + boxShadow | mouseEnter |
| Event Item hover | background change | mouseEnter |
| Ripple outline | shrink (400ms) → hold on the target (500ms) → gentle fade out (300ms), inset inside the element box | onTargetClick |
| Collapse icon | rotate(90deg) | collapsed state |

---

## Architecture

```
src/
├── domain/entities/EventRecord.ts      # Entity + factory
├── infrastructure/
│   ├── event-capture/
│   │   ├── NativeEventCapture.ts      # addEventListener capture
│   │   └── CustomEventInterceptor.ts  # Hook dispatchEvent
│   ├── store/StateStore.ts            # Pub/sub state
│   └── css-selector/CssSelector.ts     # Selector generator
└── presentation/
    ├── entry/content-script.tsx       # Entry point
    └── ui/Panel.tsx                   # React Panel (todo en uno)
```

---

## Data Model

### EventRecord

```typescript
export interface EventRecord {
  id: string;
  name: string;
  eventType: 'native' | 'custom';
  target: string;           // CSS selector
  targetElement: Element;   // Reference to element
  timestamp: number;
  detail?: unknown;         // Custom event detail
  bubbles?: boolean;
  composedPath?: Element[]; // DOM path from target to window
}
```

---

## Virtual Scroll Configuration

| VirtualScroll | items | itemHeight | maxHeight |
|--------------|-------|------------|-----------|
| EventList Native | EventRecord[] | 32px | 180px |
| EventList Custom | EventRecord[] | 32px | 180px |
| DomTree | Element[] | 22px | 280px |

---

## State Management

```typescript
// Panel state
const [selectedEvent, setSelectedEvent] = useState<EventRecord | null>(null);
const [isExpanded, setIsExpanded] = useState(false);
const [isExiting, setIsExiting] = useState(false);
const [minimized, setMinimized] = useState(false);
const [nativeCollapsed, setNativeCollapsed] = useState(false);
const [customCollapsed, setCustomCollapsed] = useState(true);
```

---

## File: src/presentation/ui/Panel.tsx

### Components (all inline)

- `VirtualScroll<T>` — Generic virtual scroll
- `DomTree` — Event path visualization
- `EventDetailView` — Expanded detail panel
- `EventListItem` — Single event row with hover
- `EventListView` — Group with virtual scroll
- `Panel` — Main component

### Styles

All styles as inline React.CSSProperties with THEME constants.

---

## Pending Features

- [ ] Filter events by type/name
- [ ] Search events
- [ ] Export events to JSON
- [ ] Persist events across page navigation
- [ ] Click tree nodes to highlight element
- [ ] Copy event data to clipboard

---

## Test Scenarios

| Scenario | Expected Result |
|----------|-----------------|
| Click event row | Panel expands with animation |
| Click Back button | Panel collapses smoothly |
| Click `-` button | Panel minimizes to count |
| Click event summary | Ripple animation on target element |
| Hover event item | Background changes |
| Hover `-` button | Scale + shadow animation |
| Long event list | Virtual scroll activates |
| Long composedPath | Virtual scroll in tree |

---

## Header action buttons

| Button | Feedback | Notes |
|--------|----------|-------|
| Clear events | hover + active | title `Clear events` |
| Pause toggle (On/Off) | hover + active | fixed 44×26 box, label centered |
| Minimize / Expand | hover + active | icon swaps, title follows the state |
| Settings (gear) | hover + active | only in the list view |
| Dashboard (home) | hover + active | only in the settings view, returns to the event list |
| Close | hover + active | destructive variant, own scale range |

- Hover: slight scale up + brightness + shadow.
- Active (pressed): scale down + darker brightness, no shadow.
- Every action button exposes a `title` for accessibility and tooltips.
- Titles of the panel sections never contain emojis and never change when the
  view is collapsed.

---

## Collapsible rows

Both the event list groups (Native / Custom) and the settings categories use
the same shared component: `src/presentation/ui/shared/CollapsibleRow.tsx`.

| Element | Contract |
|---------|----------|
| Disclosure | a single native `<button>` with `aria-expanded` + `aria-controls` wraps the chevron and the header content; it is focusable and toggles the section with Enter/Space |
| Chevron | shared SVG icon that rotates 0/90deg, rendered inside the disclosure button |
| Content | mounted only when expanded, hidden with `display: none` otherwise |
| Nested inputs | a control that has to stay outside the disclosure button (the settings category checkbox) is rendered in the `headerControls` slot, so it selects without expanding the section |

- The chevron is a single shared SVG (`src/icons/chevron.icon.tsx`), never a
  text glyph.
- The component is presentation only: the expanded state and the toggle callback
  are owned by the caller.

## Back button

Both the event detail view and the settings view go back with the same shared
component: `src/presentation/ui/shared/BackButton.tsx`.

| Element | Contract |
|---------|----------|
| Icon | `src/icons/back.icon.tsx` (arrow-uturn SVG), never a text glyph |
| Button | real `<button>` with `aria-label="Back"` and `title="Back"` |
| Size | square box of 36×36 (medium) or 30×30 (small) |
| Hover | `translateX(-2px)` + shadow, reset on leave |

## Settings event search

The settings view has a search input next to the back button that narrows the
event list to the events the user wants to mark.

| Element | Contract |
|---------|----------|
| Input | `input[type="search"]` with `aria-label="Search events"` |
| Layout | aligned to the right of the row, 45% of the row width and the same height as the back button (36px) |
| Match | case-insensitive substring on the event name |
| Categories | kept only when at least one of their events matches, otherwise hidden |
| Expansion | while the search is active the matching categories are expanded, so the matching events are visible without clicking |
| Empty result | the list shows `No events match "<query>"` |
| Scope | filters the visible list only, it never changes the selection |

## Event type badges

The `Native` and `Custom` badges share a single style, so the event list group
headers and the event detail summary always look the same.

| Element | Contract |
|---------|----------|
| Style | `badgeStyles.badgeNative` and `badgeStyles.badgeCustom` share one base style |
| Typography | 10px, weight 700, `0.5px` letter spacing, uppercase |
| Width | fixed `minWidth` of 56px, centered text, so both words occupy the same box |
| Letter color | the same text color for both badges |
| Fill | each type keeps its own color: green for native, blue for custom |

## Event detail payload

The custom event payload is rendered as its own block, never inline in the
metadata row.

| Element | Contract |
|---------|----------|
| Layout | the label sits on its own line, the payload block below it, full width |
| Payload | `<pre>` with `white-space: pre-wrap`, so long payloads wrap instead of scrolling sideways |
| JSON strings | a payload that is a string holding JSON is parsed and pretty printed with 2 spaces |
| Objects | pretty printed with `JSON.stringify(detail, null, 2)` |
| Size | `max-height` of 180px with its own scroll |

## Event path without elements

Events dispatched on `document` or on `window` have no element in their
composed path, so the page hook records a readable node for them.

| Element | Contract |
|---------|----------|
| Fallback node | `document` or `window`, shown as the target node of the path |
| Empty path | the tree shows `No DOM path: the event target is not an element` |