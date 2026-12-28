/**
 * Capture feature - public API.
 *
 * Captures the events the page fires: the native ones through DOM
 * listeners and the custom ones through the page hook, and publishes them
 * into the shared event store.
 */

export type { CaptureInstance, CaptureOptions, CaptureSink } from "./NativeCapture";
export {
  addEventRecord,
  createCapture,
  setPanelRoot,
  startCapture,
  stopCapture,
  toggleCapture,
} from "./NativeCapture";
export type { PageHookMessage, TargetResolver } from "./CaptureBridge";
export {
  applyCaptureFilter,
  clearCapturedEvents,
  initCaptureBridge,
  resolveEnabledEvents,
  toCustomEventRecord,
  toggleCaptureState,
} from "./CaptureBridge";
