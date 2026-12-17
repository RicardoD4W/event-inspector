/**
 * Native Event Capture - Infrastructure Layer
 *
 * Implements event capture using DOM addEventListener
 */

import type { EventRecord } from '../../domain/entities/EventRecord';
import { generateEventId } from '../../domain/entities/EventRecord';
import { getCssSelector } from '../css-selector/CssSelector';
import { syncEvents } from '../store/StateStore';

export interface CaptureSink {
  addEventListener(type: string, handler: (event: Event) => void): void;
  removeEventListener(type: string, handler: (event: Event) => void): void;
}

export interface CaptureOptions {
  sink?: CaptureSink;
  onEventsChanged?: () => void;
}

export interface CaptureInstance {
  startCapture(eventTypes?: Iterable<string>): void;
  stopCapture(): void;
  toggleCapture(): boolean;
  isCaptureEnabled(): boolean;
  setPanelVisible(visible: boolean): void;
  getIsPanelVisible(): boolean;
  setPanelRoot(root: Element): void;
  getEvents(): EventRecord[];
  clearEvents(): void;
  addCustomEvent(
    name: string,
    targetElement: Element,
    detail?: unknown,
    displayTarget?: string,
    composedPathSelectors?: string[],
    composed?: boolean,
    bubbles?: boolean,
  ): EventRecord;
  addEventRecord(record: EventRecord): void;
}

export function createCapture(options: CaptureOptions = {}): CaptureInstance {
  let isCapturing = true;
  let isPanelVisible = true;
  let events: EventRecord[] = [];
  let panelRoot: Element | null = null;
  let boundEventTypes = new Set<string>();

  const notify = options.onEventsChanged ?? syncEvents;
  const resolveSink = (): CaptureSink => options.sink ?? window;

  const handleNativeEvent = (event: Event): void => {
    if (!isCapturing) return;

    const path = event.composedPath();
    const target = (path[0] instanceof Element ? path[0] : event.target) as Element;

    if (!target || !(target instanceof Element)) return;

    if (panelRoot) {
      const panelElements = path.filter((node): node is Element =>
        node instanceof Element && panelRoot!.contains(node),
      );
      if (panelElements.length > 0) return;
    }

    const filteredPath = panelRoot
      ? path.filter((node): node is Element =>
          node instanceof Element && !panelRoot!.contains(node),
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
    notify();
  };

  return {
    startCapture(eventTypes: Iterable<string> = []): void {
      const next = new Set(eventTypes);
      const sink = resolveSink();

      for (const eventType of boundEventTypes) {
        if (!next.has(eventType)) {
          sink.removeEventListener(eventType, handleNativeEvent);
        }
      }

      for (const eventType of next) {
        if (!boundEventTypes.has(eventType)) {
          sink.addEventListener(eventType, handleNativeEvent);
        }
      }

      boundEventTypes = next;
    },

    stopCapture(): void {
      const sink = resolveSink();

      for (const eventType of boundEventTypes) {
        sink.removeEventListener(eventType, handleNativeEvent);
      }

      boundEventTypes = new Set();
    },

    toggleCapture(): boolean {
      isCapturing = !isCapturing;
      return isCapturing;
    },

    isCaptureEnabled(): boolean {
      return isCapturing;
    },

    setPanelVisible(visible: boolean): void {
      isPanelVisible = visible;
    },

    getIsPanelVisible(): boolean {
      return isPanelVisible;
    },

    setPanelRoot(root: Element): void {
      panelRoot = root;
    },

    getEvents(): EventRecord[] {
      return events;
    },

    clearEvents(): void {
      events = [];
    },

    addCustomEvent(
      name: string,
      targetElement: Element,
      detail?: unknown,
      displayTarget?: string,
      composedPathSelectors?: string[],
      composed?: boolean,
      bubbles?: boolean,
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
      notify();
      return record;
    },

    addEventRecord(record: EventRecord): void {
      events.unshift(record);
      notify();
    },
  };
}

const defaultCapture = createCapture();

/**
 * Start capturing native events for the given event types.
 * Calling it again rebinds the listeners to the new set.
 */
export function startCapture(eventTypes: Iterable<string> = []): void {
  defaultCapture.startCapture(eventTypes);
}

/**
 * Stop capturing events
 */
export function stopCapture(): void {
  defaultCapture.stopCapture();
}

/**
 * Toggle capture on/off
 */
export function toggleCapture(): boolean {
  return defaultCapture.toggleCapture();
}

/**
 * Get capture state
 */
export function isCaptureEnabled(): boolean {
  return defaultCapture.isCaptureEnabled();
}

/**
 * Set panel visibility state
 */
export function setPanelVisible(visible: boolean): void {
  defaultCapture.setPanelVisible(visible);
}

/**
 * Get panel visibility state
 */
export function getIsPanelVisible(): boolean {
  return defaultCapture.getIsPanelVisible();
}

/**
 * Set the panel's root element (to avoid capturing panel events)
 */
export function setPanelRoot(root: Element): void {
  defaultCapture.setPanelRoot(root);
}

/**
 * Clear all captured events
 */
export function clearEvents(): void {
  defaultCapture.clearEvents();
}

/**
 * Get all events
 */
export function getEvents(): EventRecord[] {
  return defaultCapture.getEvents();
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
  bubbles?: boolean,
): EventRecord {
  return defaultCapture.addCustomEvent(
    name,
    targetElement,
    detail,
    displayTarget,
    composedPathSelectors,
    composed,
    bubbles,
  );
}

/**
 * Add an already built record to the capture
 */
export function addEventRecord(record: EventRecord): void {
  defaultCapture.addEventRecord(record);
}
