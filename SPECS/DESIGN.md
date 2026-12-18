# Event Inspector — DESIGN.md

Generated: 2026-04-23
Last Updated: 2026-04-23

---

## Design System

### Palette (Nord-Inspired)

```typescript
const THEME = {
  // Backgrounds
  bg: "#2E3440",        // Panel background
  bgLight: "#3B4252",   // Items, headers
  bgDark: "#1D2430",    // Header background
  
  // Foregrounds
  fg: "#ECEFF4",        // Primary text
  fgMuted: "#D8DEE9",   // Secondary text
  fgDim: "#8899A6",     // Tertiary text, timestamps
  
  // Accents
  accent: "#88C0D0",      // Cyan - title
  accentGreen: "#A3BE8C", // Green - native events
  accentBlue: "#81A1C1",  // Blue - custom events
  accentOrange: "#D08770",// Orange - highlight, ripple
  accentRed: "#BF616A",   // Red - close button
  
  // Borders
  border: "#4C566A",
  borderLight: "#5E6578",
  
  // Shadows
  shadow: "rgba(0, 0, 0, 0.4)",
};
```

### Typography

```typescript
const THEME = {
  fontMono: "'JetBrains Mono', 'Fira Code', 'Consolas', monospace",
  fontUI: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif",
};
```

- **Font loading:** JetBrains Mono via Google Fonts in `bootstrap.ts`

### Animation Timings

```typescript
const TIMING = {
  fast: "150ms",
  normal: "250ms",
  slow: "400ms",
  easing: "cubic-bezier(0.16, 1, 0.3, 1)", // Spring-like
};
```

---

## Layout

### Panel Dimensions

| State | Width | Height |
|-------|-------|--------|
| Default | 400px | 400px (max) |
| Expanded | 440px | 620px (max) |

### Spacing Scale

| Element | Value |
|---------|-------|
| Panel padding | 12px |
| Header padding | 12px 16px |
| Group header padding | 6px 10px |
| Event item padding | 6px 10px |
| Detail view padding | 16px |
| Tree node indent | 14px |

---

## Component Specifications

### VirtualScroll

Generic component for efficient rendering of long lists.

```typescript
interface VirtualScrollProps<T> {
  items: T[];
  itemHeight: number;
  maxHeight?: number;    // default: 300
  renderItem: (item: T, index: number) => React.ReactNode;
  emptyMessage?: string;  // default: "No items"
}
```

**Uses:** Absolute positioning with calculated height

### EventListView

Group wrapper with collapse toggle and virtual scroll.

```typescript
interface EventListViewProps {
  events: EventRecord[];
  collapsed: boolean;
  onToggle: () => void;
  onEventClick: (event: EventRecord) => void;
  type: "native" | "custom";
}
```

### EventDetailView

Expanded detail panel with:

- Back button (arrow icon, `src/icons/back.icon.tsx`)
- Minimize button (-)
- Event summary (clickable to highlight)
- Metadata section
- DOM tree visualization

```typescript
interface EventDetailViewProps {
  event: EventRecord;
  onBack: () => void;
  onMinimize: () => void;
  onTargetClick: (element: Element) => void;
  isExiting?: boolean;
}
```

### DomTree

Renders `composedPath` as indented tree.

```typescript
ITEM_HEIGHT = 22px;
lineHeight = 1.4;
maxHeight = 280px;

// First item (target) is highlighted green
```

---

## Animations

### Panel Expand/Collapse

```typescript
panel: {
  maxHeight: "400px",
  opacity: 1,
  transition: `max-height ${TIMING.slow} ${TIMING.easing}, opacity ${TIMING.normal} ${TIMING.easing}`,
},
panelExpanded: {
  maxHeight: "620px",
},
```

### Detail View Enter/Exit

```typescript
detailView: {
  opacity: 0,
  transform: "translateY(-12px)",
  transition: `opacity ${TIMING.normal} ${TIMING.easing}, transform ${TIMING.normal} ${TIMING.easing}`,
},
detailViewVisible: {
  opacity: 1,
  transform: "translateY(0)",
},
detailViewExiting: {
  opacity: 0,
  transform: "translateY(-8px)",
  transition: `opacity ${TIMING.fast} ease, transform ${TIMING.fast} ease`,
},
```

