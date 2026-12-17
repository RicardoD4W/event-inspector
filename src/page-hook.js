(function () {
  if (window.__eventInspectorPageHook__) return;
  window.__eventInspectorPageHook__ = true;

  var isCapturing = true;
  var originalDispatch = window.EventTarget.prototype.dispatchEvent;

  window.EventTarget.prototype.dispatchEvent = function (event) {
    var result = originalDispatch.call(this, event);

    if (result && event instanceof window.CustomEvent && isCapturing) {
      var path = event.composedPath ? event.composedPath() : [];

      if (path.length < 2) {
        path = [];
        var current = event.target;
        while (current && path.length < 10) {
          path.push(current);
          if (current.parentNode) {
            current = current.parentNode;
          } else if (current.getRootNode && current.getRootNode() !== document) {
            var root = current.getRootNode();
            if (root && root.host) {
              current = root.host;
            } else {
              break;
            }
          } else {
            break;
          }
        }
      }

      var descriptors = [];

      for (var i = 0; i < path.length; i++) {
        var el = path[i];
        if (!el || !el.tagName) continue;
        descriptors.push(describeElement(el));
      }

      if (descriptors.length === 0) {
        var dispatchTarget = event.target;
        if (dispatchTarget === window) {
          descriptors.push({ tag: "window" });
        } else if (dispatchTarget === document) {
          descriptors.push({ tag: "document" });
        } else if (dispatchTarget && dispatchTarget.tagName) {
          descriptors.push(describeElement(dispatchTarget));
        }
      }

      window.postMessage(
        {
          type: "__EVENT_INSPECTOR_CUSTOM_EVENT__",
          eventType: event.type,
          targetPath: descriptors,
          detail: event.detail,
          bubbles: event.bubbles,
          composed: event.composed,
        },
        "*",
      );
    }

    return result;
  };

  window.addEventListener("message", function (event) {
    if (event.source !== window) return;
    if (event.data?.type === "__EVENT_INSPECTOR_SET_CAPTURE__") {
      isCapturing = event.data.enabled;
    }
  });

  function describeElement(el) {
    var descriptor = { tag: el.tagName.toLowerCase() };

    if (el.id) {
      descriptor.id = el.id;
    }

    if (typeof el.getAttribute === "function") {
      var testid = el.getAttribute("data-testid");
      if (testid) {
        descriptor.dataTestid = testid;
      }
      var test = el.getAttribute("data-test");
      if (test) {
        descriptor.dataTest = test;
      }
    }

    if (el.className && typeof el.className === "string") {
      var classes = el.className
        .trim()
        .split(/\s+/)
        .filter(function (c) {
          return c;
        });
      if (classes.length > 0) {
        descriptor.classes = classes;
      }
    }

    return descriptor;
  }

  console.log("[EventInspector] Page hook installed");
})();
