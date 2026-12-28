/**
 * Hover boundary helper.
 *
 * The panel tracks the pointer with mouseover/mouseout, which fire again every
 * time the pointer moves between the children of the same element.
 * `pointerOutside` tells whether the pointer really crossed the element
 * boundary, so moving inside a row does not cancel the hover state.
 */

export function pointerOutside(
  element: Element,
  relatedTarget: EventTarget | null,
): boolean {
  return !(relatedTarget instanceof Node) || !element.contains(relatedTarget);
}