### Button Hover Animations

**Minimize Button:**
```typescript
onMouseEnter: {
  transform: "scale(1.1)",
  boxShadow: `0 2px 8px ${THEME.shadow}`,
  background: THEME.border,
}
onMouseLeave: {
  transform: "scale(1)",
  boxShadow: "none",
  background: THEME.bgLight,
}
```

**Back Button:**
```typescript
onMouseEnter: {
  transform: "translateX(-2px)",
  boxShadow: `0 4px 12px ${THEME.shadow}`,
}
```

### Ripple Outline Animation

Triggered when clicking event summary to highlight target element.

```typescript
// Creates a border element that shrinks from 1.15x to 1x size
const startScale = 1.15;
const duration = 400;
const fadeStart = 0.6; // Start fading at 60%
const highlightInset = 8; // Box is drawn inside the element border box

// Uses requestAnimationFrame for smooth animation
// The box tracks the element rect on every frame, so it lands
// on the element even while the smooth scroll is still running
// Timeline: shrink (400ms) -> hold on the target (500ms) -> fade out (300ms)
```

---

## States

### Panel States

```
LIST → EXPANDING → DETAIL → COLLAPSING → LIST
                ↑______________↓ (via minimize)
```

### State Variables

```typescript
const [minimized, setMinimized] = useState(false);
const [nativeCollapsed, setNativeCollapsed] = useState(false);
const [customCollapsed, setCustomCollapsed] = useState(true);
const [selectedEvent, setSelectedEvent] = useState<EventRecord | null>(null);
const [isExpanded, setIsExpanded] = useState(false);
const [isExiting, setIsExiting] = useState(false);
```

---

## Accessibility

### Current Implementation

- Cursor pointer on interactive elements
- User-select disabled on group headers
- Transition on focus states
- Semantic button elements

### Needs Improvement

- [x] ARIA labels on buttons — `aria-label` en la búsqueda, el botón de volver y
      los nodos del árbol; `aria-expanded` + `aria-controls` en las filas
      desplegables
- [x] Keyboard navigation (Tab, Enter, Escape) — los controles son `<button>`
      nativos (Tab y Enter) y el resumen del evento es enfocable con
      `role="button"`, `tabIndex={0}` y activación con Enter o Espacio; no hay
      atajo de Escape
- [ ] Focus visible styles — los estilos del panel no definen `:focus-visible`
- [ ] Screen reader announcements — no hay región `aria-live` que anuncie los
      eventos capturados

---

## Performance Considerations

### Virtual Scroll Benefits

- Only renders visible items + buffer
- Handles 1000+ events without lag
- Memory efficient for long event lists

### Optimization Notes

- Event items use 32px height (predictable)
- Tree items use 22px height (compact)
- Animations use CSS transitions (GPU accelerated)
- RAF for ripple animation (smooth 60fps)

---

## File: src/presentation/ui/Panel.tsx

### Line Count: ~950

### Imports

```typescript
import { useState, useCallback, useEffect } from "react";
import type { EventRecord } from "../../domain/entities/EventRecord";
import { getCssSelector } from "../../infrastructure/css-selector/CssSelector";
```

### Components (all inline)

1. `VirtualScroll<T>` (lines 76-124)
2. `DomTree` (lines 130-150)
3. `EventDetailView` (lines 154-250)
4. `EventListItem` (lines 257-280)
5. `EventListView` (lines 286-315)
6. `Panel` (lines 321-470)

### Constants

- `THEME` — Colors, fonts
- `TIMING` — Animation timings
- `EVENT_ITEM_HEIGHT = 32`
- `ITEM_HEIGHT (tree) = 22`
- `formatTime` — Timestamp formatter

---

## Future Improvements

1. **Keyboard Navigation**
   - Tab through events
   - Enter to expand
   - Escape to go back/minimize

2. **Search/Filter**
   - Filter by event type
   - Search by name or target

3. **Copy/Export**
   - Copy event data
   - Export to JSON

4. **Persistence**
   - Store events across page navigation
   - IndexedDB for history

5. **Tree Interactions**
   - Click node to highlight element
   - Show element info on hover