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
].join("\n");
