/**
 * Events feature - public API.
 *
 * The catalogue of native DOM interfaces, the tree built from it and the
 * legacy categories kept only to migrate old configurations.
 */

export type { NativeInterfaceDefinition } from "./NativeEventInterfaces";
export {
  NATIVE_EVENT_TYPES,
  NATIVE_INTERFACES,
} from "./NativeEventInterfaces";
export {
  LEGACY_CATEGORY_EVENTS,
  LEGACY_DEFAULT_CATEGORY_IDS,
  legacyCategoriesToEvents,
} from "./LegacyEventCategories";
export type { NativeInterfaceTreeNode } from "./nativeInterfaceTree";
export {
  buildNativeInterfaceTree,
  collectSubtreeEvents,
  filterNativeInterfaceTree,
} from "./nativeInterfaceTree";
