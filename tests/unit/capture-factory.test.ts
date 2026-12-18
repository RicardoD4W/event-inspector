import { describe, it, expect } from "vitest";
import {
  createCapture,
  type CaptureSink,
} from "../../src/infrastructure/event-capture/NativeEventCapture";
import { createEventStore } from "../../src/infrastructure/store/StateStore";

function recordingSink() {
  const added: string[] = [];
  const removed: string[] = [];

  const sink: CaptureSink = {
    addEventListener(type) {
      added.push(type);
    },
    removeEventListener(type) {
      removed.push(type);
    },
  };

  return { sink, added, removed };
}

describe("createCapture", () => {
  it("binds only the given event types through the injected sink", () => {
    const { sink, added } = recordingSink();
    const capture = createCapture({ sink, store: createEventStore() });

    capture.startCapture(["click", "keydown"]);

    expect(added).toEqual(["click", "keydown"]);
  });

  it("rebinds and unbinds through the injected sink", () => {
    const { sink, added, removed } = recordingSink();
    const capture = createCapture({ sink, store: createEventStore() });

    capture.startCapture(["click", "keydown"]);
    capture.startCapture(["keydown"]);

    expect(removed).toEqual(["click"]);
    expect(added).toEqual(["click", "keydown"]);
  });

  it("unbinds every event type on stop", () => {
    const { sink, removed } = recordingSink();
    const capture = createCapture({ sink, store: createEventStore() });

    capture.startCapture(["click", "keydown"]);
    capture.stopCapture();

    expect(removed).toEqual(["click", "keydown"]);
  });

  it("records the events delivered by the sink", () => {
    const handlers = new Map<string, (event: Event) => void>();
    const sink: CaptureSink = {
      addEventListener(type, handler) {
        handlers.set(type, handler);
      },
      removeEventListener(type) {
        handlers.delete(type);
      },
    };

    const store = createEventStore();
    const capture = createCapture({ sink, store });
    capture.startCapture(["click"]);

    const target = document.createElement("button");
    target.id = "sink-target";
    document.body.appendChild(target);

    const event = new MouseEvent("click", { bubbles: true });
    target.dispatchEvent(event);

    handlers.get("click")?.(event);

    const records = capture.getEvents();
    expect(records).toHaveLength(1);
    expect(records[0].name).toBe("click");
    expect(records[0].eventType).toBe("native");
    expect(records[0].target).toBe("#sink-target");
    expect(store.getEvents()).toHaveLength(1);
  });

  it("keeps the event lists of two instances apart", () => {
    const { sink } = recordingSink();
    const firstStore = createEventStore();
    const secondStore = createEventStore();
    const first = createCapture({ sink, store: firstStore });
    const second = createCapture({ sink, store: secondStore });

    first.addEventRecord({
      id: "evt_lab-event",
      name: "lab-event",
      eventType: "custom",
      target: "body",
      targetElement: document.body,
      timestamp: Date.now(),
    });

    expect(first.getEvents()).toHaveLength(1);
    expect(first.getEvents()[0].name).toBe("lab-event");
    expect(second.getEvents()).toHaveLength(0);
    expect(secondStore.getEvents()).toHaveLength(0);
  });
});
