/**
 * Outline highlight - Presentation Layer
 *
 * Marks an element with a temporary outline so the user can see which
 * node the inspected event comes from.
 */

import { HIGHLIGHT_OUTLINE } from "../theme";

export function outlineHighlight(element: HTMLElement): void {
  element.scrollIntoView({ behavior: "smooth", block: "center" });
  element.style.outline = `${HIGHLIGHT_OUTLINE.width} solid ${HIGHLIGHT_OUTLINE.color}`;
  element.style.outlineOffset = HIGHLIGHT_OUTLINE.offset;
  setTimeout(() => {
    element.style.outline = "";
    element.style.outlineOffset = "";
  }, HIGHLIGHT_OUTLINE.durationMs);
}
