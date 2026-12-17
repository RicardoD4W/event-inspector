/**
 * Capture Bridge - Presentation Layer
 *
 * Connects the page hook (page context) and the content context capture
 * with the panel: the custom event interceptor, the postMessage channel
 * and the capture filter derived from the enabled categories.
 */

import { initInterceptor } from "../../infrastructure/event-capture/CustomEventInterceptor";
import {
  addCustomEvent,
  addEventRecord,
  clearEvents,
  getEvents,
  startCapture,
  toggleCapture,
} from "../../infrastructure/event-capture/NativeEventCapture";
import {
  formatSelector,
  type ElementDescriptor,
} from "../../infrastructure/css-selector/CssSelector";
import { loadConfig } from "../../infrastructure/store/ConfigStore";
import { setState } from "../../infrastructure/store/StateStore";
import { categoriesToEvents } from "../../application/categories";
import { DEFAULT_CONFIG } from "../../domain/entities/AppConfig";
import { generateEventId } from "../../domain/entities/EventRecord";
import type { AppConfig } from "../../domain/entities/AppConfig";
import type { EventRecord } from "../../domain/entities/EventRecord";

export interface CaptureBridgeOptions {
  panelContainerId: string;
}

export interface PageHookMessage {
  eventType: string;
  targetPath?: unknown;
  detail?: unknown;
  bubbles?: boolean;
  composed?: boolean;
}

export type TargetResolver = (
  descriptors: ElementDescriptor[],
) => Element | null;

const DISPLAY_ONLY_TAGS = ["window", "document"];

export function applyCaptureFilter(
  categories: AppConfig["enabledCategories"],
): void {
  startCapture(categoriesToEvents(categories));
}

export async function resolveEnabledCategories(): Promise<
  AppConfig["enabledCategories"]
> {
  try {
    const config = await loadConfig();
    return config.enabledCategories;
  } catch {
    return DEFAULT_CONFIG.enabledCategories;
  }
}

export function clearCapturedEvents(): void {
  clearEvents();
  setState({ events: getEvents() });
}

export function toggleCaptureState(): void {
  const enabled = toggleCapture();
  setState({ paused: !enabled });
  window.postMessage(
    {
      type: "__EVENT_INSPECTOR_SET_CAPTURE__",
      enabled,
    },
    "*",
  );
}

function toDescriptor(value: unknown): ElementDescriptor | null {
  if (typeof value === "string") {
    return value ? { tag: value } : null;
  }

  if (!value || typeof value !== "object") return null;

  const raw = value as Record<string, unknown>;
  const tag = typeof raw.tag === "string" ? raw.tag : "";
  if (!tag) return null;

  const descriptor: ElementDescriptor = { tag };

  if (typeof raw.id === "string" && raw.id) {
    descriptor.id = raw.id;
  }
  if (Array.isArray(raw.classes)) {
    descriptor.classes = raw.classes.filter(
      (entry): entry is string => typeof entry === "string" && entry !== "",
    );
  }
  if (typeof raw.dataTestid === "string" && raw.dataTestid) {
    descriptor.dataTestid = raw.dataTestid;
  }
  if (typeof raw.dataTest === "string" && raw.dataTest) {
    descriptor.dataTest = raw.dataTest;
  }

  return descriptor;
}

function normalizeDescriptors(value: unknown): ElementDescriptor[] {
  if (!Array.isArray(value)) return [];

  return value
    .map((entry) => toDescriptor(entry))
    .filter((descriptor): descriptor is ElementDescriptor => descriptor !== null);
}

function resolveTargetElement(
  descriptors: ElementDescriptor[],
): Element | null {
  for (const descriptor of descriptors) {
    if (DISPLAY_ONLY_TAGS.includes(descriptor.tag.toLowerCase())) continue;

    try {
      const element = document.querySelector(formatSelector(descriptor));
      if (element && element.isConnected) {
        return element;
      }
    } catch {
      continue;
    }
  }

  return null;
}

export function toCustomEventRecord(
  message: PageHookMessage,
  resolveTarget: TargetResolver,
): EventRecord {
  const descriptors = normalizeDescriptors(message.targetPath);
  const selectors = descriptors.map((descriptor) =>
    formatSelector(descriptor),
  );
  const targetElement = resolveTarget(descriptors) ?? document.body;

  return {
    id: generateEventId(),
    name: message.eventType,
    eventType: "custom",
    target: selectors[0] ?? "body",
    targetElement,
    timestamp: Date.now(),
    detail: message.detail,
    composedPathSelectors: selectors,
    composed: message.composed,
    bubbles: message.bubbles,
  };
}

export function initCaptureBridge({
  panelContainerId,
}: CaptureBridgeOptions): void {
  initInterceptor((event: CustomEvent, target: EventTarget) => {
    const element = target as Element;
    if (element instanceof Element) {
      if (element.id !== panelContainerId) {
        addCustomEvent(event.type, element, event.detail);
      }
    }
  });

  console.log("[EventInspector] Hooks initialized");

  window.addEventListener("message", (event: MessageEvent) => {
    if (event.data?.type !== "__EVENT_INSPECTOR_CUSTOM_EVENT__") return;

    addEventRecord(
      toCustomEventRecord(event.data as PageHookMessage, resolveTargetElement),
    );
  });
}
