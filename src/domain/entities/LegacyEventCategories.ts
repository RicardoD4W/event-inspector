export const LEGACY_CATEGORY_EVENTS: Readonly<
  Record<string, readonly string[]>
> = {
  document_events: [
    "DOMContentLoaded",
    "load",
    "beforeunload",
    "unload",
    "visibilitychange",
    "readystatechange",
  ],
  mouse_action_events: [
    "click",
    "dblclick",
    "mousedown",
    "mouseup",
    "contextmenu",
    "auxclick",
  ],
  movement_events: ["mousemove", "pointermove", "touchmove"],
  hover_events: [
    "mouseover",
    "mouseout",
    "mouseenter",
    "mouseleave",
    "pointerover",
    "pointerout",
    "pointerenter",
    "pointerleave",
  ],
  scroll_events: ["scroll"],
  error_events: ["error"],
  pointer_action_events: [
    "pointerdown",
    "pointerup",
    "pointercancel",
    "gotpointercapture",
    "lostpointercapture",
  ],
  touch_events: ["touchstart", "touchend", "touchcancel"],
  keyboard_events: ["keydown", "keyup", "keypress"],
  form_events: [
    "input",
    "change",
    "submit",
    "reset",
    "invalid",
    "beforeinput",
    "formdata",
  ],
  focus_events: ["focus", "blur", "focusin", "focusout"],
  drag_and_drop_events: [
    "drag",
    "dragstart",
    "dragend",
    "dragenter",
    "dragleave",
    "dragover",
    "drop",
  ],
  viewport_events: ["resize"],
  media_events: [
    "play",
    "pause",
    "playing",
    "ended",
    "timeupdate",
    "volumechange",
    "durationchange",
    "loadeddata",
    "loadedmetadata",
    "loadstart",
    "canplay",
    "canplaythrough",
    "waiting",
    "seeking",
    "seeked",
    "stalled",
    "suspend",
    "ratechange",
    "progress",
    "emptied",
    "abort",
  ],
  network_events: ["online", "offline"],
  storage_events: ["storage"],
  animation_events: [
    "animationstart",
    "animationend",
    "animationiteration",
    "animationcancel",
  ],
  transition_events: [
    "transitionstart",
    "transitionend",
    "transitionrun",
    "transitioncancel",
  ],
  clipboard_events: ["copy", "cut", "paste"],
  security_events: ["securitypolicyviolation"],
  websocket_events: ["open", "message", "error", "close"],
  worker_events: ["message", "messageerror", "error"],
  gamepad_events: ["gamepadconnected", "gamepaddisconnected"],
  history_events: ["popstate"],
  indexeddb_events: [
    "success",
    "error",
    "blocked",
    "upgradeneeded",
    "complete",
    "abort",
  ],
  sensor_events: ["deviceorientation", "devicemotion", "orientationchange"],
  selection_events: ["select", "selectionchange"],
  print_events: ["beforeprint", "afterprint"],
};

export const LEGACY_DEFAULT_CATEGORY_IDS: readonly string[] = [
  "document_events",
  "mouse_action_events",
  "keyboard_events",
  "form_events",
  "focus_events",
  "drag_and_drop_events",
  "hover_events",
  "scroll_events",
  "error_events",
];

export function legacyCategoriesToEvents(
  categoryIds: readonly string[],
): Set<string> {
  const events = new Set<string>();

  for (const categoryId of categoryIds) {
    for (const eventName of LEGACY_CATEGORY_EVENTS[categoryId] ?? []) {
      events.add(eventName);
    }
  }

  return events;
}
