# Event Inspector — SPEC.md

Generated: 2026-04-23
Last Updated: 2026-12-18
Status: `in-progress`

---

## Overview

Chrome Extension que captura y muestra eventos DOM en tiempo real. Panel DevTools-style con paleta Nord-inspired.

---

## Changes

### Change: `native-event-interface-taxonomy` ✅ COMPLETED

**Fecha:** 2026-12-18

Plan, specs y evidencia: `odd/tasks/native-event-interface-taxonomy.md`.

#### Tasks

| # | Task | Status |
|---|------|--------|
| 1 | T1 — Catálogo de interfaces nativas en el dominio | ✅ |
| 2 | T2 — Retiro de la taxonomía funcional | ✅ |
| 3 | T3 — Settings como árbol anidado de filas desplegables | ✅ |
| 4 | T4 — Persistencia por nombre de evento con migración de la configuración heredada | ✅ |
| 5 | T5 — Filtro de captura derivado de los nombres de evento | ✅ |
| 6 | T6 — Tests del árbol, del catálogo, de la migración y de Settings | ✅ |
| 7 | T7 — Cierre documental (esta spec, la guía del agente y la spec heredada de Settings) | ✅ |

#### Cambios de comportamiento

- Los eventos nativos de Settings se agrupan por la interfaz DOM del evento
  (MDN), siguiendo la cadena de herencia: `Event > UIEvent > MouseEvent >
  PointerEvent`. La taxonomía funcional anterior (Document, Mouse Actions,
  Hover, Touch, Media, WebSocket, Worker, IndexedDB…) desaparece.
- Cada fila de interfaz es desplegable y lleva su propia casilla, que marca y
  desmarca todos los eventos de su subárbol; cada evento conserva su casilla.
- La selección se persiste por nombre de evento (`enabledEvents`), no por
  identificador de grupo (`enabledCategories`).
- La configuración heredada se migra una sola vez, al cargarla: cada
  identificador de categoría se resuelve a sus eventos.
- El filtro de captura se deriva directamente de los nombres de evento
  habilitados.

---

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

#### Limitaciones conocidas (aceptadas)

- La entidad de dominio depende del DOM y del dialecto de selectores: el evento
  conservado mantiene la referencia al elemento (`targetElement: Element`).
- Los eventos dentro de un iframe no se capturan (el hook se inyecta solo en el
  frame principal).

Ambas se aceptan tal cual y quedan registradas como limitaciones conocidas. El
mapeo categoría↔evento con pérdida ya no aplica: la configuración persistida
guarda nombres de evento (`enabledEvents`), así que desmarcar un evento no
deshabilita su grupo.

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

## Roadmap — funcionalidades futuras

Ninguna de estas pertenece al cierre actual: son ampliaciones del producto, no
trabajo pendiente de las features abiertas.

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
| Pause toggle (On/Off) | hover + active | 44px wide, label centered, same height as the other header actions |
| Minimize / Expand | hover + active | icon swaps, title follows the state |
| Settings (gear) | hover + active | only in the list view |
| Dashboard (home) | hover + active | only in the settings view, returns to the event list |
| Close | hover + active | destructive variant, own scale range |

- Hover: slight scale up + brightness + shadow.
- Active (pressed): scale down + darker brightness, no shadow.
- Every action button exposes a `title` for accessibility and tooltips.
- All the header action buttons share the same height: the actions row stretches
  them equally and none of them sets its own height.
- Titles of the panel sections never contain emojis and never change when the
  view is collapsed.

---

## Collapsible rows

Both the event list groups (Native / Custom) and the settings interface rows use
the same shared component: `src/presentation/ui/shared/CollapsibleRow.tsx`.

| Element | Contract |
|---------|----------|
| Disclosure | a single native `<button>` with `aria-expanded` + `aria-controls` wraps the chevron and the header content; it is focusable and toggles the section with Enter/Space |
| Chevron | shared SVG icon that rotates 0/90deg, rendered inside the disclosure button |
| Content | mounted only when expanded, hidden with `display: none` otherwise |
| Nested inputs | a control that has to stay outside the disclosure button (the settings interface checkbox) is rendered in the `headerControls` slot, so it selects without expanding the section |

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
native event tree to the interfaces and events the user wants to mark.

| Element | Contract |
|---------|----------|
| Input | `input[type="search"]` with `aria-label="Search events"` |
| Layout | aligned to the right of the row, 45% of the row width and the same height as the back button (36px) |
| Match | case-insensitive substring on the interface name or on the event name |
| Interfaces | kept when the interface name matches or when at least one of its events matches; the ancestors of a matching interface are kept too, so the path to it stays visible |
| Expansion | while the search is active the matching interfaces are expanded, so the matching events are visible without clicking |
| Empty result | the list shows `No events match "<query>"` |
| Scope | filters the visible list only, it never changes the selection |

