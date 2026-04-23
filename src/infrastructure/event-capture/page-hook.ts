/**
 * Custom Event Interceptor - Page Context
 *
 * This code is injected INTO the page context (not content script).
 * It hooks EventTarget.prototype.dispatchEvent to capture CustomEvents.
 */

(function() {
  // Prevent double initialization
  if ((window as any).__eventInspectorPageHook__) return;
  (window as any).__eventInspectorPageHook__ = true;

  const ORIGINAL_DISPATCH = (window as any).__eventInspectorOriginalDispatch__;
  const CALLBACK_KEY = (window as any).__eventInspectorCallback__;

  if (!ORIGINAL_DISPATCH || !CALLBACK_KEY) return;

  window.EventTarget.prototype.dispatchEvent = function(event: Event): boolean {
    const result = ORIGINAL_DISPATCH.call(this, event);

    if (result && event instanceof window.CustomEvent) {
      const callback = (window as any)[CALLBACK_KEY];
      if (callback) {
        callback(event, this);
      }
    }

    return result;
  };

  console.log('[EventInspector] Page context hook installed');
})();