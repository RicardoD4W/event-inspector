/**
 * Selectors feature - public API.
 *
 * The single CSS selector dialect of the extension: the same formatter
 * describes an element for the native capture, for the custom events and
 * for the DOM path of the detail view.
 */

export type { ElementDescriptor } from "./CssSelector";
export { formatSelector, getCssSelector } from "./CssSelector";
