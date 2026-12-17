/**
 * CSS Selector Generator - Infrastructure Layer
 *
 * Creates unique CSS selectors for elements
 */

export interface ElementDescriptor {
  tag: string;
  id?: string;
  classes?: string[];
  dataTestid?: string;
  dataTest?: string;
}

export function formatSelector(descriptor: ElementDescriptor): string {
  const tag = descriptor.tag.toLowerCase();

  if (descriptor.id) {
    return `#${descriptor.id}`;
  }

  if (descriptor.dataTestid) {
    return `[data-testid="${descriptor.dataTestid}"]`;
  }

  if (descriptor.dataTest) {
    return `[data-test="${descriptor.dataTest}"]`;
  }

  const className = (descriptor.classes ?? [])
    .filter((c) => c && !c.includes("event-inspector"))
    .slice(0, 2)
    .join(".");

  if (className) {
    return `${tag}.${className}`;
  }

  return tag;
}

/**
 * Generate a CSS selector for an element
 */
export function getCssSelector(element: Element): string {
  return formatSelector({
    tag: element.tagName.toLowerCase(),
    id: element.id || undefined,
    classes: element.className.split(" ").filter((c) => c),
    dataTestid: element.getAttribute("data-testid") ?? undefined,
    dataTest: element.getAttribute("data-test") ?? undefined,
  });
}
