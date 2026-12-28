import {
  describe,
  it,
  expect,
  vi,
  beforeEach,
  afterEach,
  type MockInstance,
} from "vitest";
import {
  startCapture,
  stopCapture,
} from "../../src/features/capture/NativeCapture";
import { globalEventStore } from "../../src/shared";
import { DEFAULT_ENABLED_EVENTS } from "../../src/features/configuration";

const LEGACY_NATIVE_EVENT_TYPES = [
  "click",
  "input",
  "submit",
  "focus",
  "blur",
  "mouseenter",
  "mouseleave",
  "keydown",
  "keyup",
  "change",
  "load",
  "DOMContentLoaded",
  "error",
  "scroll",
];

describe("default enabled events", () => {
  it("covers every event captured before the filter existed", () => {
    const captured = new Set(DEFAULT_ENABLED_EVENTS);

    for (const eventType of LEGACY_NATIVE_EVENT_TYPES) {
      expect(captured.has(eventType)).toBe(true);
    }
  });

  it("does not enable the events that were never enabled by default", () => {
    const captured = new Set(DEFAULT_ENABLED_EVENTS);

    expect(captured.has("play")).toBe(false);
    expect(captured.has("touchstart")).toBe(false);
  });
});

describe("native capture binding", () => {
  let addListener: MockInstance<typeof window.addEventListener>;
  let removeListener: MockInstance<typeof window.removeEventListener>;

  beforeEach(() => {
    addListener = vi.spyOn(window, "addEventListener");
    removeListener = vi.spyOn(window, "removeEventListener");
  });

  afterEach(() => {
    stopCapture();
    globalEventStore.clearEvents();
    vi.restoreAllMocks();
  });

  const boundTypes = () => addListener.mock.calls.map((call) => call[0]);

  it("binds only the event types it is given", () => {
    startCapture(["click"]);

    expect(boundTypes()).toEqual(["click"]);
  });

  it("does not bind the events that are not enabled", () => {
    startCapture(["keydown"]);

    expect(boundTypes()).toContain("keydown");
    expect(boundTypes()).not.toContain("click");
  });

  it("rebinds when the filter changes", () => {
    startCapture(["click", "keydown"]);
    addListener.mockClear();

    startCapture(["keydown", "focus"]);

    expect(removeListener.mock.calls.map((call) => call[0])).toEqual(["click"]);
    expect(boundTypes()).toEqual(["focus"]);
  });

  it("unbinds every event type on stop", () => {
    startCapture(["click", "keydown"]);

    stopCapture();

    expect(removeListener.mock.calls.map((call) => call[0])).toEqual([
      "click",
      "keydown",
    ]);
  });

  it("captures only the events that are enabled", () => {
    startCapture(["click"]);

    document.body.dispatchEvent(new MouseEvent("click", { bubbles: true }));
    document.body.dispatchEvent(new KeyboardEvent("keydown", { bubbles: true }));

    expect(globalEventStore.getEvents().map((event) => event.name)).toEqual([
      "click",
    ]);
  });
});
