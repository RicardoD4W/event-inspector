/**
 * Focus styles - Presentation Layer
 *
 * The panel renders every style as an inline CSSProperties object, so
 * pseudo-classes such as :focus-visible cannot be declared by the
 * components. These rules are injected as a stylesheet scoped to the panel
 * container, so they never leak into the inspected page.
 */

import { THEME } from "../theme";

export const PANEL_CONTAINER_SELECTOR = "#event-inspector-container";

export const FOCUS_STYLE_TEXT = [
  `${PANEL_CONTAINER_SELECTOR} :focus-visible {`,
  `  outline: 2px solid ${THEME.accent};`,
  `  outline-offset: 2px;`,
  `}`,
  `@media (prefers-reduced-motion: reduce) {`,
  `  ${PANEL_CONTAINER_SELECTOR} *,`,
  `  ${PANEL_CONTAINER_SELECTOR} *::before,`,
  `  ${PANEL_CONTAINER_SELECTOR} *::after {`,
  `    transition-duration: 0.01ms !important;`,
  `    animation-duration: 0.01ms !important;`,
  `    animation-iteration-count: 1 !important;`,
  `  }`,
  `}`,
].join("\n");
