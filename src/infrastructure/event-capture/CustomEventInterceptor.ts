/**
 * Custom Event Interceptor - Infrastructure Layer
 *
 * Hooks EventTarget.prototype.dispatchEvent in content script context.
 * For page context events, see page-hook.js (injected separately).
 */

/**
 * Initialize the interceptor
 * @param callback - Function to call when a custom event is dispatched
 */
export function initInterceptor(
  callback: (event: CustomEvent, target: EventTarget) => void,
): void {
  console.log("[EventInspector] initInterceptor called");

  if ((EventTarget.prototype.dispatchEvent as any).__eventInspectorHooked__) {
    console.log("[EventInspector] Already hooked (content script context)");
    return;
  }

  // Hook in content script context (for events from content script)
  const originalDispatch = EventTarget.prototype.dispatchEvent;
  (EventTarget.prototype.dispatchEvent as any).__eventInspectorHooked__ = true;
  (EventTarget.prototype.dispatchEvent as any).__eventInspectorOriginalDispatch__ = originalDispatch;

  EventTarget.prototype.dispatchEvent = function(event: Event): boolean {
    const result = originalDispatch.call(this, event);

    if (result && event instanceof CustomEvent) {
      callback(event, this);
    }

    return result;
  };

  console.log("[EventInspector] Hooks initialized");
}