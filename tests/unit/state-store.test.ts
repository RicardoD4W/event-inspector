import { describe, it, expect, vi } from "vitest";
import {
  createEventStore,
  globalEventStore,
} from "../../src/infrastructure/store/StateStore";
import {
  createCapture,
  type CaptureSink,
} from "../../src/infrastructure/event-capture/NativeEventCapture";
import type { EventRecord } from "../../src/domain/entities/EventRecord";

function makeRecord(name: string): EventRecord {
  return {
    id: `evt_${name}`,
    name,
    eventType: "custom",
    target: "body",
    targetElement: document.body,
    timestamp: Date.now(),
  };
}

function recordingSink() {
  const handlers = new Map<string, (event: Event) => void>();

  const sink: CaptureSink = {
    addEventListener(type, handler) {
      handlers.set(type, handler);
    },
    removeEventListener(type) {
      handlers.delete(type);
    },
  };

  return { sink, handlers };
}

describe("event store", () => {
  it("owns the captured event list", () => {
    const store = createEventStore();

    expect(store.getEvents()).toEqual([]);

    store.addEvent(makeRecord("first"));
    expect(store.getEvents().map((event) => event.name)).toEqual(["first"]);

    store.addEvent(makeRecord("second"));
    expect(store.getEvents().map((event) => event.name)).toEqual([
      "second",
      "first",
    ]);

    store.clearEvents();
    expect(store.getEvents()).toEqual([]);
  });

  it("notifies its subscribers when the list changes", () => {
    const store = createEventStore();
    const listener = vi.fn();

    const unsubscribe = store.subscribe(listener);

    store.addEvent(makeRecord("first"));
    expect(listener).toHaveBeenCalledTimes(1);
    expect(listener.mock.calls[0][0].events).toHaveLength(1);

    store.clearEvents();
    expect(listener).toHaveBeenCalledTimes(2);
    expect(listener.mock.calls[1][0].events).toEqual([]);

    unsubscribe();

    store.addEvent(makeRecord("third"));
    expect(listener).toHaveBeenCalledTimes(2);
  });

  it("keeps the pause flag as the single source of truth", () => {
    const store = createEventStore();

    expect(store.isPaused()).toBe(false);
    expect(store.togglePaused()).toBe(true);
    expect(store.isPaused()).toBe(true);

    store.setPaused(false);
    expect(store.isPaused()).toBe(false);
  });
});

describe("capture publishing into an injected store", () => {
  it("publishes into the injected store and leaves the global store untouched", () => {
    const store = createEventStore();
    const { sink } = recordingSink();
    const capture = createCapture({ sink, store });

    globalEventStore.clearEvents();

    capture.addCustomEvent("lab-event", document.body);

    expect(store.getEvents().map((event) => event.name)).toEqual(["lab-event"]);
    expect(globalEventStore.getEvents()).toEqual([]);
  });

  it("stops capturing while the store is paused", () => {
    const store = createEventStore();
    const { sink, handlers } = recordingSink();
    const capture = createCapture({ sink, store });
    capture.startCapture(["click"]);

    const target = document.createElement("button");
    target.id = "paused-target";
    document.body.appendChild(target);

    const first = new MouseEvent("click", { bubbles: true });
    target.dispatchEvent(first);
    handlers.get("click")?.(first);

    expect(store.getEvents()).toHaveLength(1);

    store.setPaused(true);

    const second = new MouseEvent("click", { bubbles: true });
    target.dispatchEvent(second);
    handlers.get("click")?.(second);

    expect(store.getEvents()).toHaveLength(1);

    store.setPaused(false);

    const third = new MouseEvent("click", { bubbles: true });
    target.dispatchEvent(third);
    handlers.get("click")?.(third);

    expect(store.getEvents()).toHaveLength(2);
  });

  it("toggles the capture through the injected store", () => {
    const store = createEventStore();
    const { sink } = recordingSink();
    const capture = createCapture({ sink, store });

    expect(capture.toggleCapture()).toBe(false);
    expect(store.isPaused()).toBe(true);

    expect(capture.toggleCapture()).toBe(true);
    expect(store.isPaused()).toBe(false);
  });
});
