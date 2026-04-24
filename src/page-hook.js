/**
 * Page Hook - Injects into PAGE context (world: "MAIN")
 * Captures CustomEvents dispatched by page's own JavaScript
 * Communicates with content script via window.postMessage
 */

(function() {
  // Prevent double initialization
  if (window.__eventInspectorPageHook__) return;
  window.__eventInspectorPageHook__ = true;

  var isCapturing = true;
  var originalDispatch = window.EventTarget.prototype.dispatchEvent;

  window.EventTarget.prototype.dispatchEvent = function(event) {
    var result = originalDispatch.call(this, event);

    // Only capture if not paused
    if (result && event instanceof window.CustomEvent && isCapturing) {
      // Notify content script via postMessage
      window.postMessage({
        type: '__EVENT_INSPECTOR_CUSTOM_EVENT__',
        eventType: event.type,
        targetSelector: getSelector(event.target),
        detail: event.detail,
        bubbles: event.bubbles,
      }, '*');
    }

    return result;
  };

  // Listen for control messages from content script
  window.addEventListener('message', function(event) {
    if (event.source !== window) return;
    if (event.data?.type === '__EVENT_INSPECTOR_SET_CAPTURE__') {
      isCapturing = event.data.enabled;
    }
  });

  function getSelector(target) {
    if (!target || !target.tagName) return String(target);
    var sel = target.tagName.toLowerCase();
    if (target.id) return sel + '#' + target.id;
    if (target.className && typeof target.className === 'string') {
      var cls = target.className.trim().split(/\s+/)[0];
      if (cls) sel += '.' + cls;
    }
    return sel;
  }

  console.log('[EventInspector] Page hook installed');
})();