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
  clearEvents,
  getEvents,
  startCapture,
  toggleCapture,
} from "../../infrastructure/event-capture/NativeEventCapture";
import { loadConfig } from "../../infrastructure/store/ConfigStore";
import { setState } from "../../infrastructure/store/StateStore";
import { categoriesToEvents } from "../../application/categories";
import { DEFAULT_CONFIG } from "../../domain/entities/AppConfig";
import type { AppConfig } from "../../domain/entities/AppConfig";

export interface CaptureBridgeOptions {
  panelContainerId: string;
}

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

    const { eventType, targetPath, pathFull, detail, bubbles, composed } =
      event.data;

    let displayTarget = "body";
    let targetElement: Element = document.body;

    if (targetPath && targetPath.length > 0) {
      displayTarget = targetPath[0];
      for (const sel of targetPath as string[]) {
        try {
          const el = document.querySelector(sel);
          if (el && el.isConnected) {
            targetElement = el as Element;
            break;
          }
        } catch {
          continue;
        }
      }
    }

    const pathSelectors = pathFull || targetPath;
    addCustomEvent(
      eventType,
      targetElement,
      detail,
      displayTarget,
      pathSelectors,
      composed,
      bubbles,
    );
  });
}