## Taxonomía de interfaces nativas

La lista de eventos nativos de Settings se agrupa por la interfaz DOM a la que
pertenece cada evento, con MDN como fuente de verdad. La jerarquía es la
cadena de herencia de las interfaces, de modo que cada evento aparece una sola
vez, en la interfaz más específica que lo documenta.

| Elemento | Contrato |
|----------|---------|
| Catálogo | `src/domain/entities/NativeEventInterfaces.ts`: cada entrada es `{ name, parent, events }`, con la interfaz padre y los eventos que MDN documenta como instancias suyas |
| Árbol | `buildNativeInterfaceTree()` (capa de aplicación) construye el árbol de herencia a partir del catálogo; la vista no mantiene ninguna lista de grupos propia |
| Raíz | `Event`; de ahí cuelgan `UIEvent` y las interfaces que heredan directamente de `Event` (ClipboardEvent, AnimationEvent, MessageEvent, StorageEvent, …) |
| Niveles | interfaz > interfaz > … > evento, con un nivel desplegable por interfaz |
| Casilla de interfaz | marca y desmarca todos los eventos de su subárbol, y queda indeterminate cuando la selección es parcial |
| Casilla de evento | conserva su propia casilla, independiente del resto del subárbol |
| Fila de evento | comparte la identidad visual del registro del log (`eventStyles.eventItem`): fondo `bgLight`, radio `6px`, nombre en monoespaciada semibold (`fg`) y hover más claro (`border`); conserva su casilla, su contenido y sus medidas |
| Fila de interfaz | misma conducta visual que la fila de evento: fondo `bgLight`, radio `6px`, etiqueta de interfaz en monoespaciada semibold (`fg`) y hover más claro (`border`); el estado de selección se lee en la casilla y en el color del contador, no en el fondo |
| Separación | las filas llevan `4px` de margen inferior, para que no queden pegadas entre sí |
| Sangría | cada nivel se desplaza exactamente `10px` respecto al anterior (`INTERFACE_INDENT_STEP`): el nivel 0 arranca en el margen del panel, y las filas de evento quedan en el mismo nivel que las interfaces hijas de su propia interfaz |
| Ancho de las cajas | todas las cajas terminan en el mismo borde derecho: la sangría se aplica con `margin-left` en cada fila, y el contenido de cada interfaz no aplica relleno lateral (`padding-left` / `padding-right` a 0) |
| Contador | `seleccionados/total` sobre los eventos del subárbol, no solo sobre los propios de la fila |
| Padre | la fila muestra `extends <interfaz padre>`; la raíz no muestra padre |
| Expansión inicial | la interfaz raíz empieza expandida; las anidadas, colapsadas |
| Búsqueda | filtra por nombre de interfaz o por nombre de evento, conservando la ascendencia de lo que coincide |

- El catálogo del dominio es la única fuente de verdad del agrupamiento: si
  cambia la taxonomía, cambia `NativeEventInterfaces.ts`, no la vista.
- La jerarquía decide la forma del árbol: cada nodo se inserta bajo su interfaz
  padre, de modo que `PointerEvent` cuelga de `MouseEvent` y `MouseEvent` de
  `UIEvent`.
- El árbol se dibuja en `src/presentation/ui/pages/Settings/InterfaceTree.tsx` y
  el filtro de captura consume los mismos nombres de evento que la vista
  muestra.

## Contrato de configuración

La configuración persistida vive en `chrome.storage.local`, bajo la clave
`event-inspector-config`, y es responsabilidad de `ConfigStore`.

| Elemento | Contrato |
|----------|---------|
| Formato | `AppConfig` = `{ panelPosition, enabledEvents, highlightColor }` |
| Selección | `enabledEvents` es una lista de **nombres de evento** (los mismos strings que aparecen en la fila del evento), no de identificadores de grupo |
| Persistencia | `saveEnabledEvents()` guarda la lista ordenada de nombres; cada cambio de casilla se guarda de inmediato |
| Defecto corregido | una selección parcial sobrevive a la recarga, porque lo que se guarda son eventos concretos y no el estado de un grupo |

### Migración de la configuración heredada

| Entrada | Resultado |
|---------|-----------|
| Configuración con `enabledEvents` | se usa tal cual |
| Configuración heredada con `enabledCategories` | se resuelve una sola vez a nombres de evento con `legacyCategoriesToEvents()` y el catálogo heredado (`src/domain/entities/LegacyEventCategories.ts`) |
| Configuración ausente | se siembra con `DEFAULT_CONFIG` |

- El catálogo heredado existe solo para la migración: no agrupa nada y no se
  usa para el filtro de captura.
- La migración ocurre al normalizar la configuración, tanto en la lectura
  inicial como en los cambios notificados por `chrome.storage`.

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