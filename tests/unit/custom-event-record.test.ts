import { describe, it, expect } from "vitest";
import { toCustomEventRecord } from "../../src/features/capture/CaptureBridge";

describe("toCustomEventRecord", () => {
  it("builds a custom record from a page hook message", () => {
    const element = document.createElement("div");
    element.id = "target";
    document.body.appendChild(element);

    const record = toCustomEventRecord(
      {
        eventType: "lab-event",
        targetPath: [{ tag: "div", id: "target" }, { tag: "body" }],
        detail: { a: 1 },
        bubbles: true,
        composed: false,
      },
      () => element,
    );

    expect(record.name).toBe("lab-event");
    expect(record.eventType).toBe("custom");
    expect(record.target).toBe("#target");
    expect(record.targetElement).toBe(element);
    expect(record.composedPathSelectors).toEqual(["#target", "body"]);
    expect(record.bubbles).toBe(true);
    expect(record.composed).toBe(false);
    expect(record.detail).toEqual({ a: 1 });
    expect(record.id).toMatch(/^evt_/);
  });

  it("formats the path with the canonical selector rules", () => {
    const element = document.createElement("div");

    const record = toCustomEventRecord(
      {
        eventType: "lab-event",
        targetPath: [
          { tag: "div", classes: ["alpha", "beta", "gamma"] },
          { tag: "section", dataTestid: "checkout" },
        ],
      },
      () => element,
    );

    expect(record.target).toBe("div.alpha.beta");
    expect(record.composedPathSelectors).toEqual([
      "div.alpha.beta",
      '[data-testid="checkout"]',
    ]);
  });

  it("falls back to the body when the resolver finds nothing", () => {
    const record = toCustomEventRecord(
      { eventType: "lab-event", targetPath: [] },
      () => null,
    );

    expect(record.targetElement).toBe(document.body);
    expect(record.target).toBe("body");
    expect(record.composedPathSelectors).toEqual([]);
  });

  it("keeps the window and document labels out of the query keys", () => {
    const record = toCustomEventRecord(
      {
        eventType: "lab-event",
        targetPath: [{ tag: "window" }],
      },
      () => null,
    );

    expect(record.target).toBe("window");
    expect(record.composedPathSelectors).toEqual(["window"]);
  });
});
