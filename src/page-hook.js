/**
 * Page Hook - Injects into PAGE context (world: "MAIN")
 * Captures CustomEvents dispatched by page's own JavaScript
 * Communicates with content script via window.postMessage
 */

(function () {
  // Prevent double initialization
  if (window.__eventInspectorPageHook__) return;
  window.__eventInspectorPageHook__ = true;

  var isCapturing = true;
  var originalDispatch = window.EventTarget.prototype.dispatchEvent;

  window.EventTarget.prototype.dispatchEvent = function (event) {
    var result = originalDispatch.call(this, event);

    // Only capture if not paused
    if (result && event instanceof window.CustomEvent && isCapturing) {
      // Get composed path - try first, then walk DOM manually
      var path = event.composedPath ? event.composedPath() : [];
      
      // If composedPath is too short, walk up the DOM tree manually
      if (path.length < 2) {
        path = [];
        var current = event.target;
        while (current && path.length < 10) {
          path.push(current);
          // Try parentNode first
          if (current.parentNode) {
            current = current.parentNode;
          } 
          // For Shadow DOM, get host
          else if (current.getRootNode && current.getRootNode() !== document) {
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
      
      var pathSelectors = [];

      for (var i = 0; i < path.length; i++) {
        var el = path[i];
        if (!el || !el.tagName) continue;

        var sel = buildSelector(el);
        pathSelectors.push(sel);
      }

      // Events dispatched on document or window have no element in the path:
      // keep a readable node so the panel shows where they came from
      if (pathSelectors.length === 0) {
        var dispatchTarget = event.target;
        if (dispatchTarget === window) {
          pathSelectors.push("window");
        } else if (dispatchTarget === document) {
          pathSelectors.push("document");
        } else if (dispatchTarget && dispatchTarget.tagName) {
          pathSelectors.push(buildSelector(dispatchTarget));
        }
      }

      // Notify content script via postMessage
      window.postMessage(
        {
          type: "__EVENT_INSPECTOR_CUSTOM_EVENT__",
          eventType: event.type,
          targetPath: pathSelectors,
          pathFull: pathSelectors,
          detail: event.detail,
          bubbles: event.bubbles,
          composed: event.composed,
        },
        "*",
      );
    }

    return result;
  };

  // Listen for control messages from content script
  window.addEventListener("message", function (event) {
    if (event.source !== window) return;
    if (event.data?.type === "__EVENT_INSPECTOR_SET_CAPTURE__") {
      isCapturing = event.data.enabled;
    }
  });

  function buildSelector(el) {
    if (!el || !el.tagName) return String(el);

    var sel = el.tagName.toLowerCase();

    // Agregar todas las clases
    if (el.className && typeof el.className === "string") {
      var classes = el.className
        .trim()
        .split(/\s+/)
        .filter(function (c) {
          return c;
        });
      if (classes.length > 0) {
        sel += "." + classes.join(".");
      }
    }

    // Agregar id si existe (hace el selector único)
    if (el.id) {
      sel += "#" + el.id;
    }

    return sel;
  }

  function getSelector(target) {
    if (!target || !target.tagName) return String(target);

    // Check if in Shadow DOM (getRootNode exists and returns something other than document)
    var getRootNodeFn = target.getRootNode;
    var rootNode =
      typeof getRootNodeFn === "function"
        ? getRootNodeFn.call(target)
        : document;
    if (rootNode && rootNode !== document && rootNode.host) {
      // It's in Shadow DOM - use composedPath for full path
      return getShadowDOMSelector(target);
    }

    var sel = target.tagName.toLowerCase();

    // 1. Si tiene id, es único -> usar directamente
    if (target.id) return sel + "#" + target.id;

    // 2. Buscar ancestro con id para hacer el selector más específico
    var parent = target.parentElement;
    while (parent) {
      if (parent.id) {
        return parent.id + " > " + sel + getClasses(target);
      }
      parent = parent.parentElement;
    }

    // 3. Sin ancestro con id, usar el elemento con múltiples clases
    return sel + getClasses(target);
  }

  function getShadowDOMSelector(target) {
    var path = target.composedPath ? target.composedPath() : [target];
    var parts = [];

    for (var i = 0; i < path.length; i++) {
      var el = path[i];
      if (!el || !el.tagName) continue;

      var sel = el.tagName.toLowerCase();

      if (el.id) {
        parts.push(sel + "#" + el.id);
        break;
      }

      if (el.className && typeof el.className === "string") {
        var cls = el.className
          .trim()
          .split(/\s+/)
          .filter(function (c) {
            return c;
          });
        if (cls.length > 0) {
          sel += "." + cls.join(".");
        }
      }

      parts.push(sel);
    }

    return parts.reverse().join(" > ");
  }

  function getClasses(el) {
    if (!el.className || typeof el.className !== "string") return "";
    var cls = el.className
      .trim()
      .split(/\s+/)
      .filter(function (c) {
        return c;
      });
    if (cls.length === 0) return "";
    return "." + cls.join(".");
  }

  console.log("[EventInspector] Page hook installed");
})();
