/**
 * Hover parity between React and Preact.
 *
 * React derives onMouseEnter/onMouseLeave from mouseover/mouseout, while
 * Preact listens to the native mouseenter/mouseleave events. The panel reads
 * the pointer through mouseover/mouseout in both runtimes and uses this helper
 * to tell whether the pointer really crossed the element boundary, so moving
 * between the children of a row does not cancel the hover state.
 */

export function pointerOutside(
  element: Element,
  relatedTarget: EventTarget | null,
): boolean {
  return !(relatedTarget instanceof Node) || !element.contains(relatedTarget);
}
