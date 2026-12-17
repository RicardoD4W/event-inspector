/**
 * Native Event Capture - Infrastructure Layer
 *
 * Implements event capture using DOM addEventListener
 */

import type { EventRecord } from '../../domain/entities/EventRecord';
import { generateEventId } from '../../domain/entities/EventRecord';
import { getCssSelector } from '../css-selector/CssSelector';
import { syncEvents } from '../store/StateStore';

let isCapturing = true; // Starts ON - capturing enabled by default
let isPanelVisible = true;
let events: EventRecord[] = [];
let panelRoot: Element | null = null;
let boundEventTypes = new Set<string>();

/**
 * Handle a native event
 */
function handleNativeEvent(event: Event): void {
  if (!isCapturing) return;

  // Get the actual element that received the event (not parent elements)
  // Use composedPath to get the actual target, not event.target which might be a text node
  const path = event.composedPath();
  const target = (path[0] instanceof Element ? path[0] : event.target) as Element;
  
  if (!target || !(target instanceof Element)) return;

  // Don't capture if ANY element in the composed path belongs to our panel
  if (panelRoot) {
    const panelElements = path.filter((node): node is Element => 
      node instanceof Element && panelRoot!.contains(node)
    );
    if (panelElements.length > 0) return;
  }

  // Filter composedPath to exclude panel elements for the tree display
  const filteredPath = panelRoot 
    ? path.filter((node): node is Element => 
        node instanceof Element && !panelRoot!.contains(node)
      )
    : path.filter((node): node is Element => node instanceof Element);

  const record: EventRecord = {
    id: generateEventId(),
    name: event.type,
    eventType: 'native',
    target: getCssSelector(target),
    targetElement: target,
    timestamp: Date.now(),
    composedPath: filteredPath,
  };

  events.unshift(record);
  
  // Sync immediately - reactive!
  syncEvents();
}

/**
 * Start capturing native events for the given event types.
 * Calling it again rebinds the listeners to the new set.
 */
export function startCapture(eventTypes: Iterable<string> = []): void {
  const next = new Set(eventTypes);

  for (const eventType of boundEventTypes) {
    if (!next.has(eventType)) {
      window.removeEventListener(eventType, handleNativeEvent, false);
    }
  }

  for (const eventType of next) {
    if (!boundEventTypes.has(eventType)) {
      window.addEventListener(eventType, handleNativeEvent, false);
    }
  }

  boundEventTypes = next;
}

/**
 * Stop capturing events
 */
export function stopCapture(): void {
  for (const eventType of boundEventTypes) {
    window.removeEventListener(eventType, handleNativeEvent, false);
  }

  boundEventTypes = new Set();
}

/**
 * Toggle capture on/off
 */
export function toggleCapture(): boolean {
  isCapturing = !isCapturing;
  return isCapturing;
}

/**
 * Get capture state
 */
export function isCaptureEnabled(): boolean {
  return isCapturing;
}

/**
 * Set panel visibility state
 */
export function setPanelVisible(visible: boolean): void {
  isPanelVisible = visible;
}

/**
 * Get panel visibility state
 */
export function getIsPanelVisible(): boolean {
  return isPanelVisible;
}

/**
 * Set the panel's root element (to avoid capturing panel events)
 */
export function setPanelRoot(root: Element): void {
  panelRoot = root;
}

/**
 * Clear all captured events
 */
export function clearEvents(): void {
  events = [];
}

/**
 * Get all events
 */
export function getEvents(): EventRecord[] {
  return events;
}

/**
 * Add a custom event to the capture
 */
export function addCustomEvent(
  name: string,
  targetElement: Element,
  detail?: unknown,
  displayTarget?: string,
  composedPathSelectors?: string[],
  composed?: boolean,
  bubbles?: boolean
): EventRecord {
  const record: EventRecord = {
    id: generateEventId(),
    name,
    eventType: 'custom',
    target: displayTarget || getCssSelector(targetElement),
    targetElement,
    timestamp: Date.now(),
    detail,
    composedPathSelectors,
    composed,
    bubbles,
  };

  events.unshift(record);
  syncEvents();
  return record;
}