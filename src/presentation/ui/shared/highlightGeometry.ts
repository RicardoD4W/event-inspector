/**
 * Highlight geometry - Presentation Layer
 *
 * Pure math for the highlight overlay: the inset box around the target
 * element and the scaled box used during the animation.
 */

export const HIGHLIGHT_INSET = 8;
export const START_SCALE = 1.15;

export interface HighlightBox {
  left: number;
  top: number;
  width: number;
  height: number;
}

/**
 * Shrink a rect by the highlight inset on every side. The inset is capped
 * at a quarter of the smallest side so small elements keep a positive size.
 */
export function insetRect(rect: HighlightBox): HighlightBox {
  const inset = Math.min(
    HIGHLIGHT_INSET,
    rect.width / 4,
    rect.height / 4
  );
  return {
    left: rect.left + inset,
    top: rect.top + inset,
    width: rect.width - inset * 2,
    height: rect.height - inset * 2,
  };
}

/**
 * Scale a box around its own center.
 */
export function scaleBox(box: HighlightBox, scale: number): HighlightBox {
  const width = box.width * scale;
  const height = box.height * scale;
  return {
    left: box.left - (width - box.width) / 2,
    top: box.top - (height - box.height) / 2,
    width,
    height,
  };
}
