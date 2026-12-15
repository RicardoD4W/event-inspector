/**
 * Event Categories - Infrastructure Layer
 *
 * Defines all available event categories and their events
 */

import type { EventCategory } from "../../domain/entities/AppConfig";

export interface EventCategoryDefinition {
  id: EventCategory;
  label: string;
  events: string[];
}

export const EVENT_CATEGORIES: EventCategoryDefinition[] = [
  {
    id: "document_events",
    label: "Document",
    events: ["DOMContentLoaded", "load", "beforeunload", "unload", "visibilitychange", "readystatechange"],
  },
  {
    id: "mouse_action_events",
    label: "Mouse Actions",
    events: ["click", "dblclick", "mousedown", "mouseup", "contextmenu", "auxclick"],
  },
  {
    id: "movement_events",
    label: "Mouse Movement",
    events: ["mousemove", "mouseover", "mouseout", "mouseenter", "mouseleave", "pointermove", "pointerover", "pointerout", "pointerenter", "pointerleave", "touchmove", "scroll"],
  },
  {
    id: "pointer_action_events",
    label: "Pointer Actions",
    events: ["pointerdown", "pointerup", "pointercancel", "gotpointercapture", "lostpointercapture"],
  },
  {
    id: "touch_events",
    label: "Touch",
    events: ["touchstart", "touchend", "touchcancel"],
  },
  {
    id: "keyboard_events",
    label: "Keyboard",
    events: ["keydown", "keyup", "keypress"],
  },
  {
    id: "form_events",
    label: "Form",
    events: ["input", "change", "submit", "reset", "invalid", "beforeinput", "formdata"],
  },
  {
    id: "focus_events",
    label: "Focus",
    events: ["focus", "blur", "focusin", "focusout"],
  },
  {
    id: "drag_and_drop_events",
    label: "Drag & Drop",
    events: ["drag", "dragstart", "dragend", "dragenter", "dragleave", "dragover", "drop"],
  },
  {
    id: "viewport_events",
    label: "Viewport",
    events: ["resize"],
  },
  {
    id: "media_events",
    label: "Media",
    events: ["play", "pause", "playing", "ended", "timeupdate", "volumechange", "durationchange", "loadeddata", "loadedmetadata", "loadstart", "canplay", "canplaythrough", "waiting", "seeking", "seeked", "stalled", "suspend", "ratechange", "progress", "emptied", "abort", "error"],
  },
  {
    id: "network_events",
    label: "Network",
    events: ["online", "offline"],
  },
  {
    id: "storage_events",
    label: "Storage",
    events: ["storage"],
  },
  {
    id: "animation_events",
    label: "Animation",
    events: ["animationstart", "animationend", "animationiteration", "animationcancel"],
  },
  {
    id: "transition_events",
    label: "Transition",
    events: ["transitionstart", "transitionend", "transitionrun", "transitioncancel"],
  },
  {
    id: "clipboard_events",
    label: "Clipboard",
    events: ["copy", "cut", "paste"],
  },
  {
    id: "security_events",
    label: "Security",
    events: ["securitypolicyviolation"],
  },
  {
    id: "websocket_events",
    label: "WebSocket",
    events: ["open", "message", "error", "close"],
  },
  {
    id: "worker_events",
    label: "Worker",
    events: ["message", "messageerror", "error"],
  },
  {
    id: "gamepad_events",
    label: "Gamepad",
    events: ["gamepadconnected", "gamepaddisconnected"],
  },
  {
    id: "history_events",
    label: "History",
    events: ["popstate"],
  },
  {
    id: "indexeddb_events",
    label: "IndexedDB",
    events: ["success", "error", "blocked", "upgradeneeded", "complete", "abort"],
  },
  {
    id: "sensor_events",
    label: "Sensor",
    events: ["deviceorientation", "devicemotion", "orientationchange"],
  },
  {
    id: "selection_events",
    label: "Selection",
    events: ["select", "selectionchange"],
  },
  {
    id: "print_events",
    label: "Print",
    events: ["beforeprint", "afterprint"],
  },
];

// Get all events for enabled categories
export function getEventsForCategories(categoryIds: string[]): string[] {
  return categoryIds.flatMap((id) => {
    const category = EVENT_CATEGORIES.find((c) => c.id === id);
    return category ? category.events : [];
  });
}