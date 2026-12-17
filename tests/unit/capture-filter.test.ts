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
  clearEvents,
  getEvents,
  startCapture,
  stopCapture,
} from "../../src/infrastructure/event-capture/NativeEventCapture";
import { categoriesToEvents } from "../../src/application/categories";
import { DEFAULT_ENABLED_CATEGORIES } from "../../src/domain/entities/AppConfig";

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

describe("default enabled categories", () => {
  it("covers every event captured before the filter existed", () => {
    const captured = categoriesToEvents(DEFAULT_ENABLED_CATEGORIES);

    for (const eventType of LEGACY_NATIVE_EVENT_TYPES) {
      expect(captured.has(eventType)).toBe(true);
    }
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
    clearEvents();
    vi.restoreAllMocks();
  });

  const boundTypes = () => addListener.mock.calls.map((call) => call[0]);

  it("binds only the event types it is given", () => {
    startCapture(["click"]);

    expect(boundTypes()).toEqual(["click"]);
  });

  it("does not bind the events of the disabled categories", () => {
    startCapture(categoriesToEvents(["keyboard_events"]));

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

  it("captures only the events of the enabled categories", () => {
    startCapture(["click"]);

    document.body.dispatchEvent(new MouseEvent("click", { bubbles: true }));
    document.body.dispatchEvent(new KeyboardEvent("keydown", { bubbles: true }));

    expect(getEvents().map((event) => event.name)).toEqual(["click"]);
  });
});
